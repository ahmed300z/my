<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class OrderController
{
    public function getOrders(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'orders' => []
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function getOrder(Request $request, Response $response): Response
    {
        $id = $request->getAttribute('id');
        $response->getBody()->write(json_encode([
            'success' => true,
            'order' => ['id' => $id]
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function createOrder(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Order created'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }
}
