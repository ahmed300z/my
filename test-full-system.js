const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testFullSystem() {
  console.log('🔍 Testing Complete E-commerce System...\n');

  try {
    // Test 1: Backend API Health
    console.log('1. Testing Backend API...');
    const productsResponse = await axios.get(`${API_URL}/products`);
    console.log('✅ Backend API is working');
    console.log(`   Found ${productsResponse.data.products.length} products\n`);

    // Test 2: Authentication
    console.log('2. Testing Authentication...');
    try {
      const loginResponse = await axios.post(`${API_URL}/auth/login`, {
        email: 'testowner@shop.com',
        password: 'owner123'
      });
      console.log('✅ Authentication working');
      console.log(`   User: ${loginResponse.data.user.name} (${loginResponse.data.user.role})\n`);
      const token = loginResponse.data.token;

      // Test 3: Store Operations
      console.log('3. Testing Store Operations...');
      const storeResponse = await axios.get(`${API_URL}/stores/my-store`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Store operations working');
      console.log(`   Store: ${storeResponse.data.name}\n`);

      // Test 4: Product Creation
      console.log('4. Testing Product Creation...');
      const newProduct = await axios.post(`${API_URL}/products`, {
        name: 'Test Product ' + Date.now(),
        description: 'Test product for system verification',
        price: 99.99,
        category: 'Test',
        brand: 'TestBrand',
        sku: 'TEST-' + Date.now(),
        inventory: { quantity: 10, lowStockThreshold: 2 }
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Product creation working');
      console.log(`   Created: ${newProduct.data.name}\n`);

      console.log('🎉 All tests passed! System is working correctly.');
      console.log('\n📋 Working Features:');
      console.log('   ✅ Backend API');
      console.log('   ✅ MySQL Database');
      console.log('   ✅ Authentication');
      console.log('   ✅ Store Management');
      console.log('   ✅ Product Management');
      console.log('\n🌐 Access the application at: http://localhost:3000');

    } catch (authError) {
      console.log('❌ Authentication test failed');
      console.log('   You may need to register a user first');
      console.log('   Try registering at: http://localhost:3000/register');
    }

  } catch (error) {
    console.error('❌ System test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Make sure both servers are running');
    console.log('   2. Check MySQL connection');
    console.log('   3. Verify environment variables');
  }
}

testFullSystem();
