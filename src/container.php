<?php

use App\Controllers\AuthController;
use App\Controllers\VendorApplicationController;
use App\Controllers\StoreController;
use App\Controllers\ProductController;
use App\Controllers\OrderController;
use App\Controllers\UserController;
use App\Controllers\Admin\VendorApprovalController;
use App\Controllers\Admin\StoreController as AdminStoreController;
use App\Controllers\Admin\UserController as AdminUserController;
use App\Controllers\Admin\StatsController;
use App\Services\AuthService;
use App\Services\VendorApplicationService;
use App\Services\StoreService;
use App\Services\ProductService;
use App\Services\OrderService;
use App\Services\UserService;
use App\Services\Admin\VendorApprovalService;
use App\Services\Admin\StatsService;
use App\Repositories\UserRepository;
use App\Repositories\VendorApplicationRepository;
use App\Repositories\StoreRepository;
use App\Repositories\ProductRepository;
use App\Repositories\OrderRepository;

return [
    // Controllers
    AuthController::class => function($container) {
        return new AuthController($container->get(AuthService::class));
    },
    
    VendorApplicationController::class => function($container) {
        return new VendorApplicationController($container->get(VendorApplicationService::class));
    },
    
    StoreController::class => function($container) {
        return new StoreController($container->get(StoreService::class));
    },
    
    ProductController::class => function($container) {
        return new ProductController($container->get(ProductService::class));
    },
    
    OrderController::class => function($container) {
        return new OrderController($container->get(OrderService::class));
    },
    
    UserController::class => function($container) {
        return new UserController($container->get(UserService::class));
    },
    
    // Admin Controllers
    VendorApprovalController::class => function($container) {
        return new VendorApprovalController($container->get(VendorApprovalService::class));
    },
    
    AdminStoreController::class => function($container) {
        return new AdminStoreController($container->get(StoreService::class));
    },
    
    AdminUserController::class => function($container) {
        return new AdminUserController($container->get(UserService::class));
    },
    
    StatsController::class => function($container) {
        return new StatsController($container->get(StatsService::class));
    },
    
    // Services
    AuthService::class => function($container) {
        return new AuthService($container->get(UserRepository::class));
    },
    
    VendorApplicationService::class => function($container) {
        return new VendorApplicationService($container->get(VendorApplicationRepository::class));
    },
    
    StoreService::class => function($container) {
        return new StoreService($container->get(StoreRepository::class));
    },
    
    ProductService::class => function($container) {
        return new ProductService($container->get(ProductRepository::class));
    },
    
    OrderService::class => function($container) {
        return new OrderService($container->get(OrderRepository::class));
    },
    
    UserService::class => function($container) {
        return new UserService($container->get(UserRepository::class));
    },
    
    VendorApprovalService::class => function($container) {
        return new VendorApprovalService($container->get(VendorApplicationRepository::class));
    },
    
    StatsService::class => function($container) {
        return new StatsService();
    },
    
    // Repositories
    UserRepository::class => function($container) {
        return new UserRepository();
    },
    
    VendorApplicationRepository::class => function($container) {
        return new VendorApplicationRepository();
    },
    
    StoreRepository::class => function($container) {
        return new StoreRepository();
    },
    
    ProductRepository::class => function($container) {
        return new ProductRepository();
    },
    
    OrderRepository::class => function($container) {
        return new OrderRepository();
    },
];
