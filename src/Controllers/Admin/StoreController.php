<?php

namespace App\Controllers\Admin;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class StoreController
{
    public function getStores(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'stores' => []
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function getStore(Request $request, Response $response): Response
    {
        $id = $request->getAttribute('id');
        $response->getBody()->write(json_encode([
            'success' => true,
            'store' => ['id' => $id]
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function updateStoreStatus(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Store status updated'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }
}
