<?php

namespace App\Resolvers;

use App\Exceptions\MdmApiException;
use App\Models\Unit;

class MdmUnitResolver
{
    /**
     * Resolve an MDM unit payload into a local SIPus Unit record.
     *
     * @param  array<string, mixed>  $unitPayload
     */
    public function resolve(array $unitPayload): Unit
    {
        $mdmUnitId = $unitPayload['id'] ?? null;

        if (! is_numeric($mdmUnitId)) {
            throw new MdmApiException('Data unit dari MDM tidak memiliki ID yang valid.', 502);
        }

        $jenjang = strtolower(trim((string) ($unitPayload['jenjang'] ?? '')));

        if ($jenjang === '') {
            $jenjang = strtolower(trim((string) ($unitPayload['kode_unit'] ?? 'lainnya')));
        }

        return Unit::query()->updateOrCreate(
            ['mdm_unit_id' => (int) $mdmUnitId],
            [
                'code' => isset($unitPayload['kode_unit']) ? (string) $unitPayload['kode_unit'] : null,
                'name' => (string) ($unitPayload['nama_unit'] ?? 'Unit Pendidikan'),
                'jenjang' => $jenjang,
                'is_active' => (bool) ($unitPayload['is_aktif'] ?? true),
                'last_synced_at' => now(),
            ],
        );
    }
}
