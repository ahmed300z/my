<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Services\VendorApplicationService;

class VendorApplicationController
{
    private $vendorApplicationService;

    public function __construct(VendorApplicationService $vendorApplicationService)
    {
        $this->vendorApplicationService = $vendorApplicationService;
    }

    public function getApplication(Request $request, Response $response): Response
    {
        $user = $request->getAttribute('user');
        
        try {
            $application = $this->vendorApplicationService->getApplicationByUserId($user->id);
            
            if (!$application) {
                $response->getBody()->write(json_encode([
                    'success' => true,
                    'application' => null,
                    'status' => 'none'
                ]));
                return $response->withStatus(200)->withHeader('Content-Type', 'application/json');
            }

            $response->getBody()->write(json_encode([
                'success' => true,
                'application' => $application->load(['user', 'reviewer']),
                'status' => $application->status
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to get application: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function createApplication(Request $request, Response $response): Response
    {
        $user = $request->getAttribute('user');
        $data = $request->getParsedBody();
        
        try {
            // Validate input
            $validation = $this->validateApplicationData($data);
            if (!$validation['valid']) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validation['errors']
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            // Create or update application
            $application = $this->vendorApplicationService->createOrUpdateApplication($user->id, $data);

            // Update user status
            $user->update(['vendorApplicationStatus' => $application->status]);

            $response->getBody()->write(json_encode([
                'success' => true,
                'message' => 'Application saved successfully',
                'application' => $application
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to save application: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function updateApplication(Request $request, Response $response): Response
    {
        $user = $request->getAttribute('user');
        $data = $request->getParsedBody();
        
        try {
            // Get existing application
            $application = $this->vendorApplicationService->getApplicationByUserId($user->id);
            
            if (!$application) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Application not found'
                ]));
                return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
            }

            // Check if application can be updated
            if ($application->isApproved() || $application->isRejected()) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Cannot update ' . $application->status . ' application'
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            // Update application
            $updatedApplication = $this->vendorApplicationService->updateApplication($application->id, $data);

            $response->getBody()->write(json_encode([
                'success' => true,
                'message' => 'Application updated successfully',
                'application' => $updatedApplication
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to update application: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function submitApplication(Request $request, Response $response): Response
    {
        $user = $request->getAttribute('user');
        
        try {
            // Get application
            $application = $this->vendorApplicationService->getApplicationByUserId($user->id);
            
            if (!$application) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Application not found'
                ]));
                return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
            }

            // Check if application can be submitted
            if (!$application->canBeSubmitted()) {
                $missingSteps = array_diff([1, 2, 3, 4], $application->completedSteps);
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Please complete all required steps before submitting',
                    'missingSteps' => array_values($missingSteps)
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            // Submit application
            $submittedApplication = $this->vendorApplicationService->submitApplication($application->id);

            // Update user status
            $user->update(['vendorApplicationStatus' => 'under_review']);

            $response->getBody()->write(json_encode([
                'success' => true,
                'message' => 'Application submitted for review',
                'application' => $submittedApplication
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to submit application: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function getStatus(Request $request, Response $response): Response
    {
        $user = $request->getAttribute('user');
        
        try {
            $application = $this->vendorApplicationService->getApplicationByUserId($user->id);
            
            if (!$application) {
                $response->getBody()->write(json_encode([
                    'success' => true,
                    'status' => 'none',
                    'message' => 'No application found'
                ]));
                return $response->withStatus(200)->withHeader('Content-Type', 'application/json');
            }

            $response->getBody()->write(json_encode([
                'success' => true,
                'status' => $application->status,
                'currentStep' => $application->currentStep,
                'completedSteps' => $application->completedSteps,
                'message' => $application->getStatusLabel()
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to get status: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    private function validateApplicationData(array $data): array
    {
        $errors = [];
        $valid = true;

        // Business name validation
        if (!isset($data['businessName']) || empty(trim($data['businessName']))) {
            $errors['businessName'] = 'Business name is required';
            $valid = false;
        }

        // Business category validation
        if (!isset($data['businessCategory']) || empty(trim($data['businessCategory']))) {
            $errors['businessCategory'] = 'Business category is required';
            $valid = false;
        }

        // Years in operation validation
        if (!isset($data['yearsInOperation']) || !is_numeric($data['yearsInOperation']) || $data['yearsInOperation'] < 1) {
            $errors['yearsInOperation'] = 'Years in operation must be at least 1';
            $valid = false;
        }

        // Contact person validation
        if (!isset($data['contactPerson']) || !is_array($data['contactPerson'])) {
            $errors['contactPerson'] = 'Contact person information is required';
            $valid = false;
        } else {
            if (!isset($data['contactPerson']['name']) || empty(trim($data['contactPerson']['name']))) {
                $errors['contactPerson.name'] = 'Contact person name is required';
                $valid = false;
            }
            if (!isset($data['contactPerson']['email']) || empty(trim($data['contactPerson']['email']))) {
                $errors['contactPerson.email'] = 'Contact person email is required';
                $valid = false;
            } elseif (!filter_var($data['contactPerson']['email'], FILTER_VALIDATE_EMAIL)) {
                $errors['contactPerson.email'] = 'Invalid email format';
                $valid = false;
            }
        }

        // Policy agreements validation
        if (!isset($data['qualityPolicyAgreed']) || !$data['qualityPolicyAgreed']) {
            $errors['qualityPolicyAgreed'] = 'You must agree to quality standards';
            $valid = false;
        }

        if (!isset($data['privacyPolicyAgreed']) || !$data['privacyPolicyAgreed']) {
            $errors['privacyPolicyAgreed'] = 'You must agree to privacy policy';
            $valid = false;
        }

        return ['valid' => $valid, 'errors' => $errors];
    }
}
