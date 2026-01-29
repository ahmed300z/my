import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Star, ShoppingCart, Store, ArrowLeft, Minus, Plus } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = React.useState(1);
  const [selectedImage, setSelectedImage] = React.useState(0);

  const { data: product, isLoading, error } = useQuery(
    ['product', id],
    () => axios.get(`/api/products/${id}`).then(res => res.data),
    { enabled: !!id }
  );

  const handleAddToCart = () => {
    if (!user) return;
    addToCart(product, quantity);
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

  if (error || !product) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Product not found.</p>
        <Link to="/products" className="text-primary-600 hover:text-primary-700">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Link to="/products" className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Products
      </Link>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Images */}
          <div>
            <div className="aspect-square overflow-hidden rounded-lg mb-4">
              <img
                src={product.images[selectedImage] || '/placeholder-product.jpg'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 ${
                      selectedImage === index ? 'border-primary-500' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            
            <div className="flex items-center mb-4">
              {renderStars(product.ratings.average)}
              <span className="text-sm text-gray-600 ml-2">
                ({product.ratings.count} reviews)
              </span>
            </div>

            <div className="flex items-center mb-4">
              <span className="text-3xl font-bold text-gray-900">${product.price}</span>
            </div>

            <div className="mb-6">
              <Link to={`/store/${product.store._id}`} className="flex items-center text-gray-600 hover:text-primary-600">
                <Store className="w-4 h-4 mr-2" />
                {product.store.name}
              </Link>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700">{product.description}</p>
            </div>

            {product.attributes && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Product Details</h3>
                <div className="space-y-2">
                  {product.attributes.color && (
                    <p><span className="font-medium">Color:</span> {product.attributes.color}</p>
                  )}
                  {product.attributes.size && (
                    <p><span className="font-medium">Size:</span> {product.attributes.size}</p>
                  )}
                  {product.attributes.weight && (
                    <p><span className="font-medium">Weight:</span> {product.attributes.weight}</p>
                  )}
                  {product.attributes.dimensions && (
                    <p><span className="font-medium">Dimensions:</span> {product.attributes.dimensions.length} x {product.attributes.dimensions.width} x {product.attributes.dimensions.height}</p>
                  )}
                </div>
              </div>
            )}

            <div className="mb-6">
              <p className="text-sm text-gray-600">
                <span className="font-medium">SKU:</span> {product.sku}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Category:</span> {product.category}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Stock:</span> {product.inventory.quantity} available
              </p>
            </div>

            {user?.role === 'shopper' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <label className="font-medium text-gray-900">Quantity:</label>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.inventory.quantity, quantity + 1))}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                      disabled={quantity >= product.inventory.quantity}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={product.inventory.quantity === 0}
                  className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {product.inventory.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
