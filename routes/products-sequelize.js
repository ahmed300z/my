const express = require('express');
const { models } = require('../models/sequelize');
const { uploadProductImages, handleUploadError, getFileUrl, deleteFile } = require('../middleware/upload');
const { protect } = require('../middleware/auth-sequelize');

const router = express.Router();
const { Product, Store, User } = models;

// @desc    Get all products
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, storeId } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { isActive: true };
    
    if (search) {
      whereClause[models.Sequelize.Op.or] = [
        { name: { [models.Sequelize.Op.like]: `%${search}%` } },
        { description: { [models.Sequelize.Op.like]: `%${search}%` } },
        { brand: { [models.Sequelize.Op.like]: `%${search}%` } }
      ];
    }

    if (category) {
      whereClause.category = category;
    }

    if (storeId) {
      whereClause.storeId = storeId;
    }

    const { count, rows: products } = await Product.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name'],
          include: [
            {
              model: User,
              as: 'owner',
              attributes: ['id', 'name']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      products,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name', 'description', 'logo', 'rating'],
          include: [
            {
              model: User,
              as: 'owner',
              attributes: ['id', 'name']
            }
          ]
        }
      ]
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Create product
// @route   POST /api/products
// @access  Private (Store Owner)
router.post('/', protect, async (req, res) => {
  try {
    console.log('Request user:', req.user);
    console.log('Creating product for user:', req.user?.id);
    
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    // Get user's store
    const store = await Store.findOne({ where: { ownerId: req.user.id } });
    console.log('Store found:', store ? store.id : 'Not found');

    if (!store) {
      return res.status(400).json({ message: 'Store not found' });
    }

    const {
      name,
      description,
      price,
      category,
      brand,
      sku,
      inventory,
      attributes,
      tags
    } = req.body;

    // Check if SKU already exists
    const existingProduct = await Product.findOne({ where: { sku } });
    if (existingProduct) {
      return res.status(400).json({ message: 'SKU already exists' });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      brand,
      sku,
      storeId: store.id,
      inventory: inventory || { quantity: 0, lowStockThreshold: 10 },
      attributes: attributes || {},
      tags: tags || [],
      images: []
    });

    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Store Owner)
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user owns the store
    const store = await Store.findOne({ 
      where: { id: product.storeId, ownerId: req.user.id } 
    });

    if (!store) {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    const updatedProduct = await product.update(req.body);
    res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Store Owner)
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user owns the store
    const store = await Store.findOne({ 
      where: { id: product.storeId, ownerId: req.user.id } 
    });

    if (!store) {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }

    // Delete product images
    if (product.images && product.images.length > 0) {
      product.images.forEach(imageUrl => {
        const imagePath = imageUrl.replace('http://localhost:5000/', '');
        deleteFile(imagePath);
      });
    }

    await product.destroy();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Upload product images
// @route   POST /api/products/:id/images
// @access  Private (Store Owner)
router.post('/:id/images', uploadProductImages, handleUploadError, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user owns the store
    const store = await Store.findOne({ 
      where: { id: product.storeId, ownerId: req.user.id } 
    });

    if (!store) {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    // Upload new images
    const imageUrls = req.files.map(file => getFileUrl(file.filename, 'product'));
    
    // Get current images and add new ones
    const currentImages = product.images || [];
    const updatedImages = [...currentImages, ...imageUrls];

    await product.update({ images: updatedImages });

    res.json({ images: updatedImages });
  } catch (error) {
    console.error('Upload product images error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Delete product image
// @route   DELETE /api/products/:id/images/:imageIndex
// @access  Private (Store Owner)
router.delete('/:id/images/:imageIndex', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user owns the store
    const store = await Store.findOne({ 
      where: { id: product.storeId, ownerId: req.user.id } 
    });

    if (!store) {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    const imageIndex = parseInt(req.params.imageIndex);
    const images = product.images || [];

    if (imageIndex < 0 || imageIndex >= images.length) {
      return res.status(400).json({ message: 'Invalid image index' });
    }

    // Delete the image file
    const imageUrl = images[imageIndex];
    const imagePath = imageUrl.replace('http://localhost:5000/', '');
    deleteFile(imagePath);

    // Remove image from array
    images.splice(imageIndex, 1);
    await product.update({ images });

    res.json({ images });
  } catch (error) {
    console.error('Delete product image error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get store products
// @route   GET /api/products/store/:storeId
// @access  Public
router.get('/store/:storeId', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { storeId: req.params.storeId, isActive: true };
    
    if (search) {
      whereClause[models.Sequelize.Op.or] = [
        { name: { [models.Sequelize.Op.like]: `%${search}%` } },
        { description: { [models.Sequelize.Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: products } = await Product.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      products,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count
    });
  } catch (error) {
    console.error('Get store products error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
