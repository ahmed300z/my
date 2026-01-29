<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VendorApplication extends Model
{
    protected $fillable = [
        'userId',
        'status',
        'businessName',
        'businessAddress',
        'businessPhone',
        'businessEmail',
        'businessWebsite',
        'businessCategory',
        'yearsInOperation',
        'contactPerson',
        'businessLicense',
        'taxId',
        'insuranceDocument',
        'permitsCertificates',
        'bankAccountDetails',
        'socialMediaLinks',
        'productServiceCatalog',
        'businessPhotos',
        'customerReferences',
        'serviceArea',
        'businessHours',
        'qualityPolicyAgreed',
        'returnPolicy',
        'shippingDeliveryTerms',
        'customerServiceCommitment',
        'privacyPolicyAgreed',
        'adminReviewNotes',
        'adminQualityScore',
        'adminReviewedBy',
        'adminReviewedAt',
        'rejectionReason',
        'additionalInfoRequired',
        'currentStep',
        'completedSteps'
    ];

    protected $casts = [
        'businessAddress' => 'array',
        'contactPerson' => 'array',
        'permitsCertificates' => 'array',
        'bankAccountDetails' => 'array',
        'socialMediaLinks' => 'array',
        'businessPhotos' => 'array',
        'customerReferences' => 'array',
        'serviceArea' => 'array',
        'businessHours' => 'array',
        'additionalInfoRequired' => 'array',
        'completedSteps' => 'array',
        'qualityPolicyAgreed' => 'boolean',
        'privacyPolicyAgreed' => 'boolean',
        'adminReviewedAt' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'userId');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'adminReviewedBy');
    }

    // Scopes
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeUnderReview($query)
    {
        return $query->where('status', 'under_review');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    public function scopeRequiresInfo($query)
    {
        return $query->where('status', 'requires_info');
    }

    // Methods
    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isUnderReview(): bool
    {
        return $this->status === 'under_review';
    }

    public function isApproved(): bool
    {
        return $this->status === 'approved';
    }

    public function isRejected(): bool
    {
        return $this->status === 'rejected';
    }

    public function requiresInfo(): bool
    {
        return $this->status === 'requires_info';
    }

    public function isCompleted(): bool
    {
        return $this->currentStep >= 4 && count($this->completedSteps) >= 4;
    }

    public function canBeSubmitted(): bool
    {
        $requiredSteps = [1, 2, 3, 4];
        return !array_diff($requiredSteps, $this->completedSteps);
    }

    public function getQualityScoreLabel(): string
    {
        if ($this->adminQualityScore >= 90) return 'Excellent';
        if ($this->adminQualityScore >= 80) return 'Very Good';
        if ($this->adminQualityScore >= 70) return 'Good';
        return 'Fair';
    }

    public function getStatusLabel(): string
    {
        return ucwords(str_replace('_', ' ', $this->status));
    }

    public function approve($adminId, $qualityScore = 80, $notes = null): void
    {
        $this->update([
            'status' => 'approved',
            'adminReviewedBy' => $adminId,
            'adminReviewedAt' => now(),
            'adminQualityScore' => $qualityScore,
            'adminReviewNotes' => $notes
        ]);
    }

    public function reject($adminId, $reason): void
    {
        $this->update([
            'status' => 'rejected',
            'adminReviewedBy' => $adminId,
            'adminReviewedAt' => now(),
            'rejectionReason' => $reason,
            'adminReviewNotes' => 'Application rejected'
        ]);
    }

    public function requestMoreInfo($adminId, $requiredInfo): void
    {
        $this->update([
            'status' => 'requires_info',
            'adminReviewedBy' => $adminId,
            'adminReviewedAt' => now(),
            'additionalInfoRequired' => $requiredInfo,
            'adminReviewNotes' => 'Additional information required'
        ]);
    }
}
