<?php

namespace App\Services;

use App\Repositories\UserRepository;

class AuthService
{
    private $userRepository;

    public function __construct(UserRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function register(array $data): \App\Models\User
    {
        return $this->userRepository->create($data);
    }

    public function login(string $email, string $password): ?\App\Models\User
    {
        $user = $this->userRepository->findByEmail($email);
        
        if ($user && $user->verifyPassword($password)) {
            return $user;
        }
        
        return null;
    }

    public function userExists(string $email): bool
    {
        return $this->userRepository->findByEmail($email) !== null;
    }
}
