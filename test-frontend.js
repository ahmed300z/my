const axios = require('axios');

async function testFrontend() {
  try {
    console.log('🧪 Testing Frontend Accessibility...\n');
    
    // Test if frontend is running
    const response = await axios.get('http://localhost:3000');
    console.log('✅ Frontend is accessible');
    console.log('   Status:', response.status);
    
    // Test if backend API is working
    const apiResponse = await axios.get('http://localhost:5000/api/products');
    console.log('✅ Backend API is working');
    console.log('   Products count:', apiResponse.data.products?.length || 0);
    
    console.log('\n🌐 Both servers are running!');
    console.log('   Frontend: http://localhost:3000');
    console.log('   Backend: http://localhost:5000/api');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      if (error.config?.url?.includes('3000')) {
        console.log('   Frontend server is not running');
      } else if (error.config?.url?.includes('5000')) {
        console.log('   Backend server is not running');
      }
    }
  }
}

testFrontend();
