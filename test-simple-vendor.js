const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testSimpleVendor() {
  console.log('🧪 Testing Simple Vendor Application...\n');

  try {
    // Register new vendor
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'Test Vendor',
      email: `test${Date.now()}@shop.com`,
      password: 'vendor123',
      role: 'store_owner'
    });
    console.log('✅ Vendor registered');
    const token = registerResponse.data.token;

    // Create complete application in one go
    const appResponse = await axios.post(`${API_URL}/vendor-application`, {
      businessName: 'Test Business',
      businessAddress: {
        street: '123 Test St',
        city: 'Test City',
        state: 'TC',
        zipCode: '12345',
        country: 'USA'
      },
      businessPhone: '+1-555-TEST',
      businessEmail: `test${Date.now()}@shop.com`,
      businessCategory: 'Test Category',
      yearsInOperation: 5,
      contactPerson: {
        name: 'Test Owner',
        email: `test${Date.now()}@shop.com`,
        phone: '+1-555-TEST'
      },
      businessLicense: 'test_license.pdf',
      taxId: 'TEST123',
      insuranceDocument: 'test_insurance.pdf',
      productServiceCatalog: 'Test products',
      customerReferences: 'Test reference',
      qualityPolicyAgreed: true,
      returnPolicy: 'Test return policy',
      privacyPolicyAgreed: true,
      currentStep: 4,
      completedSteps: JSON.stringify([1, 2, 3, 4])
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Application created');
    console.log(`   Completed Steps: ${JSON.stringify(appResponse.data.application.completedSteps)}`);

    // Submit application
    const submitResponse = await axios.post(`${API_URL}/vendor-application/submit`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Application submitted successfully!');
    console.log(`   Status: ${submitResponse.data.application.status}`);

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testSimpleVendor();
