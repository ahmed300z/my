<?php

namespace App\Controllers\Admin;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class StatsController
{
    public function getStats(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'stats' => [
                'totalUsers' => 0,
                'totalStores' => 0,
                'totalOrders' => 0,
                'totalRevenue' => 0
            ]
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }
}
