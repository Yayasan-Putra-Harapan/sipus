<?php

namespace App\Services\Mdm;

use App\Models\Unit;
use App\Resolvers\MdmUnitResolver;

class MdmUnitService
{
    public function __construct(
        private readonly MdmUnitResolver $unitResolver,
    ) {}

    /**
     * Synchronize a single unit payload from MDM into the local units table.
     *
     * @param  array<string, mixed>  $unitPayload
     */
    public function syncFromPayload(array $unitPayload): Unit
    {
        return $this->unitResolver->resolve($unitPayload);
    }

    /**
     * Find a local unit by its MDM unit identifier.
     */
    public function findLocalByMdmId(int $mdmUnitId): ?Unit
    {
        return Unit::query()->where('mdm_unit_id', $mdmUnitId)->first();
    }
}
