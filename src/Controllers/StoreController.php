<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class StoreController
{
    public function getPublicStores(Request $request, Response $response): Response
    {
        // Return approved stores from database
        $response->getBody()->write(json_encode([
            'success' => true,
            'stores' => []
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function getPublicStore(Request $request, Response $response): Response
    {
        $id = $request->getAttribute('id');
        $response->getBody()->write(json_encode([
            'success' => true,
            'store' => ['id' => $id]
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function createStore(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Store created'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function getMyStore(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'store' => []
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function updateStore(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Store updated'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function deleteStore(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Store deleted'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }
}
