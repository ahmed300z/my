<?php

namespace App\Middleware;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface as RequestHandler;
use App\Models\User;

class AuthMiddleware
{
    public function __invoke(Request $request, RequestHandler $handler): Response
    {
        $token = $this->extractTokenFromRequest($request);
        
        if (!$token) {
            $response = new \Slim\Psr7\Response();
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Authorization token required'
            ]));
            return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
        }

        $user = User::findByToken($token);
        
        if (!$user) {
            $response = new \Slim\Psr7\Response();
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Invalid or expired token'
            ]));
            return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
        }

        if (!$user->isActive) {
            $response = new \Slim\Psr7\Response();
            $response->getBody()->write(json_encode([
                'success' => false,
                'message' => 'Account is deactivated'
            ]));
            return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
        }

        // Add user to request attributes
        $request = $request->withAttribute('user', $user);
        
        return $handler->handle($request);
    }

    private function extractTokenFromRequest(Request $request): ?string
    {
        // Check Authorization header first
        $authHeader = $request->getHeaderLine('Authorization');
        if ($authHeader && preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            return $matches[1];
        }

        // Check query parameter
        $token = $request->getQueryParams()['token'] ?? null;
        if ($token) {
            return $token;
        }

        // Check cookie
        $cookies = $request->getCookieParams();
        return $cookies['auth_token'] ?? null;
    }
}
