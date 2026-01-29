<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class User extends Model
{
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
        'address',
        'isActive',
        'vendorApplicationStatus',
        'businessInfo',
        'adminNotes'
    ];

    protected $hidden = [
        'password',
        'remember_token'
    ];

    protected $casts = [
        'address' => 'array',
        'businessInfo' => 'array',
        'isActive' => 'boolean',
        'email_verified_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Relationships
    public function vendorApplication(): HasOne
    {
        return $this->hasOne(VendorApplication::class, 'userId');
    }

    public function stores(): HasMany
    {
        return $this->hasMany(Store::class, 'ownerId');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'customerId');
    }

    public function reviewedApplications(): HasMany
    {
        return $this->hasMany(VendorApplication::class, 'adminReviewedBy');
    }

    public function approvedStores(): HasMany
    {
        return $this->hasMany(Store::class, 'adminApprovedBy');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('isActive', true);
    }

    public function scopeByRole($query, $role)
    {
        return $query->where('role', $role);
    }

    // Methods
    public function isVendor(): bool
    {
        return $this->role === 'store_owner';
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isShopper(): bool
    {
        return $this->role === 'shopper';
    }

    public function hasVendorApplication(): bool
    {
        return $this->vendorApplicationStatus !== 'none';
    }

    public function isVendorApproved(): bool
    {
        return $this->vendorApplicationStatus === 'approved';
    }

    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = password_hash($value, PASSWORD_DEFAULT);
    }

    public function verifyPassword($password): bool
    {
        return password_verify($password, $this->password);
    }

    public function generateToken(): string
    {
        $payload = [
            'user_id' => $this->id,
            'email' => $this->email,
            'role' => $this->role,
            'iat' => time(),
            'exp' => time() + (60 * 60 * 24) // 24 hours
        ];
        
        return \Firebase\JWT\JWT::encode($payload, $_ENV['JWT_SECRET'] ?? 'marketplace-secret');
    }

    public static function findByEmail($email): ?User
    {
        return static::where('email', $email)->first();
    }

    public static function findByToken($token): ?User
    {
        try {
            $decoded = \Firebase\JWT\JWT::decode($token, new \Firebase\JWT\Key($_ENV['JWT_SECRET'] ?? 'marketplace-secret', 'HS256'));
            return static::find($decoded->user_id);
        } catch (\Exception $e) {
            return null;
        }
    }
}
