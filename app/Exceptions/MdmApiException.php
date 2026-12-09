<?php

namespace App\Exceptions;

use RuntimeException;
use Throwable;

class MdmApiException extends RuntimeException
{
    public function __construct(
        string $message,
        public readonly int $statusCode = 500,
        public readonly bool $isCredentialError = false,
        ?Throwable $previous = null,
    ) {
        parent::__construct($message, $statusCode, $previous);
    }

    /**
     * Create an exception for invalid user credentials or inactive status.
     */
    public static function invalidCredentials(string $message = 'Email, username, atau kata sandi tidak valid.'): self
    {
        return new self($message, 401, true);
    }

    /**
     * Create an exception for unrecognized MDM roles (fail-safe).
     */
    public static function unauthorizedRole(?string $mdmRole): self
    {
        $label = $mdmRole !== null && $mdmRole !== '' ? $mdmRole : 'kosong';

        return new self("Role MDM ({$label}) belum terdaftar atau tidak memiliki hak akses ke SIPus.", 403);
    }

    /**
     * Create an exception for missing or inactive MDM user accounts.
     */
    public static function inactiveAccount(): self
    {
        return new self('Akun Anda pada sistem pusat sedang nonaktif. Hubungi administrator.', 403);
    }
}
