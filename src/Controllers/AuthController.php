<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Services\AuthService;

class AuthController
{
    private $authService;

    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function register(Request $request, Response $response): Response
    {
        $data = $request->getParsedBody();
        
        try {
            // Validate input
            $validation = $this->validateRegistrationData($data);
            if (!$validation['valid']) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validation['errors']
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            // Check if user already exists
            if ($this->authService->userExists($data['email'])) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Email already registered'
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            // Create user
            $user = $this->authService->register($data);
            
            // Generate token
            $token = $user->generateToken();

            $response->getBody()->write(json_encode([
                'success' => true,
                'message' => 'Registration successful',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'vendorApplicationStatus' => $user->vendorApplicationStatus
                ],
                'token' => $token
            ]));

            return $response->withStatus(201)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Registration failed: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function login(Request $request, Response $response): Response
    {
        $data = $request->getParsedBody();
        
        try {
            // Validate input
            if (!isset($data['email']) || !isset($data['password'])) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Email and password are required'
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            // Authenticate user
            $user = $this->authService->login($data['email'], $data['password']);
            
            if (!$user) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ]));
                return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
            }

            // Check if user is active
            if (!$user->isActive) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Account is deactivated'
                ]));
                return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
            }

            // Generate token
            $token = $user->generateToken();

            $response->getBody()->write(json_encode([
                'success' => true,
                'message' => 'Login successful',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'vendorApplicationStatus' => $user->vendorApplicationStatus
                ],
                'token' => $token
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Login failed: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function logout(Request $request, Response $response): Response
    {
        // In a stateless JWT system, logout is typically handled client-side
        // by removing the token from storage
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Logout successful'
        ]));

        return $response->withStatus(200)->withHeader('Content-Type', 'application/json');
    }

    private function validateRegistrationData(array $data): array
    {
        $errors = [];
        $valid = true;

        // Name validation
        if (!isset($data['name']) || empty(trim($data['name']))) {
            $errors['name'] = 'Name is required';
            $valid = false;
        }

        // Email validation
        if (!isset($data['email']) || empty(trim($data['email']))) {
            $errors['email'] = 'Email is required';
            $valid = false;
        } elseif (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Invalid email format';
            $valid = false;
        }

        // Password validation
        if (!isset($data['password']) || empty($data['password'])) {
            $errors['password'] = 'Password is required';
            $valid = false;
        } elseif (strlen($data['password']) < 6) {
            $errors['password'] = 'Password must be at least 6 characters';
            $valid = false;
        }

        // Role validation
        if (!isset($data['role']) || !in_array($data['role'], ['shopper', 'store_owner', 'admin'])) {
            $errors['role'] = 'Invalid role';
            $valid = false;
        }

        // Phone validation (optional but recommended)
        if (isset($data['phone']) && !empty($data['phone'])) {
            if (!preg_match('/^[\d\s\-\+\(\)]+$/', $data['phone'])) {
                $errors['phone'] = 'Invalid phone format';
                $valid = false;
            }
        }

        // Address validation for store owners
        if (isset($data['role']) && $data['role'] === 'store_owner') {
            if (!isset($data['address']) || !is_array($data['address'])) {
                $errors['address'] = 'Address is required for store owners';
                $valid = false;
            } else {
                $requiredAddressFields = ['street', 'city', 'state', 'zipCode', 'country'];
                foreach ($requiredAddressFields as $field) {
                    if (!isset($data['address'][$field]) || empty(trim($data['address'][$field]))) {
                        $errors["address_{$field}"] = ucfirst($field) . ' is required';
                        $valid = false;
                    }
                }
            }
        }

        return ['valid' => $valid, 'errors' => $errors];
    }
}
