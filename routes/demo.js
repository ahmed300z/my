const express = require('express');
const router = express.Router();

// Demo data for when MongoDB is not available
const demoUsers = [
  {
    _id: 'admin-demo',
    name: 'Admin User',
    email: 'admin@shop.com',
    role: 'admin',
    isActive: true
  },
  {
    _id: 'owner-demo',
    name: 'Store Owner',
    email: 'owner@shop.com',
    role: 'store_owner',
    isActive: true,
    storeId: 'store-demo'
  },
  {
    _id: 'shopper-demo',
    name: 'John Shopper',
    email: 'shopper@shop.com',
    role: 'shopper',
    isActive: true
  }
];

const demoStores = [
  {
    _id: 'store-demo',
    name: 'Demo Electronics Store',
    description: 'Your trusted electronics store with the latest gadgets',
    owner: {
      _id: 'owner-demo',
      name: 'Store Owner',
      email: 'owner@shop.com'
    },
    contact: {
      email: 'store@demo.com',
      phone: '+1-555-0456'
    },
    address: {
      city: 'Shop City',
      state: 'SC'
    },
    isActive: true
  }
];

const demoProducts = [
  {
    _id: 'product-1',
    name: 'Wireless Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
    price: 199.99,
    category: 'Electronics',
    brand: 'AudioTech',
    sku: 'WH-001',
    images: ['https://via.placeholder.com/300x300/4F46E5/FFFFFF?text=Headphones'],
    store: {
      _id: 'store-demo',
      name: 'Demo Electronics Store'
    },
    inventory: {
      quantity: 50,
      lowStockThreshold: 10
    },
    attributes: {
      color: 'Black',
      weight: '250g'
    },
    ratings: {
      average: 4.5,
      count: 23
    },
    isActive: true
  },
  {
    _id: 'product-2',
    name: 'Smartphone',
    description: 'Latest smartphone with 5G connectivity and advanced camera system',
    price: 699.99,
    category: 'Electronics',
    brand: 'TechBrand',
    sku: 'SP-001',
    images: ['https://via.placeholder.com/300x300/10B981/FFFFFF?text=Smartphone'],
    store: {
      _id: 'store-demo',
      name: 'Demo Electronics Store'
    },
    inventory: {
      quantity: 25,
      lowStockThreshold: 5
    },
    attributes: {
      color: 'Blue',
      size: '6.5 inch'
    },
    ratings: {
      average: 4.7,
      count: 45
    },
    isActive: true
  },
  {
    _id: 'product-3',
    name: 'Laptop',
    description: 'High-performance laptop for work and gaming',
    price: 1299.99,
    category: 'Electronics',
    brand: 'CompTech',
    sku: 'LP-001',
    images: ['https://via.placeholder.com/300x300/F59E0B/FFFFFF?text=Laptop'],
    store: {
      _id: 'store-demo',
      name: 'Demo Electronics Store'
    },
    inventory: {
      quantity: 15,
      lowStockThreshold: 3
    },
    attributes: {
      color: 'Silver',
      weight: '1.5kg'
    },
    ratings: {
      average: 4.3,
      count: 18
    },
    isActive: true
  }
];

// Demo authentication (accepts any password for demo users)
router.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = demoUsers.find(u => u.email === email);
  if (user) {
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId
      }
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

router.get('/auth/me', (req, res) => {
  const jwt = require('jsonwebtoken');
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'Access denied' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = demoUsers.find(u => u._id === decoded.id);
    
    if (user) {
      res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId
      });
    } else {
      res.status(401).json({ message: 'Invalid token' });
    }
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

router.get('/products', (req, res) => {
  const { page = 1, limit = 10, search, category } = req.query;
  
  let filteredProducts = demoProducts;
  
  if (search) {
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (category) {
    filteredProducts = filteredProducts.filter(p => p.category === category);
  }
  
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
  
  res.json({
    products: paginatedProducts,
    totalPages: Math.ceil(filteredProducts.length / limit),
    currentPage: parseInt(page),
    total: filteredProducts.length
  });
});

router.get('/products/:id', (req, res) => {
  const product = demoProducts.find(p => p._id === req.params.id);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

router.get('/stores', (req, res) => {
  const { page = 1, limit = 10, search } = req.query;
  
  let filteredStores = demoStores;
  
  if (search) {
    filteredStores = filteredStores.filter(s => 
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedStores = filteredStores.slice(startIndex, endIndex);
  
  res.json({
    stores: paginatedStores,
    totalPages: Math.ceil(filteredStores.length / limit),
    currentPage: parseInt(page),
    total: filteredStores.length
  });
});

router.get('/stores/:id', (req, res) => {
  const store = demoStores.find(s => s._id === req.params.id);
  if (store) {
    const storeProducts = demoProducts.filter(p => p.store._id === req.params.id);
    res.json({
      ...store,
      products: storeProducts
    });
  } else {
    res.status(404).json({ message: 'Store not found' });
  }
});

module.exports = router;
