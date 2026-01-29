<?php

namespace App\Controllers\Admin;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class UserController
{
    public function getUsers(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'users' => []
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function updateUserStatus(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode([
            'success' => true,
            'message' => 'User status updated'
        ]));
        return $response->withHeader('Content-Type', 'application/json');
    }
}
