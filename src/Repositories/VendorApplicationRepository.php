<?php

namespace App\Repositories;

use App\Models\VendorApplication;

class VendorApplicationRepository
{
    public function create(array $data): VendorApplication
    {
        return VendorApplication::create($data);
    }

    public function findByUserId(int $userId): ?VendorApplication
    {
        return VendorApplication::where('userId', $userId)->first();
    }

    public function findById(int $id): ?VendorApplication
    {
        return VendorApplication::find($id);
    }

    public function update(int $id, array $data): VendorApplication
    {
        $application = VendorApplication::find($id);
        $application->update($data);
        return $application;
    }

    public function getFiltered(array $filters): array
    {
        $query = VendorApplication::with(['user', 'reviewer']);
        
        if ($filters['status'] && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['search']) {
            $query->where('businessName', 'like', '%' . $filters['search'] . '%');
        }
        
        $page = $filters['page'] ?? 1;
        $limit = $filters['limit'] ?? 20;
        $offset = ($page - 1) * $limit;
        
        $total = $query->count();
        $applications = $query->offset($offset)->limit($limit)->get();
        
        return [
            'applications' => $applications->toArray(),
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'pages' => ceil($total / $limit),
                'limit' => $limit
            ]
        ];
    }

    public function getStats(): array
    {
        $stats = VendorApplication::selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN status = "pending" THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = "under_review" THEN 1 ELSE 0 END) as underReview,
            SUM(CASE WHEN status = "approved" THEN 1 ELSE 0 END) as approved,
            SUM(CASE WHEN status = "rejected" THEN 1 ELSE 0 END) as rejected,
            SUM(CASE WHEN status = "requires_info" THEN 1 ELSE 0 END) as requiresInfo
        ')->first();
        
        return [
            'total' => $stats->total,
            'pending' => $stats->pending,
            'underReview' => $stats->underReview,
            'approved' => $stats->approved,
            'rejected' => $stats->rejected,
            'requiresInfo' => $stats->requiresInfo
        ];
    }
}
