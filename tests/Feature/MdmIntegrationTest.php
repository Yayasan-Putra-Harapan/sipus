<?php

use App\Exceptions\MdmApiException;
use App\Models\Unit;
use App\Models\User;
use App\Services\Mdm\MdmApiService;
use App\Services\Mdm\MdmUserService;
use App\Support\Mdm\MdmRoleMapper;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

beforeEach(function (): void {
    config([
        'services.mdm.base_url' => 'https://mdm.putraharapan.my.id/api/v1',
        'services.mdm.token' => 'sk-service-token-test',
        'services.mdm.timeout' => 30,
        'services.mdm.verify_ssl' => true,
    ]);
});

/**
 * @return array<string, mixed>
 */
function sampleMdmLoginResponse(array $userOverrides = []): array
{
    return [
        'status' => 'success',
        'message' => 'Autentikasi berhasil.',
        'data' => [
            'token' => 'sk-user-access-token-123',
            'token_type' => 'Bearer',
            'user' => array_replace_recursive([
                'id' => 111,
                'name' => 'Athaya Raihan Annafi',
                'username' => '1507200009',
                'email' => '1507200009@siswa.putraharapan.my.id',
                'role' => 'siswa',
                'roles' => null,
                'unit_id' => 6,
                'unit' => [
                    'id' => 6,
                    'kode_unit' => 'BOARDING',
                    'nama_unit' => 'Boarding School Putra Harapan',
                    'jenjang' => 'BOARDING',
                    'is_aktif' => true,
                ],
                'is_aktif' => true,
                'karyawan_id' => null,
                'karyawan' => null,
                'siswa_id' => 63,
                'siswa' => [
                    'id' => 63,
                    'nisn' => '1507200009',
                    'nis' => '457567657567',
                    'nama_lengkap' => 'Athaya Raihan Annafi',
                    'unit_id' => 6,
                    'status' => 'aktif',
                ],
            ], $userOverrides),
        ],
    ];
}

/**
 * @return array<string, mixed>
 */
function sampleMdmStudentResponse(array $overrides = []): array
{
    return [
        'data' => array_replace_recursive([
            'id' => 61,
            'nisn' => '2105052005',
            'nis' => '5002505012',
            'nama_lengkap' => 'Renggo Harya Pandora',
            'unit_id' => 5,
            'unit' => [
                'id' => 5,
                'kode_unit' => 'SMA',
                'nama_unit' => 'SMA Putra Harapan',
                'jenjang' => 'SMA',
                'is_aktif' => true,
            ],
            'status' => 'aktif',
        ], $overrides),
    ];
}

test('user can log in via MDM, sync unit and user without storing password or exposing token', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/auth/login' => Http::response(sampleMdmLoginResponse(), 200),
    ]);

    $response = $this->withHeader(
        'User-Agent',
        str_repeat('Mozilla/5.0 ', 15),
    )->post(route('login.store'), [
        'email' => '1507200009@siswa.putraharapan.my.id',
        'password' => 'secret-password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
    $response->assertSessionHas('mdm_access_token', 'sk-user-access-token-123');

    Http::assertSent(function (Request $request): bool {
        return $request->url() === 'https://mdm.putraharapan.my.id/api/v1/auth/login'
            && $request['login'] === '1507200009@siswa.putraharapan.my.id'
            && $request['password'] === 'secret-password'
            && array_key_exists('device_name', $request->data())
            && is_string($request['device_name'])
            && mb_strlen($request['device_name']) <= 100;
    });

    $unit = Unit::query()->where('mdm_unit_id', 6)->first();
    expect($unit)->not->toBeNull()
        ->and($unit->code)->toBe('BOARDING')
        ->and($unit->jenjang)->toBe('boarding');

    $user = User::query()->where('mdm_user_id', 111)->first();
    expect($user)->not->toBeNull()
        ->and($user->unit_id)->toBe($unit->id)
        ->and($user->username)->toBe('1507200009')
        ->and($user->mdm_role)->toBe('siswa')
        ->and($user->role)->toBe(MdmRoleMapper::ROLE_SISWA)
        ->and($user->member_type)->toBe('siswa')
        ->and($user->mdm_member_id)->toBe(63)
        ->and($user->member_number)->toBe('1507200009')
        ->and($user->password)->toBeNull()
        ->and($user->is_active)->toBeTrue()
        ->and($user->last_synced_at)->not->toBeNull();

    // Ensure access token is never exposed to frontend Inertia props on dashboard
    $dashboard = $this->get(route('dashboard'));
    $dashboard->assertOk();
    expect($dashboard->getContent())->not->toContain('sk-user-access-token-123');
});

test('login fails when MDM rejects invalid credentials', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/auth/login' => Http::response([
            'status' => 'error',
            'message' => 'Kredensial tidak valid.',
        ], 401),
    ]);

    $response = $this->from(route('login'))->post(route('login.store'), [
        'email' => '1507200009@siswa.putraharapan.my.id',
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
    $response->assertRedirect(route('login'));
    $response->assertSessionHasErrors('email');
});

test('inactive MDM user cannot log in', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/auth/login' => Http::response(
            sampleMdmLoginResponse(['is_aktif' => false]),
            200,
        ),
    ]);

    $response = $this->from(route('login'))->post(route('login.store'), [
        'email' => '1507200009@siswa.putraharapan.my.id',
        'password' => 'password',
    ]);

    $this->assertGuest();
    $response->assertSessionHasErrors('email');
});

test('unrecognized MDM role is rejected fail-safe without creating user', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/auth/login' => Http::response(
            sampleMdmLoginResponse(['id' => 999, 'role' => 'super_unknown_role']),
            200,
        ),
    ]);

    $response = $this->from(route('login'))->post(route('login.store'), [
        'email' => '1507200009@siswa.putraharapan.my.id',
        'password' => 'password',
    ]);

    $this->assertGuest();
    $response->assertSessionHasErrors('email');
    expect(User::query()->where('mdm_user_id', 999)->exists())->toBeFalse();
});

test('re-syncing the same MDM user and unit does not create duplicates', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/auth/login' => Http::response(sampleMdmLoginResponse(), 200),
    ]);

    $this->post(route('login.store'), [
        'email' => '1507200009@siswa.putraharapan.my.id',
        'password' => 'password',
    ]);
    $this->post(route('logout'));

    $this->post(route('login.store'), [
        'email' => '1507200009@siswa.putraharapan.my.id',
        'password' => 'password',
    ]);

    expect(Unit::query()->where('mdm_unit_id', 6)->count())->toBe(1)
        ->and(User::query()->where('mdm_user_id', 111)->count())->toBe(1);
});

test('service token and explicit access token are used properly when fetching student detail', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/siswa/61' => Http::response(sampleMdmStudentResponse(), 200),
    ]);

    $apiService = app(MdmApiService::class);
    $studentDefault = $apiService->getStudent(61);
    $studentWithUserToken = $apiService->getStudent(61, 'sk-user-access-token-xyz');

    expect($studentDefault['id'])->toBe(61)
        ->and($studentWithUserToken['nama_lengkap'])->toBe('Renggo Harya Pandora');

    Http::assertSent(fn (Request $request): bool => $request->hasHeader('Authorization', 'Bearer sk-service-token-test'));
    Http::assertSent(fn (Request $request): bool => $request->hasHeader('Authorization', 'Bearer sk-user-access-token-xyz'));
});

test('TK student without email can be lazy-upserted and linked on later login without duplicate rows', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/siswa/77' => Http::response(
            sampleMdmStudentResponse([
                'id' => 77,
                'nisn' => '3100000077',
                'nis' => 'TK-077',
                'nama_lengkap' => 'Siswa TK Bintang',
                'unit_id' => 2,
                'unit' => [
                    'id' => 2,
                    'kode_unit' => 'TK',
                    'nama_unit' => 'TK Putra Harapan',
                    'jenjang' => 'TK',
                    'is_aktif' => true,
                ],
                'status' => 'aktif',
            ]),
            200,
        ),
        'https://mdm.putraharapan.my.id/api/v1/auth/login' => Http::response(
            sampleMdmLoginResponse([
                'id' => 501,
                'name' => 'Siswa TK Bintang',
                'username' => '3100000077',
                'email' => null,
                'role' => 'siswa',
                'unit_id' => 2,
                'unit' => [
                    'id' => 2,
                    'kode_unit' => 'TK',
                    'nama_unit' => 'TK Putra Harapan',
                    'jenjang' => 'TK',
                    'is_aktif' => true,
                ],
                'siswa_id' => 77,
                'siswa' => [
                    'id' => 77,
                    'nisn' => '3100000077',
                    'nis' => 'TK-077',
                    'nama_lengkap' => 'Siswa TK Bintang',
                    'unit_id' => 2,
                    'status' => 'aktif',
                ],
            ]),
            200,
        ),
    ]);

    $userService = app(MdmUserService::class);
    $lazyUser = $userService->fetchAndLazyUpsertStudent(77);

    expect($lazyUser->mdm_user_id)->toBeNull()
        ->and($lazyUser->email)->toBeNull()
        ->and($lazyUser->password)->toBeNull()
        ->and($lazyUser->role)->toBe(MdmRoleMapper::ROLE_SISWA)
        ->and($lazyUser->member_type)->toBe('siswa')
        ->and($lazyUser->mdm_member_id)->toBe(77)
        ->and($lazyUser->unit->jenjang)->toBe('tk');

    // Calling lazy upsert again updates the same row
    $lazyAgain = $userService->fetchAndLazyUpsertStudent(77);
    expect($lazyAgain->id)->toBe($lazyUser->id);

    // Later login links mdm_user_id onto the same local user row
    $this->post(route('login.store'), [
        'email' => '3100000077',
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    expect(User::query()->where('member_type', 'siswa')->where('mdm_member_id', 77)->count())->toBe(1);

    $linkedUser = User::query()->find($lazyUser->id);
    expect($linkedUser->mdm_user_id)->toBe(501)
        ->and($linkedUser->email)->toBeNull();
});

test('MDM API error statuses and connection timeouts are handled gracefully', function (): void {
    Http::fake([
        'https://mdm.putraharapan.my.id/api/v1/siswa/404' => Http::response(['message' => 'Not found'], 404),
        'https://mdm.putraharapan.my.id/api/v1/siswa/429' => Http::response(['message' => 'Too many requests'], 429),
        'https://mdm.putraharapan.my.id/api/v1/siswa/500' => Http::response(['message' => 'Server error'], 500),
        'https://mdm.putraharapan.my.id/api/v1/siswa/999' => fn () => throw new ConnectionException('Connection timed out'),
    ]);

    $apiService = app(MdmApiService::class);

    expect(fn () => $apiService->getStudent(404))->toThrow(MdmApiException::class)
        ->and(fn () => $apiService->getStudent(429))->toThrow(MdmApiException::class)
        ->and(fn () => $apiService->getStudent(500))->toThrow(MdmApiException::class)
        ->and(fn () => $apiService->getStudent(999))->toThrow(MdmApiException::class);
});
