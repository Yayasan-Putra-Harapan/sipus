<?php

namespace App\Services\Mdm;

use App\Exceptions\MdmApiException;
use App\Models\User;

class MdmAuthService
{
    public function __construct(
        private readonly MdmApiService $apiService,
        private readonly MdmUserService $userService,
    ) {}

    /**
     * Authenticate credentials via MDM, sync local user & unit, and return user + access token.
     *
     * @return array{user: User, token: string}
     */
    public function authenticate(string $login, string $password, ?string $deviceName = null): array
    {
        $authResult = $this->apiService->postLogin($login, $password, $deviceName);
        $userPayload = $authResult['user'];

        if (! (bool) ($userPayload['is_aktif'] ?? true)) {
            throw MdmApiException::inactiveAccount();
        }

        $user = $this->userService->syncFromLoginPayload($userPayload);

        if (! $user->is_active) {
            throw MdmApiException::inactiveAccount();
        }

        return [
            'user' => $user,
            'token' => $authResult['token'],
        ];
    }
}
