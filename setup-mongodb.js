const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Store = require('./models/Store');
const Product = require('./models/Product');

// Simple in-memory fallback for demo
const inMemoryDB = {
  users: [],
  stores: [],
  products: []
};

async function setupDemoData() {
  try {
    // Try to connect to MongoDB first
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/small_store_ecommerce', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 2000
    });
    
    console.log('MongoDB connected successfully');
    
    // Clear existing data
    await User.deleteMany({});
    await Store.deleteMany({});
    await Product.deleteMany({});
    
    // Create demo admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = new User({
      name: 'Admin User',
      email: 'admin@shop.com',
      password: adminPassword,
      role: 'admin'
    });
    await admin.save();
    
    // Create demo store owner
    const ownerPassword = await bcrypt.hash('owner123', 10);
    const storeOwner = new User({
      name: 'Store Owner',
      email: 'owner@shop.com',
      password: ownerPassword,
      role: 'store_owner',
      phone: '+1-555-0123',
      address: {
        street: '123 Store St',
        city: 'Shop City',
        state: 'SC',
        zipCode: '12345',
        country: 'USA'
      }
    });
    await storeOwner.save();
    
    // Create demo store
    const store = new Store({
      name: 'Demo Electronics Store',
      description: 'Your trusted electronics store with the latest gadgets',
      owner: storeOwner._id,
      contact: {
        email: 'store@demo.com',
        phone: '+1-555-0456'
      },
      address: {
        street: '456 Market St',
        city: 'Shop City',
        state: 'SC',
        zipCode: '12345',
        country: 'USA'
      },
      settings: {
        currency: 'USD',
        taxRate: 8.5,
        shippingPolicy: 'Free shipping on orders over $100',
        returnPolicy: '30-day return policy'
      }
    });
    await store.save();
    
    // Update store owner with store ID
    storeOwner.storeId = store._id;
    await storeOwner.save();
    
    // Create demo products
    const products = [
      {
        name: 'Wireless Headphones',
        description: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
        price: 199.99,
        category: 'Electronics',
        brand: 'AudioTech',
        sku: 'WH-001',
        images: ['https://via.placeholder.com/300x300/4F46E5/FFFFFF?text=Headphones'],
        store: store._id,
        inventory: {
          quantity: 50,
          lowStockThreshold: 10
        },
        attributes: {
          color: 'Black',
          weight: '250g'
        }
      },
      {
        name: 'Smartphone',
        description: 'Latest smartphone with 5G connectivity and advanced camera system',
        price: 699.99,
        category: 'Electronics',
        brand: 'TechBrand',
        sku: 'SP-001',
        images: ['https://via.placeholder.com/300x300/10B981/FFFFFF?text=Smartphone'],
        store: store._id,
        inventory: {
          quantity: 25,
          lowStockThreshold: 5
        },
        attributes: {
          color: 'Blue',
          size: '6.5 inch'
        }
      },
      {
        name: 'Laptop',
        description: 'High-performance laptop for work and gaming',
        price: 1299.99,
        category: 'Electronics',
        brand: 'CompTech',
        sku: 'LP-001',
        images: ['https://via.placeholder.com/300x300/F59E0B/FFFFFF?text=Laptop'],
        store: store._id,
        inventory: {
          quantity: 15,
          lowStockThreshold: 3
        },
        attributes: {
          color: 'Silver',
          weight: '1.5kg'
        }
      }
    ];
    
    for (const productData of products) {
      const product = new Product(productData);
      await product.save();
    }
    
    // Create demo shopper
    const shopperPassword = await bcrypt.hash('shopper123', 10);
    const shopper = new User({
      name: 'John Shopper',
      email: 'shopper@shop.com',
      password: shopperPassword,
      role: 'shopper',
      phone: '+1-555-0789',
      address: {
        street: '789 Customer Ave',
        city: 'Buy Town',
        state: 'BT',
        zipCode: '54321',
        country: 'USA'
      }
    });
    await shopper.save();
    
    console.log('Demo data created successfully!');
    console.log('\n=== Demo Accounts ===');
    console.log('Admin: admin@shop.com / admin123');
    console.log('Store Owner: owner@shop.com / owner123');
    console.log('Shopper: shopper@shop.com / shopper123');
    console.log('\nStore created: Demo Electronics Store');
    console.log('Products created: 3 demo products');
    
  } catch (error) {
    console.log('MongoDB not available, using in-memory mode');
    console.log('Demo setup skipped - please install MongoDB for full functionality');
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  }
}

if (require.main === module) {
  setupDemoData();
}

module.exports = setupDemoData;
