const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testAPI() {
  console.log('🧪 Testing E-commerce API with MySQL...\n');

  try {
    // Test 1: Register Admin User
    console.log('1. Registering admin user...');
    const adminResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'Admin User',
      email: 'admin@shop.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('✅ Admin registered successfully');
    console.log('   Token:', adminResponse.data.token.substring(0, 20) + '...\n');

    const adminToken = adminResponse.data.token;

    // Test 2: Register Store Owner
    console.log('2. Registering store owner...');
    const ownerResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'Store Owner',
      email: 'owner@shop.com',
      password: 'owner123',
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
    console.log('✅ Store owner registered successfully\n');

    // Test 3: Register Shopper
    console.log('3. Registering shopper...');
    const shopperResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'John Shopper',
      email: 'shopper@shop.com',
      password: 'shopper123',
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
    console.log('✅ Shopper registered successfully\n');

    const shopperToken = shopperResponse.data.token;

    // Test 4: Login as Store Owner
    console.log('4. Logging in as store owner...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'owner@shop.com',
      password: 'owner123'
    });
    console.log('✅ Store owner login successful\n');

    const ownerToken = loginResponse.data.token;

    // Test 5: Get Store Info
    console.log('5. Getting store info...');
    const storeResponse = await axios.get(`${API_URL}/stores/my-store`, {
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    console.log('✅ Store info retrieved successfully');
    console.log('   Store Name:', storeResponse.data.name);
    console.log('   Store ID:', storeResponse.data.id, '\n');

    // Test 6: Create Product
    console.log('6. Creating a product...');
    const productResponse = await axios.post(`${API_URL}/products`, {
      name: 'Wireless Headphones',
      description: 'Premium noise-cancelling wireless headphones',
      price: 199.99,
      category: 'Electronics',
      brand: 'AudioTech',
      sku: 'WH-001',
      inventory: {
        quantity: 50,
        lowStockThreshold: 10
      },
      attributes: {
        color: 'Black',
        weight: '250g'
      }
    }, {
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    console.log('✅ Product created successfully');
    console.log('   Product Name:', productResponse.data.name);
    console.log('   Product ID:', productResponse.data.id, '\n');

    // Test 7: Get All Products
    console.log('7. Getting all products...');
    const productsResponse = await axios.get(`${API_URL}/products`);
    console.log('✅ Products retrieved successfully');
    console.log('   Total Products:', productsResponse.data.products.length, '\n');

    // Test 8: Get All Stores
    console.log('8. Getting all stores...');
    const storesResponse = await axios.get(`${API_URL}/stores`);
    console.log('✅ Stores retrieved successfully');
    console.log('   Total Stores:', storesResponse.data.stores.length, '\n');

    console.log('🎉 All API tests passed! MySQL integration is working perfectly.');
    console.log('\n📋 Demo Accounts Created:');
    console.log('   Admin: admin@shop.com / admin123');
    console.log('   Store Owner: owner@shop.com / owner123');
    console.log('   Shopper: shopper@shop.com / shopper123');
    console.log('\n🌐 Access the application at: http://localhost:3000');

  } catch (error) {
    console.error('❌ API Test Failed:', error.response?.data || error.message);
  }
}

testAPI();
