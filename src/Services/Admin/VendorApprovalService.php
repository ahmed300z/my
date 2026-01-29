<?php

namespace App\Services\Admin;

use App\Repositories\VendorApplicationRepository;

class VendorApprovalService
{
    private $vendorApplicationRepository;

    public function __construct(VendorApplicationRepository $vendorApplicationRepository)
    {
        $this->vendorApplicationRepository = $vendorApplicationRepository;
    }

    public function getApplications(array $filters): array
    {
        return $this->vendorApplicationRepository->getFiltered($filters);
    }

    public function getApplicationById(int $id): ?\App\Models\VendorApplication
    {
        return $this->vendorApplicationRepository->findById($id);
    }

    public function approveApplication(int $id, int $adminId, int $qualityScore, string $notes): void
    {
        $this->vendorApplicationRepository->update($id, [
            'status' => 'approved',
            'adminReviewedBy' => $adminId,
            'adminReviewedAt' => now(),
            'adminQualityScore' => $qualityScore,
            'adminReviewNotes' => $notes
        ]);
    }

    public function rejectApplication(int $id, int $adminId, string $reason): void
    {
        $this->vendorApplicationRepository->update($id, [
            'status' => 'rejected',
            'adminReviewedBy' => $adminId,
            'adminReviewedAt' => now(),
            'rejectionReason' => $reason
        ]);
    }

    public function requestMoreInfo(int $id, int $adminId, array $requiredInfo): void
    {
        $this->vendorApplicationRepository->update($id, [
            'status' => 'requires_info',
            'adminReviewedBy' => $adminId,
            'adminReviewedAt' => now(),
            'additionalInfoRequired' => $requiredInfo
        ]);
    }

    public function getApplicationStats(): array
    {
        return $this->vendorApplicationRepository->getStats();
    }
}
