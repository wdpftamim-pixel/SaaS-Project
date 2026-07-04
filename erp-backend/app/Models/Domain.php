<?php

namespace App\Models;

use Stancl\Tenancy\Database\Models\Domain as BaseDomain;

class Domain extends BaseDomain
{
    // Custom columns for domains table
    public static function getCustomColumns(): array
    {
        return [
            'domain', 'tenant_id'
        ];
    }

    // Relation: Domain belongs to a Tenant[cite: 5]
    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }
}
