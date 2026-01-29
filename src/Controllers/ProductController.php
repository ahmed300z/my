<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class ProductController
{
    public function getProducts(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'products' => []
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function getProduct(Request $request, Response $response): Response
    {
        $id = $request->getAttribute('id');
        $response->getBody()->write(json_encode([
            'success' => true,
            'product' => ['id' => $id]
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function createProduct(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Product created'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function updateProduct(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Product updated'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function deleteProduct(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Product deleted'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function uploadImage(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'Image uploaded'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }
}
