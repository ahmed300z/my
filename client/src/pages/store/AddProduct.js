import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Upload, X, Save, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AddProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = !!id;
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm();

  const watchedImages = watch('images') || [];

  // Fetch product for editing
  const { data: product, isLoading: productLoading } = useQuery(
    ['product', id],
    () => axios.get(`/api/products/${id}`).then(res => res.data),
    {
      enabled: isEditing,
      onSuccess: (data) => {
        reset({
          name: data.name,
          description: data.description,
          price: data.price,
          category: data.category,
          brand: data.brand || '',
          sku: data.sku,
          inventory: {
            quantity: data.inventory.quantity,
            lowStockThreshold: data.inventory.lowStockThreshold
          },
          attributes: {
            color: data.attributes?.color || '',
            size: data.attributes?.size || '',
            weight: data.attributes?.weight || '',
            dimensions: {
              length: data.attributes?.dimensions?.length || '',
              width: data.attributes?.dimensions?.width || '',
              height: data.attributes?.dimensions?.height || ''
            }
          }
        });
        setImagePreviews(data.images || []);
        setValue('images', data.images || []);
      }
    }
  );

  const createProductMutation = useMutation(
    (productData) => axios.post('/api/products', productData),
    {
      onSuccess: () => {
        toast.success('Product created successfully!');
        queryClient.invalidateQueries('storeProducts');
        navigate('/store/products');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create product');
      },
    }
  );

  const updateProductMutation = useMutation(
    ({ id, productData }) => axios.put(`/api/products/${id}`, productData),
    {
      onSuccess: () => {
        toast.success('Product updated successfully!');
        queryClient.invalidateQueries('storeProducts');
        navigate('/store/products');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update product');
      },
    }
  );

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingImages(true);
    const newImageUrls = [];

    try {
      for (const file of files) {
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('images', file);

        // Upload to backend (create product first, then upload images)
        if (isEditing && id) {
          const response = await axios.post(`/api/products/${id}/images`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });

          if (response.data.images && response.data.images.length > 0) {
            newImageUrls.push(...response.data.images);
          }
        } else {
          // For new products, create object URLs and upload after product creation
          const url = URL.createObjectURL(file);
          newImageUrls.push(url);
        }
      }

      const updatedImages = [...watchedImages, ...newImageUrls];
      setImagePreviews(updatedImages);
      setValue('images', updatedImages);
      toast.success('Images uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload images');
      // Fallback to object URLs if upload fails
      const fallbackUrls = files.map(file => URL.createObjectURL(file));
      const updatedImages = [...watchedImages, ...fallbackUrls];
      setImagePreviews(updatedImages);
      setValue('images', updatedImages);
    } finally {
      setUploadingImages(false);
    }
  };

  const removeImage = (index) => {
    const updatedImages = watchedImages.filter((_, i) => i !== index);
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(updatedPreviews);
    setValue('images', updatedImages);
  };

  const onSubmit = (data) => {
    const productData = {
      ...data,
      inventory: {
        quantity: parseInt(data.inventory.quantity),
        lowStockThreshold: parseInt(data.inventory.lowStockThreshold)
      },
      price: parseFloat(data.price),
      images: data.images || []
    };

    if (isEditing) {
      updateProductMutation.mutate({ id, productData });
    } else {
      createProductMutation.mutate(productData);
    }
  };

  if (productLoading && isEditing) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate('/store/products')}
          className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditing ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
              <input
                {...register('name', { required: 'Product name is required' })}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter product name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
              <input
                {...register('sku', { required: 'SKU is required' })}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="PROD-001"
              />
              {errors.sku && (
                <p className="mt-1 text-sm text-red-600">{errors.sku.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <input
                {...register('category', { required: 'Category is required' })}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Electronics"
              />
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
              <input
                {...register('brand')}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Brand name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
              <input
                {...register('price', { 
                  required: 'Price is required',
                  min: { value: 0, message: 'Price must be positive' }
                })}
                type="number"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="29.99"
              />
              {errors.price && (
                <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity *</label>
              <input
                {...register('inventory.quantity', { 
                  required: 'Quantity is required',
                  min: { value: 0, message: 'Quantity must be positive' }
                })}
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="100"
              />
              {errors.inventory?.quantity && (
                <p className="mt-1 text-sm text-red-600">{errors.inventory.quantity.message}</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              {...register('description', { required: 'Description is required' })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Describe your product..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>
        </div>

        {/* Product Images */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Images</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload Images</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
              >
                <Upload className="w-4 h-4 mr-2" />
                {uploadingImages ? 'Uploading...' : 'Choose Images'}
              </label>
              <p className="text-sm text-gray-500 mt-2">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>

          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {imagePreviews.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image}
                    alt={`Product ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Attributes */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Attributes</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
              <input
                {...register('attributes.color')}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Red, Blue, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Size</label>
              <input
                {...register('attributes.size')}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="S, M, L, XL"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
              <input
                {...register('attributes.weight')}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="1kg, 500g"
              />
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-md font-medium text-gray-900 mb-3">Dimensions (cm)</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Length</label>
                <input
                  {...register('attributes.dimensions.length')}
                  type="number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Width</label>
                <input
                  {...register('attributes.dimensions.width')}
                  type="number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="15"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Height</label>
                <input
                  {...register('attributes.dimensions.height')}
                  type="number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="10"
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Low Stock Threshold</label>
            <input
              {...register('inventory.lowStockThreshold')}
              type="number"
              defaultValue="10"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="10"
            />
            <p className="text-sm text-gray-500 mt-1">Alert when stock falls below this number</p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/store/products')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createProductMutation.isLoading || updateProductMutation.isLoading}
            className="flex items-center px-6 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 mr-2" />
            {createProductMutation.isLoading || updateProductMutation.isLoading
              ? 'Saving...'
              : isEditing
              ? 'Update Product'
              : 'Create Product'
            }
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
