import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layout Components
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';

// Public Pages
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Stores from './pages/Stores';
import StoreDetail from './pages/StoreDetail';
import Login from './pages/Login';
import Register from './pages/Register';

// Shopper Pages
import Cart from './pages/shopper/Cart';
import Checkout from './pages/shopper/Checkout';
import Orders from './pages/shopper/Orders';
import Profile from './pages/shopper/Profile';

// Store Owner Pages
import Dashboard from './pages/store/Dashboard';
import StoreProducts from './pages/store/StoreProducts';
import AddProduct from './pages/store/AddProduct';
import StoreOrders from './pages/store/StoreOrders';
import StoreSettings from './pages/store/StoreSettings';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminStores from './pages/admin/AdminStores';
import AdminOrders from './pages/admin/AdminOrders';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <Router>
            <div className="App">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="products" element={<Products />} />
                  <Route path="product/:id" element={<ProductDetail />} />
                  <Route path="stores" element={<Stores />} />
                  <Route path="store/:id" element={<StoreDetail />} />
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                </Route>

                {/* Shopper Routes */}
                <Route path="/" element={<Layout />}>
                  <Route element={<ProtectedRoute allowedRoles={['shopper']} />}>
                    <Route path="cart" element={<Cart />} />
                    <Route path="checkout" element={<Checkout />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="profile" element={<Profile />} />
                  </Route>
                </Route>

                {/* Store Owner Routes */}
                <Route path="/store" element={<Layout />}>
                  <Route element={<ProtectedRoute allowedRoles={['store_owner']} />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="products" element={<StoreProducts />} />
                    <Route path="products/add" element={<AddProduct />} />
                    <Route path="products/edit/:id" element={<AddProduct />} />
                    <Route path="orders" element={<StoreOrders />} />
                    <Route path="settings" element={<StoreSettings />} />
                  </Route>
                </Route>

                {/* Admin Routes */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="stores" element={<AdminStores />} />
                    <Route path="orders" element={<AdminOrders />} />
                  </Route>
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <Toaster position="top-right" />
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
