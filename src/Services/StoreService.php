<?php

namespace App\Services;

use App\Repositories\StoreRepository;

class StoreService
{
    private $storeRepository;

    public function __construct(StoreRepository $storeRepository)
    {
        $this->storeRepository = $storeRepository;
    }
}
