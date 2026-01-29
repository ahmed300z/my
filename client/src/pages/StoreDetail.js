import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Star, ShoppingCart, Store, ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const StoreDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const { data: store, isLoading, error } = useQuery(
    ['store', id],
    () => axios.get(`/api/stores/${id}`).then(res => res.data),
    { enabled: !!id }
  );

  const { data: productsData } = useQuery(
    ['storeProducts', id],
    () => axios.get(`/api/products/store/${id}`).then(res => res.data),
    { enabled: !!id }
  );

  const handleQuickAdd = (product) => {
    if (!user) return;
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Store not found.</p>
        <Link to="/stores" className="text-primary-600 hover:text-primary-700">
          Back to Stores
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link to="/stores" className="flex items-center text-gray-600 hover:text-gray-900">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Stores
      </Link>

      {/* Store Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <Store className="w-12 h-12 text-gray-400" />
            )}
          </div>
          
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{store.name}</h1>
            <p className="text-gray-700 mb-4">{store.description}</p>
            
            {store.contact && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                {store.contact.email && (
                  <div className="flex items-center text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    {store.contact.email}
                  </div>
                )}
                {store.contact.phone && (
                  <div className="flex items-center text-gray-600">
                    <Phone className="w-4 h-4 mr-2" />
                    {store.contact.phone}
                  </div>
                )}
                {store.address && (
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    {store.address.city}, {store.address.state}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Store Banner */}
      {store.banner && (
        <div className="w-full h-64 overflow-hidden rounded-lg">
          <img src={store.banner} alt={`${store.name} banner`} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Store Policies */}
      {store.settings && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Store Policies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {store.settings.shippingPolicy && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Shipping Policy</h3>
                <p className="text-gray-700 text-sm">{store.settings.shippingPolicy}</p>
              </div>
            )}
            {store.settings.returnPolicy && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Return Policy</h3>
                <p className="text-gray-700 text-sm">{store.settings.returnPolicy}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Store Products */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Products</h2>
        
        {productsData?.products?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {productsData.products.map((product) => (
              <div key={product._id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition">
                <Link to={`/product/${product._id}`}>
                  <div className="aspect-square overflow-hidden rounded-t-lg">
                    <img
                      src={product.images[0] || '/placeholder-product.jpg'}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </div>
                </Link>
                
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{product.name}</h3>
                  <div className="flex items-center mb-2">
                    {renderStars(product.ratings.average)}
                    <span className="text-sm text-gray-600 ml-2">({product.ratings.count})</span>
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
        ) : (
          <div className="text-center py-12">
            <div className="bg-gray-100 rounded-lg p-8">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products available</h3>
              <p className="text-gray-600">This store hasn't added any products yet.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoreDetail;
