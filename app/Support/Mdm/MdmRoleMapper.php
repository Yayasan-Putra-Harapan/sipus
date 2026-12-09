<?php

namespace App\Support\Mdm;

use App\Exceptions\MdmApiException;
use Illuminate\Support\Facades\Log;

class MdmRoleMapper
{
    public const ROLE_ADMIN_YAYASAN = 'admin_yayasan';

    public const ROLE_ADMIN_SEKOLAH = 'admin_sekolah';

    public const ROLE_PUSTAKAWAN = 'pustakawan';

    public const ROLE_GURU = 'guru';

    public const ROLE_SISWA = 'siswa';

    /**
     * Explicit mapping from verified MDM role values to internal SIPus roles.
     *
     * @var array<string, string>
     */
    private const ROLE_MAP = [
        'siswa' => self::ROLE_SISWA,
        'guru' => self::ROLE_GURU,
        'pustakawan' => self::ROLE_PUSTAKAWAN,
        'admin_sekolah' => self::ROLE_ADMIN_SEKOLAH,
        'admin_yayasan' => self::ROLE_ADMIN_YAYASAN,
    ];

    /**
     * Map an MDM role string to an internal SIPus role, or return null if unrecognized.
     */
    public function mapOrNull(?string $mdmRole): ?string
    {
        if ($mdmRole === null) {
            return null;
        }

        $normalized = strtolower(trim($mdmRole));

        if ($normalized === '') {
            return null;
        }

        return self::ROLE_MAP[$normalized] ?? null;
    }

    /**
     * Map an MDM role string strictly using fail-safe authorization.
     */
    public function mapOrFail(?string $mdmRole, ?int $mdmUserId = null): string
    {
        $mapped = $this->mapOrNull($mdmRole);

        if ($mapped === null) {
            Log::warning('Unrecognized MDM role encountered during mapping.', [
                'mdm_role' => $mdmRole,
                'mdm_user_id' => $mdmUserId,
            ]);

            throw MdmApiException::unauthorizedRole($mdmRole);
        }

        return $mapped;
    }

    /**
     * Return all supported internal SIPus roles.
     *
     * @return list<string>
     */
    public static function internalRoles(): array
    {
        return [
            self::ROLE_ADMIN_YAYASAN,
            self::ROLE_ADMIN_SEKOLAH,
            self::ROLE_PUSTAKAWAN,
            self::ROLE_GURU,
            self::ROLE_SISWA,
        ];
    }
}
