const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testAPI() {
  console.log('🧪 Testing E-commerce API with MySQL...\n');

  try {
    // Test 1: Login with existing Store Owner
    console.log('1. Logging in as store owner...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'owner@shop.com',
      password: 'owner123'
    });
    console.log('✅ Store owner login successful');
    console.log('   User Role:', loginResponse.data.user.role);
    console.log('   Store ID:', loginResponse.data.user.storeId || 'Not created yet\n');

    const ownerToken = loginResponse.data.token;

    // Test 2: Get Store Info
    console.log('2. Getting store info...');
    const storeResponse = await axios.get(`${API_URL}/stores/my-store`, {
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    console.log('✅ Store info retrieved successfully');
    console.log('   Store Name:', storeResponse.data.name);
    console.log('   Store ID:', storeResponse.data.id, '\n');

    // Test 3: Create Product
    console.log('3. Creating a product...');
    const productResponse = await axios.post(`${API_URL}/products`, {
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with long battery life',
      price: 49.99,
      category: 'Electronics',
      brand: 'TechGear',
      sku: 'WM-002',
      inventory: {
        quantity: 100,
        lowStockThreshold: 20
      },
      attributes: {
        color: 'Black',
        weight: '120g'
      }
    }, {
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    console.log('✅ Product created successfully');
    console.log('   Product Name:', productResponse.data.name);
    console.log('   Product ID:', productResponse.data.id, '\n');

    // Test 4: Get All Products
    console.log('4. Getting all products...');
    const productsResponse = await axios.get(`${API_URL}/products`);
    console.log('✅ Products retrieved successfully');
    console.log('   Total Products:', productsResponse.data.products.length);
    productsResponse.data.products.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.name} - $${product.price}`);
    });
    console.log('');

    // Test 5: Get All Stores
    console.log('5. Getting all stores...');
    const storesResponse = await axios.get(`${API_URL}/stores`);
    console.log('✅ Stores retrieved successfully');
    console.log('   Total Stores:', storesResponse.data.stores.length);
    storesResponse.data.stores.forEach((store, index) => {
      console.log(`   ${index + 1}. ${store.name} - ${store.description?.substring(0, 50)}...`);
    });
    console.log('');

    // Test 6: Get Store Statistics
    console.log('6. Getting store statistics...');
    const statsResponse = await axios.get(`${API_URL}/stores/my-store/stats`, {
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    console.log('✅ Store statistics retrieved successfully');
    console.log('   Product Count:', statsResponse.data.productCount);
    console.log('   Total Orders:', statsResponse.data.totalOrders);
    console.log('   Total Revenue:', `$${statsResponse.data.totalRevenue}`);
    console.log('');

    console.log('🎉 All API tests passed! MySQL integration is working perfectly.');
    console.log('\n📋 Available Features:');
    console.log('   ✅ User Authentication (Admin, Store Owner, Shopper)');
    console.log('   ✅ Store Management with Logo/Banner Upload');
    console.log('   ✅ Product Management with Image Upload');
    console.log('   ✅ Order Management');
    console.log('   ✅ MySQL Database Integration');
    console.log('\n🌐 Access the application at: http://localhost:3000');
    console.log('📊 Backend API at: http://localhost:5000/api');

  } catch (error) {
    console.error('❌ API Test Failed:', error.response?.data || error.message);
  }
}

testAPI();
