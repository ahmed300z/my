const express = require('express');
const { body, validationResult } = require('express-validator');
const Store = require('../models/Store');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all stores (public)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    
    const query = { isActive: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const stores = await Store.find(query)
      .populate('owner', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Store.countDocuments(query);

    res.json({
      stores,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single store
router.get('/:id', async (req, res) => {
  try {
    const store = await Store.findById(req.params.id)
      .populate('owner', 'name')
      .populate({
        path: 'products',
        match: { isActive: true },
        options: { limit: 10 }
      });

    if (!store || !store.isActive) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json(store);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update store (store owner only)
router.put('/:id', [
  auth,
  authorize('store_owner', 'admin'),
  body('name').optional().trim().notEmpty().withMessage('Store name cannot be empty'),
  body('contact.email').optional().isEmail().withMessage('Invalid email address')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const store = await Store.findById(req.params.id);
    
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user owns the store or is admin
    if (req.user.role === 'store_owner' && store.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const allowedUpdates = ['name', 'description', 'contact', 'address', 'settings'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    Object.assign(store, updates);
    await store.save();

    const updatedStore = await Store.findById(store._id)
      .populate('owner', 'name email');

    res.json(updatedStore);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my store (store owner)
router.get('/my-store', [
  auth,
  authorize('store_owner')
], async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id })
      .populate('owner', 'name email');

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json(store);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update store status (admin only)
router.put('/:id/status', [
  auth,
  authorize('admin'),
  body('isActive').isBoolean().withMessage('isActive must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const store = await Store.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true }
    ).populate('owner', 'name email');

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json(store);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get store statistics (store owner)
router.get('/:id/stats', [
  auth,
  authorize('store_owner', 'admin')
], async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check permissions
    if (req.user.role === 'store_owner' && store.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const Product = require('../models/Product');
    const Order = require('../models/Order');

    const productCount = await Product.countDocuments({ store: store._id, isActive: true });
    const totalOrders = await Order.countDocuments({ store: store._id });
    const completedOrders = await Order.countDocuments({ 
      store: store._id, 
      status: 'delivered' 
    });
    
    const revenueResult = await Order.aggregate([
      { $match: { store: store._id, status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      productCount,
      totalOrders,
      completedOrders,
      totalRevenue,
      averageOrderValue: completedOrders > 0 ? totalRevenue / completedOrders : 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
