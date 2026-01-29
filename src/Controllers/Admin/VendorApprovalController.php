<?php

namespace App\Controllers\Admin;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Services\Admin\VendorApprovalService;

class VendorApprovalController
{
    private $vendorApprovalService;

    public function __construct(VendorApprovalService $vendorApprovalService)
    {
        $this->vendorApprovalService = $vendorApprovalService;
    }

    public function getApplications(Request $request, Response $response): Response
    {
        $params = $request->getQueryParams();
        
        try {
            $filters = [
                'status' => $params['status'] ?? 'all',
                'page' => (int)($params['page'] ?? 1),
                'limit' => (int)($params['limit'] ?? 20),
                'search' => $params['search'] ?? null
            ];

            $result = $this->vendorApprovalService->getApplications($filters);

            $response->getBody()->write(json_encode([
                'success' => true,
                'applications' => $result['applications'],
                'pagination' => $result['pagination']
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to get applications: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function getApplication(Request $request, Response $response): Response
    {
        $id = $request->getAttribute('id');
        
        try {
            $application = $this->vendorApprovalService->getApplicationById($id);
            
            if (!$application) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Application not found'
                ]));
                return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
            }

            $response->getBody()->write(json_encode([
                'success' => true,
                'application' => $application->load(['user', 'reviewer'])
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

    public function updateStatus(Request $request, Response $response): Response
    {
        $id = $request->getAttribute('id');
        $admin = $request->getAttribute('user');
        $data = $request->getParsedBody();
        
        try {
            // Validate input
            if (!isset($data['status']) || !in_array($data['status'], ['approved', 'rejected', 'requires_info'])) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Invalid status'
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            // Get application
            $application = $this->vendorApprovalService->getApplicationById($id);
            
            if (!$application) {
                $response->getBody()->write(json_encode([
                    'success' => false,
                    'message' => 'Application not found'
                ]));
                return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
            }

            // Update status based on action
            switch ($data['status']) {
                case 'approved':
                    $qualityScore = $data['qualityScore'] ?? 80;
                    $adminNotes = $data['adminNotes'] ?? 'Application approved after thorough review';
                    $this->vendorApprovalService->approveApplication($id, $admin->id, $qualityScore, $adminNotes);
                    break;
                    
                case 'rejected':
                    if (!isset($data['rejectionReason']) || empty(trim($data['rejectionReason']))) {
                        $response->getBody()->write(json_encode([
                            'success' => false,
                            'message' => 'Rejection reason is required'
                        ]));
                        return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
                    }
                    $this->vendorApprovalService->rejectApplication($id, $admin->id, $data['rejectionReason']);
                    break;
                    
                case 'requires_info':
                    if (!isset($data['additionalInfoRequired']) || !is_array($data['additionalInfoRequired'])) {
                        $response->getBody()->write(json_encode([
                            'success' => false,
                            'message' => 'Additional information requirements are required'
                        ]));
                        return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
                    }
                    $this->vendorApprovalService->requestMoreInfo($id, $admin->id, $data['additionalInfoRequired']);
                    break;
            }

            // Get updated application
            $updatedApplication = $this->vendorApprovalService->getApplicationById($id);

            $response->getBody()->write(json_encode([
                'success' => true,
                'message' => 'Application status updated successfully',
                'application' => $updatedApplication
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to update application status: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    public function getStats(Request $request, Response $response): Response
    {
        try {
            $stats = $this->vendorApprovalService->getApplicationStats();

            $response->getBody()->write(json_encode([
                'success' => true,
                'stats' => $stats
            ]));

            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Exception $e) {
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Failed to get stats: ' . $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }
}
