<?php

namespace App\Services\Admin;

class StatsService
{
    public function getStats(): array
    {
        return [
            'totalUsers' => 0,
            'totalStores' => 0,
            'totalOrders' => 0,
            'totalRevenue' => 0
        ];
    }
}
