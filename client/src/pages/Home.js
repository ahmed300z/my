import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Star, ShoppingCart, Store, TrendingUp, Users, Package, Shield, CheckCircle, Award, MapPin } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import TrustBadges from '../components/TrustBadges';
import Logo from '../components/Logo';
import axios from 'axios';

const Home = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [featuredCategory, setFeaturedCategory] = useState('all');

  const { data: products, isLoading: productsLoading } = useQuery(
    'featuredProducts',
    () => axios.get('/api/products?limit=8').then(res => res.data.products),
    { refetchOnWindowFocus: false }
  );

  const { data: stores, isLoading: storesLoading } = useQuery(
    'featuredStores',
    () => axios.get('/api/stores?limit=6').then(res => res.data.stores),
    { refetchOnWindowFocus: false }
  );

  const { data: categories } = useQuery(
    'categories',
    () => axios.get('/api/products').then(res => {
      const cats = [...new Set(res.data.products.map(p => p.category))];
      return cats.slice(0, 8);
    }),
    { refetchOnWindowFocus: false }
  );

  const handleQuickAdd = (product) => {
    if (!user) {
      return;
    }
    addToCart(product, 1);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  if (productsLoading || storesLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 md:p-12 text-white">
        <div className="max-w-3xl">
          <div className="flex items-center mb-6">
            <Logo size="large" className="mr-4" />
            <div>
              <h1 className="text-4xl md:text-6xl font-bold mb-2">
                Hyper-Local Marketplace
              </h1>
              <div className="flex items-center">
                <Shield className="w-6 h-6 mr-2" />
                <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  Every Store Admin-Approved
                </span>
              </div>
            </div>
          </div>
          <p className="text-xl mb-8 text-primary-100">
            Quality-controlled marketplace where every store is handpicked for excellence. 
            Support local businesses with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/products"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
            >
              Shop Vetted Stores
            </Link>
            <Link
              to="/vendor/application"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition"
            >
              Open Your Local Shop
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Promise Section */}
      <section className="bg-green-50 rounded-2xl p-8 md:p-12">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Shop Local with Confidence
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Every store in our marketplace has been personally reviewed and approved by our admin team 
            to ensure exceptional quality, reliability, and service. We're not just another marketplace - 
            we're your trusted gateway to the best local businesses.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <Shield className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Admin-Vetted Businesses</h3>
                <p className="text-sm text-gray-600">Every vendor passes our rigorous approval process</p>
              </div>
            </div>
            <div className="text-center">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Quality Standards Met</h3>
                <p className="text-sm text-gray-600">Stores must maintain excellent service and product quality</p>
              </div>
            </div>
            <div className="text-center">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <MapPin className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Genuinely Local</h3>
                <p className="text-sm text-gray-600">We confirm each business is truly local and established</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-3">
            <Store className="w-8 h-8 text-primary-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{stores?.length || 0}</p>
              <p className="text-gray-600">Vetted Stores</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-3">
            <Package className="w-8 h-8 text-primary-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{products?.length || 0}</p>
              <p className="text-gray-600">Quality Products</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-3">
            <Users className="w-8 h-8 text-primary-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">1,200+</p>
              <p className="text-gray-600">Happy Customers</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-8 h-8 text-primary-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">100%</p>
              <p className="text-gray-600">Admin Approved</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
          <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium">
            View All →
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products?.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition">
              <Link to={`/product/${product.id}`}>
                <div className="aspect-square overflow-hidden rounded-t-lg">
                  <img
                    src={product.images?.[0] || '/placeholder-product.jpg'}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition"
                  />
                </div>
              </Link>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{product.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{product.store?.name}</p>
                <div className="flex items-center mb-2">
                  {renderStars(product.rating || 0)}
                  <span className="text-sm text-gray-600 ml-2">({product.ratingCount || 0})</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">${product.price}</span>
                  {user?.role === 'shopper' && (
                    <button
                      onClick={() => handleQuickAdd(product)}
                      className="bg-primary-600 text-white p-2 rounded-lg hover:bg-primary-700 transition"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories && (
        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Popular Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category) => (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition text-center"
              >
                <h3 className="font-semibold text-gray-900 capitalize">{category}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Stores */}
      <section>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Featured Stores</h2>
          <Link to="/stores" className="text-primary-600 hover:text-primary-700 font-medium">
            View All →
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores?.map((store) => (
            <Link key={store.id} to={`/store/${store.id}`} className="block">
              <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition">
                <div className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                      {store.logo ? (
                        <img src={store.logo} alt={store.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <Store className="w-8 h-8 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{store.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-1">{store.description}</p>
                      <TrustBadges store={store} className="mt-2" />
                    </div>
                  </div>
                  <p className="text-gray-700 line-clamp-2 text-sm">{store.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-50 rounded-2xl p-8 md:p-12 text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-primary-100 p-3 rounded-full">
            <Award className="w-8 h-8 text-primary-600" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Ready to Join Our Trusted Marketplace?
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Transform your local business into a digital landmark. Every vendor is handpicked for quality 
          and gets access to our community of loyal local customers.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <Link
            to="/vendor/application"
            className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition inline-block"
          >
            Open Your Local Shop
          </Link>
          <Link
            to="/about/vendor-process"
            className="border-2 border-primary-600 text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-600 hover:text-white transition inline-block"
          >
            Learn About Our Process
          </Link>
        </div>
        <div className="text-sm text-gray-600">
          <p>✓ Quality-controlled marketplace</p>
          <p>✓ Admin approval process</p>
          <p>✓ Community-focused customers</p>
          <p>✓ No technical skills required</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
