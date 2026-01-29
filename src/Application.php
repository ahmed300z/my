<?php

namespace App;

use DI\Container;
use DI\ContainerBuilder;
use Slim\Factory\AppFactory;
use Slim\Middleware\ErrorMiddleware;
use Monolog\Logger;
use Monolog\Handler\StreamHandler;

class Application
{
    private $app;
    private $container;

    public function __construct()
    {
        $this->createContainer();
        $this->createApp();
        $this->setupDatabase();
        $this->setupLogger();
    }

    private function createContainer()
    {
        $builder = new ContainerBuilder();
        $builder->addDefinitions(__DIR__ . '/container.php');
        $this->container = $builder->build();
    }

    private function createApp()
    {
        AppFactory::setContainer($this->container);
        $this->app = AppFactory::create();
        
        // Add body parsing middleware
        $this->app->addBodyParsingMiddleware();
        
        // Add routing middleware
        $this->app->addRoutingMiddleware();
    }

    private function setupDatabase()
    {
        $capsule = new \Illuminate\Database\Capsule\Manager();
        $capsule->addConnection([
            'driver'    => 'mysql',
            'host'      => $_ENV['DB_HOST'] ?? 'localhost',
            'database'  => $_ENV['DB_DATABASE'] ?? 'small_store_ecommerce',
            'username'  => $_ENV['DB_USERNAME'] ?? 'root',
            'password'  => $_ENV['DB_PASSWORD'] ?? '123456789',
            'charset'   => 'utf8mb4',
            'collation' => 'utf8mb4_unicode_ci',
            'prefix'    => '',
        ]);
        
        $capsule->setAsGlobal();
        $capsule->bootEloquent();
        
        $this->container->set('db', $capsule);
    }

    private function setupLogger()
    {
        $logger = new Logger('marketplace');
        $logger->pushHandler(new StreamHandler(__DIR__ . '/../logs/app.log', Logger::DEBUG));
        $this->container->set('logger', $logger);
    }

    public function add($middleware)
    {
        $this->app->add($middleware);
        return $this;
    }

    public function group($pattern, $callable)
    {
        $this->app->group($pattern, $callable);
        return $this;
    }

    public function get($pattern, $callable)
    {
        $this->app->get($pattern, $callable);
        return $this;
    }

    public function post($pattern, $callable)
    {
        $this->app->post($pattern, $callable);
        return $this;
    }

    public function put($pattern, $callable)
    {
        $this->app->put($pattern, $callable);
        return $this;
    }

    public function delete($pattern, $callable)
    {
        $this->app->delete($pattern, $callable);
        return $this;
    }

    public function addErrorMiddleware($displayErrorDetails, $logErrors, $logErrorDetails)
    {
        $errorMiddleware = new ErrorMiddleware(
            $this->app->getCallableResolver(),
            $this->app->getResponseFactory(),
            $displayErrorDetails,
            $logErrors,
            $logErrorDetails
        );
        $this->app->add($errorMiddleware);
        return $this;
    }

    public function run()
    {
        $this->app->run();
    }
}
