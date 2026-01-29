<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Store extends Model
{
    protected $fillable = [
        'ownerId',
        'name',
        'description',
        'address',
        'phone',
        'email',
        'website',
        'logo',
        'banner',
        'businessHours',
        'socialMedia',
        'adminApprovalStatus',
        'adminApprovedBy',
        'adminApprovedAt',
        'qualityScore',
        'trustBadges',
        'businessVerification',
        'performanceMetrics',
        'rejectionReason',
        'adminNotes',
        'featured',
        'featuredAt'
    ];

    protected $casts = [
        'address' => 'array',
        'businessHours' => 'array',
        'socialMedia' => 'array',
        'trustBadges' => 'array',
        'businessVerification' => 'array',
        'performanceMetrics' => 'array',
        'adminApprovalStatus' => 'string',
        'featured' => 'boolean',
        'adminApprovedAt' => 'datetime',
        'featuredAt' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Relationships
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'ownerId');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'adminApprovedBy');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'storeId');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'storeId');
    }

    // Scopes
    public function scopeApproved($query)
    {
        return $query->where('adminApprovalStatus', 'approved');
    }

    public function scopePending($query)
    {
        return $query->where('adminApprovalStatus', 'pending');
    }

    public function scopeRejected($query)
    {
        return $query->where('adminApprovalStatus', 'rejected');
    }

    public function scopeFeatured($query)
    {
        return $query->where('featured', true);
    }

    public function scopeByQualityScore($query, $minScore)
    {
        return $query->where('qualityScore', '>=', $minScore);
    }

    // Methods
    public function isApproved(): bool
    {
        return $this->adminApprovalStatus === 'approved';
    }

    public function isPending(): bool
    {
        return $this->adminApprovalStatus === 'pending';
    }

    public function isRejected(): bool
    {
        return $this->adminApprovalStatus === 'rejected';
    }

    public function isFeatured(): bool
    {
        return $this->featured;
    }

    public function getQualityScoreLabel(): string
    {
        if ($this->qualityScore >= 90) return 'Excellent';
        if ($this->qualityScore >= 80) return 'Very Good';
        if ($this->qualityScore >= 70) return 'Good';
        return 'Fair';
    }

    public function getQualityScoreColor(): string
    {
        if ($this->qualityScore >= 90) return 'green';
        if ($this->qualityScore >= 80) return 'blue';
        if ($this->qualityScore >= 70) return 'yellow';
        return 'gray';
    }

    public function hasTrustBadge($badge): bool
    {
        return $this->trustBadges[$badge] ?? false;
    }

    public function isVerified($verification): bool
    {
        return $this->businessVerification[$verification] ?? false;
    }

    public function approve($adminId, $qualityScore = 80): void
    {
        $this->update([
            'adminApprovalStatus' => 'approved',
            'adminApprovedBy' => $adminId,
            'adminApprovedAt' => now(),
            'qualityScore' => $qualityScore,
            'trustBadges' => array_merge($this->trustBadges ?? [], [
                'adminVetted' => true,
                'qualityCertified' => $qualityScore >= 80
            ])
        ]);
    }

    public function reject($adminId, $reason): void
    {
        $this->update([
            'adminApprovalStatus' => 'rejected',
            'adminApprovedBy' => $adminId,
            'adminApprovedAt' => now(),
            'rejectionReason' => $reason
        ]);
    }

    public function feature(): void
    {
        $this->update([
            'featured' => true,
            'featuredAt' => now(),
            'trustBadges' => array_merge($this->trustBadges ?? [], [
                'customerFavorite' => true
            ])
        ]);
    }

    public function unfeature(): void
    {
        $this->update([
            'featured' => false,
            'trustBadges' => array_merge($this->trustBadges ?? [], [
                'customerFavorite' => false
            ])
        ]);
    }

    public function updatePerformanceMetrics($metrics): void
    {
        $this->update([
            'performanceMetrics' => array_merge($this->performanceMetrics ?? [], $metrics)
        ]);
    }

    public function getAverageRating(): float
    {
        return $this->products()->avg('rating') ?? 0;
    }

    public function getTotalSales(): float
    {
        return $this->orders()->where('status', 'completed')->sum('total');
    }

    public function isOpen(): bool
    {
        if (!$this->businessHours) return false;
        
        $now = now();
        $day = strtolower($now->format('l'));
        $currentTime = $now->format('H:i');
        
        if (!isset($this->businessHours[$day])) return false;
        
        $hours = $this->businessHours[$day];
        return $currentTime >= $hours['open'] && $currentTime <= $hours['closed'];
    }
}
