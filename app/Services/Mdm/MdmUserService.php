<?php

namespace App\Services\Mdm;

use App\Exceptions\MdmApiException;
use App\Models\User;
use App\Support\Mdm\MdmRoleMapper;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

class MdmUserService
{
    public function __construct(
        private readonly MdmApiService $apiService,
        private readonly MdmUnitService $unitService,
        private readonly MdmRoleMapper $roleMapper,
    ) {}

    /**
     * Synchronize an authenticated MDM user payload into the local users table.
     *
     * @param  array<string, mixed>  $userPayload
     */
    public function syncFromLoginPayload(array $userPayload): User
    {
        $mdmUserId = $userPayload['id'] ?? null;

        if (! is_numeric($mdmUserId)) {
            throw new MdmApiException('Data pengguna dari MDM tidak memiliki ID yang valid.', 502);
        }

        $mdmUserIdInt = (int) $mdmUserId;
        $rawRole = is_string($userPayload['role'] ?? null) ? $userPayload['role'] : null;
        $internalRole = $this->roleMapper->mapOrFail($rawRole, $mdmUserIdInt);

        $localUnitId = $this->resolveUnitId($userPayload);
        [$memberType, $mdmMemberId, $memberNumber] = $this->extractMemberMeta($userPayload);

        $email = isset($userPayload['email']) && is_string($userPayload['email']) && trim($userPayload['email']) !== ''
            ? strtolower(trim($userPayload['email']))
            : null;

        $username = isset($userPayload['username']) && is_string($userPayload['username']) && trim($userPayload['username']) !== ''
            ? trim($userPayload['username'])
            : null;

        $attributes = [
            'mdm_user_id' => $mdmUserIdInt,
            'unit_id' => $localUnitId,
            'name' => (string) ($userPayload['name'] ?? $username ?? 'Pengguna MDM'),
            'username' => $username,
            'email' => $email,
            'password' => null,
            'mdm_role' => $rawRole,
            'role' => $internalRole,
            'member_type' => $memberType,
            'mdm_member_id' => $mdmMemberId,
            'member_number' => $memberNumber,
            'is_active' => (bool) ($userPayload['is_aktif'] ?? true),
            'last_synced_at' => now(),
        ];

        return $this->upsertWithDeduplication(
            mdmUserId: $mdmUserIdInt,
            memberType: $memberType,
            mdmMemberId: $mdmMemberId,
            attributes: $attributes,
            markEmailVerified: $email !== null,
        );
    }

    /**
     * Fetch student details from MDM GET /siswa/{id}.
     *
     * @return array<string, mixed>
     */
    public function getStudentDetail(int $studentId, ?string $accessToken = null): array
    {
        return $this->apiService->getStudent($studentId, $accessToken);
    }

    /**
     * Fetch and lazy-upsert a student from MDM into the local users table.
     */
    public function fetchAndLazyUpsertStudent(int $studentId, ?string $accessToken = null): User
    {
        $studentPayload = $this->getStudentDetail($studentId, $accessToken);

        return $this->lazyUpsertStudent($studentPayload);
    }

    /**
     * Lazy-upsert a student (such as a TK student without login credentials) into users.
     *
     * @param  array<string, mixed>  $studentPayload
     */
    public function lazyUpsertStudent(array $studentPayload): User
    {
        $studentId = $studentPayload['id'] ?? null;

        if (! is_numeric($studentId)) {
            throw new MdmApiException('Data siswa dari MDM tidak memiliki ID yang valid.', 502);
        }

        $mdmMemberId = (int) $studentId;
        $mdmUserId = is_numeric($studentPayload['user_id'] ?? null)
            ? (int) $studentPayload['user_id']
            : null;

        $localUnitId = $this->resolveUnitId($studentPayload);

        $memberNumber = $this->firstNonEmptyString([
            $studentPayload['nisn'] ?? null,
            $studentPayload['nis'] ?? null,
        ]);

        $status = strtolower(trim((string) ($studentPayload['status'] ?? 'aktif')));

        $attributes = [
            'unit_id' => $localUnitId,
            'name' => (string) ($studentPayload['nama_lengkap'] ?? 'Siswa'),
            'password' => null,
            'role' => MdmRoleMapper::ROLE_SISWA,
            'member_type' => 'siswa',
            'mdm_member_id' => $mdmMemberId,
            'member_number' => $memberNumber,
            'is_active' => $status === 'aktif',
            'last_synced_at' => now(),
        ];

        if ($mdmUserId !== null) {
            $attributes['mdm_user_id'] = $mdmUserId;
        }

        return $this->upsertWithDeduplication(
            mdmUserId: $mdmUserId,
            memberType: 'siswa',
            mdmMemberId: $mdmMemberId,
            attributes: $attributes,
            markEmailVerified: false,
            preserveExistingEmailWhenMissing: true,
        );
    }

    /**
     * Upsert a user safely without duplicating rows across concurrent requests.
     *
     * @param  array<string, mixed>  $attributes
     */
    protected function upsertWithDeduplication(
        ?int $mdmUserId,
        ?string $memberType,
        ?int $mdmMemberId,
        array $attributes,
        bool $markEmailVerified,
        bool $preserveExistingEmailWhenMissing = false,
    ): User {
        $execute = function () use (
            $mdmUserId,
            $memberType,
            $mdmMemberId,
            $attributes,
            $markEmailVerified,
            $preserveExistingEmailWhenMissing,
        ): User {
            return DB::transaction(function () use (
                $mdmUserId,
                $memberType,
                $mdmMemberId,
                $attributes,
                $markEmailVerified,
                $preserveExistingEmailWhenMissing,
            ): User {
                $user = $this->findExistingForUpdate($mdmUserId, $memberType, $mdmMemberId);

                if ($user !== null) {
                    if ($preserveExistingEmailWhenMissing && ! array_key_exists('email', $attributes)) {
                        // Keep previously linked email intact when lazy-upserting from student-only payload.
                    }

                    if ($markEmailVerified && $user->email_verified_at === null) {
                        $attributes['email_verified_at'] = now();
                    }

                    $user->fill($attributes);
                    $user->save();

                    return $user->refresh();
                }

                if ($markEmailVerified) {
                    $attributes['email_verified_at'] = now();
                }

                $attributes['email'] ??= null;

                return User::query()->create($attributes);
            });
        };

        try {
            return $execute();
        } catch (UniqueConstraintViolationException) {
            return $execute();
        }
    }

    /**
     * Locate an existing local user by mdm_user_id first, then by member profile reference.
     */
    protected function findExistingForUpdate(?int $mdmUserId, ?string $memberType, ?int $mdmMemberId): ?User
    {
        if ($mdmUserId !== null) {
            $byMdmUserId = User::query()
                ->where('mdm_user_id', $mdmUserId)
                ->lockForUpdate()
                ->first();

            if ($byMdmUserId !== null) {
                return $byMdmUserId;
            }
        }

        if ($memberType !== null && $mdmMemberId !== null) {
            return User::query()
                ->where('member_type', $memberType)
                ->where('mdm_member_id', $mdmMemberId)
                ->lockForUpdate()
                ->first();
        }

        return null;
    }

    /**
     * Resolve local unit_id from an MDM payload containing either unit object or unit_id.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function resolveUnitId(array $payload): ?int
    {
        if (is_array($payload['unit'] ?? null)) {
            return $this->unitService->syncFromPayload($payload['unit'])->id;
        }

        if (is_numeric($payload['unit_id'] ?? null)) {
            return $this->unitService->findLocalByMdmId((int) $payload['unit_id'])?->id;
        }

        return null;
    }

    /**
     * Extract member_type, mdm_member_id, and member_number without assuming profile existence.
     *
     * @param  array<string, mixed>  $userPayload
     * @return array{0: string|null, 1: int|null, 2: string|null}
     */
    protected function extractMemberMeta(array $userPayload): array
    {
        $siswa = is_array($userPayload['siswa'] ?? null) ? $userPayload['siswa'] : null;
        $siswaId = $userPayload['siswa_id'] ?? ($siswa['id'] ?? null);

        if (is_numeric($siswaId)) {
            return [
                'siswa',
                (int) $siswaId,
                $this->firstNonEmptyString([
                    $siswa['nisn'] ?? null,
                    $siswa['nis'] ?? null,
                ]),
            ];
        }

        $karyawan = is_array($userPayload['karyawan'] ?? null) ? $userPayload['karyawan'] : null;
        $karyawanId = $userPayload['karyawan_id'] ?? ($karyawan['id'] ?? null);

        if (is_numeric($karyawanId)) {
            return [
                'karyawan',
                (int) $karyawanId,
                $this->firstNonEmptyString([
                    $karyawan['nip'] ?? null,
                    $karyawan['nik'] ?? null,
                ]),
            ];
        }

        return [null, null, null];
    }

    /**
     * Return the first non-empty string from a list of candidate values.
     *
     * @param  list<mixed>  $candidates
     */
    protected function firstNonEmptyString(array $candidates): ?string
    {
        foreach ($candidates as $value) {
            if (is_string($value) && trim($value) !== '') {
                return trim($value);
            }
        }

        return null;
    }
}
