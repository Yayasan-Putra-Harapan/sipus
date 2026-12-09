<?php

namespace App\Services\Mdm;

use App\Exceptions\MdmApiException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MdmApiService
{
    /**
     * Authenticate a user against MDM POST /auth/login.
     *
     * @return array{
     *     token: string,
     *     token_type: string,
     *     user: array<string, mixed>
     * }
     */
    public function postLogin(string $login, string $password, ?string $deviceName = null): array
    {
        $normalizedDeviceName = $deviceName !== null && trim($deviceName) !== ''
            ? mb_substr(trim($deviceName), 0, 100)
            : null;

        try {
            $response = $this->baseRequest()->post('/auth/login', [
                'login' => $login,
                'password' => $password,
                'device_name' => $normalizedDeviceName,
            ]);
        } catch (ConnectionException $exception) {
            Log::error('MDM login connection failed.', ['error' => $exception->getMessage()]);

            throw new MdmApiException('Tidak dapat terhubung ke server autentikasi MDM. Silakan coba lagi.', 503, false, $exception);
        }

        $this->ensureSuccessful($response, isLoginRequest: true);

        $data = $response->json('data');

        if (! is_array($data) || ! is_string($data['token'] ?? null) || ! is_array($data['user'] ?? null)) {
            throw new MdmApiException('Format respons autentikasi MDM tidak sesuai.', 502);
        }

        return [
            'token' => $data['token'],
            'token_type' => is_string($data['token_type'] ?? null) ? $data['token_type'] : 'Bearer',
            'user' => $data['user'],
        ];
    }

    /**
     * Fetch a single student profile from MDM GET /siswa/{id}.
     *
     * @return array<string, mixed>
     */
    public function getStudent(int $studentId, ?string $accessToken = null): array
    {
        $token = $accessToken ?: (string) config('services.mdm.token', '');

        if ($token === '') {
            throw new MdmApiException('Token layanan MDM belum dikonfigurasi.', 500);
        }

        try {
            $response = $this->baseRequest()
                ->withToken($token)
                ->get("/siswa/{$studentId}");
        } catch (ConnectionException $exception) {
            Log::error('MDM student detail connection failed.', [
                'student_id' => $studentId,
                'error' => $exception->getMessage(),
            ]);

            throw new MdmApiException('Tidak dapat terhubung ke layanan data siswa MDM.', 503, false, $exception);
        }

        $this->ensureSuccessful($response);

        $data = $response->json('data');

        if (! is_array($data)) {
            throw new MdmApiException('Format respons data siswa MDM tidak valid.', 502);
        }

        return $data;
    }

    /**
     * Build the configured HTTP client request for MDM.
     */
    protected function baseRequest(): PendingRequest
    {
        $baseUrl = rtrim((string) config('services.mdm.base_url', ''), '/');

        if ($baseUrl === '') {
            throw new MdmApiException('Base URL API MDM belum dikonfigurasi.', 500);
        }

        return Http::baseUrl($baseUrl)
            ->acceptJson()
            ->asJson()
            ->timeout((int) config('services.mdm.timeout', 30))
            ->withOptions([
                'verify' => (bool) config('services.mdm.verify_ssl', true),
            ]);
    }

    /**
     * Validate the HTTP response status and throw safe exceptions on error.
     */
    protected function ensureSuccessful(Response $response, bool $isLoginRequest = false): void
    {
        if ($response->successful()) {
            return;
        }

        $status = $response->status();
        $apiMessage = $response->json('message');
        $safeMessage = is_string($apiMessage) && $apiMessage !== '' ? $apiMessage : null;

        Log::warning('MDM API returned an error response.', [
            'status' => $status,
            'is_login' => $isLoginRequest,
        ]);

        match ($status) {
            401 => throw ($isLoginRequest
                ? MdmApiException::invalidCredentials($safeMessage ?? 'Kredensial tidak valid.')
                : new MdmApiException('Sesi atau token API MDM tidak valid.', 401)),
            403 => throw new MdmApiException($safeMessage ?? 'Akses ke layanan MDM ditolak.', 403),
            404 => throw new MdmApiException($safeMessage ?? 'Data tidak ditemukan pada sistem MDM.', 404),
            422 => throw ($isLoginRequest
                ? MdmApiException::invalidCredentials($safeMessage ?? 'Data login tidak valid.')
                : new MdmApiException($safeMessage ?? 'Permintaan ke MDM tidak valid.', 422)),
            429 => throw new MdmApiException('Terlalu banyak permintaan ke MDM. Silakan tunggu beberapa saat.', 429),
            default => throw new MdmApiException('Layanan MDM sedang mengalami gangguan. Silakan coba kembali.', $status >= 500 ? $status : 502),
        };
    }
}
