const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const { models } = require('../models/sequelize');
const { uploadLogo, uploadBanner, handleUploadError, getFileUrl, deleteFile } = require('../middleware/upload');
const { protect } = require('../middleware/auth-sequelize');

const router = express.Router();
const { Store, User, Product, Order } = models;

// @desc    Get all stores
// @route   GET /api/stores
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, featured } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { 
      adminApprovalStatus: 'approved', // Only show approved stores
      isActive: true 
    };

    if (featured === 'true') {
      whereClause.featured = true;
    }

    if (search) {
      whereClause[models.Sequelize.Op.or] = [
        { name: { [models.Sequelize.Op.like]: `%${search}%` } },
        { description: { [models.Sequelize.Op.like]: `%${search}%` } },
        { '$owner.name$': { [models.Sequelize.Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: stores } = await Store.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['featured', 'DESC'], ['rating', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      stores,
      pagination: {
        total: count,
        pages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get current user's store
// @route   GET /api/stores/my-store
// @access  Private (Store Owner)
router.get('/my-store', protect, async (req, res) => {
  try {
    console.log('Looking for store with ownerId:', req.user.id);
    const store = await Store.findOne({
      where: { ownerId: req.user.id },
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    console.log('Store found:', store ? store.name : 'Not found');

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json(store);
  } catch (error) {
    console.error('Get my store error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get store by ID
// @route   GET /api/stores/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const store = await Store.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Get store products
    const products = await Product.findAll({
      where: { storeId: store.id, isActive: true },
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    res.json({
      ...store.toJSON(),
      products
    });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Update store
// @route   PUT /api/stores/my-store
// @access  Private (Store Owner)
router.put('/my-store', protect, async (req, res) => {
  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const updatedStore = await store.update(req.body);
    res.json(updatedStore);
  } catch (error) {
    console.error('Update store error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Upload store logo
// @route   POST /api/stores/my-store/logo
// @access  Private (Store Owner)
router.post('/my-store/logo', protect, uploadLogo, handleUploadError, async (req, res) => {
  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Delete old logo if exists
    if (store.logo) {
      const oldLogoPath = store.logo.replace('http://localhost:5000/', '');
      deleteFile(oldLogoPath);
    }

    // Update with new logo
    const logoUrl = getFileUrl(req.file.filename, 'logo');
    await store.update({ logo: logoUrl });

    res.json({ logo: logoUrl });
  } catch (error) {
    console.error('Upload logo error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Upload store banner
// @route   POST /api/stores/my-store/banner
// @access  Private (Store Owner)
router.post('/my-store/banner', protect, uploadBanner, handleUploadError, async (req, res) => {
  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Delete old banner if exists
    if (store.banner) {
      const oldBannerPath = store.banner.replace('http://localhost:5000/', '');
      deleteFile(oldBannerPath);
    }

    // Update with new banner
    const bannerUrl = getFileUrl(req.file.filename, 'banner');
    await store.update({ banner: bannerUrl });

    res.json({ banner: bannerUrl });
  } catch (error) {
    console.error('Upload banner error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get store statistics
// @route   GET /api/stores/my-store/stats
// @access  Private (Store Owner)
router.get('/my-store/stats', protect, async (req, res) => {
  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const [productCount, totalOrders, completedOrders, orderData] = await Promise.all([
      Product.count({ where: { storeId: store.id } }),
      Order.count({ where: { storeId: store.id } }),
      Order.count({ where: { storeId: store.id, status: 'delivered' } }),
      Order.findAll({ 
        where: { storeId: store.id, status: 'delivered' },
        attributes: [
          [Sequelize.fn('SUM', Sequelize.col('total')), 'totalRevenue'],
          [Sequelize.fn('AVG', Sequelize.col('total')), 'averageOrderValue']
        ]
      })
    ]);

    const totalRevenue = orderData[0]?.dataValues.totalRevenue || 0;
    const averageOrderValue = orderData[0]?.dataValues.averageOrderValue || 0;

    res.json({
      productCount,
      totalOrders,
      completedOrders,
      totalRevenue: parseFloat(totalRevenue) || 0,
      averageOrderValue: parseFloat(averageOrderValue) || 0
    });
  } catch (error) {
    console.error('Get store stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get store orders
// @route   GET /api/orders/store-orders
// @access  Private (Store Owner)
router.get('/store-orders', async (req, res) => {
  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { storeId: store.id };
    if (status) {
      whereClause.status = status;
    }

    const { count, rows: orders } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'name', 'email']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      orders,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count
    });
  } catch (error) {
    console.error('Get store orders error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
