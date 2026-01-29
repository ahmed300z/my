<?php

namespace App\Services;

use App\Repositories\VendorApplicationRepository;

class VendorApplicationService
{
    private $vendorApplicationRepository;

    public function __construct(VendorApplicationRepository $vendorApplicationRepository)
    {
        $this->vendorApplicationRepository = $vendorApplicationRepository;
    }

    public function getApplicationByUserId(int $userId): ?\App\Models\VendorApplication
    {
        return $this->vendorApplicationRepository->findByUserId($userId);
    }

    public function createOrUpdateApplication(int $userId, array $data): \App\Models\VendorApplication
    {
        $existing = $this->getApplicationByUserId($userId);
        
        if ($existing) {
            return $this->updateApplication($existing->id, $data);
        }
        
        return $this->vendorApplicationRepository->create(array_merge($data, ['userId' => $userId]));
    }

    public function updateApplication(int $id, array $data): \App\Models\VendorApplication
    {
        return $this->vendorApplicationRepository->update($id, $data);
    }

    public function submitApplication(int $id): \App\Models\VendorApplication
    {
        return $this->vendorApplicationRepository->update($id, [
            'status' => 'under_review',
            'submittedAt' => now()
        ]);
    }
}
