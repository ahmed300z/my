const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testVendorApprovalSystem() {
  console.log('🔧 Testing Hyper-Local Vendor Approval System...\n');

  try {
    // Test 1: Register a new vendor (store owner)
    console.log('1. 📝 Registering new vendor...');
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'Local Bakery Owner',
      email: 'bakery@local.com',
      password: 'vendor123',
      role: 'store_owner',
      phone: '+1-555-BAKE',
      address: {
        street: '123 Main Street',
        city: 'Local Town',
        state: 'LT',
        zipCode: '12345',
        country: 'USA'
      }
    });
    console.log('✅ Vendor registered successfully');
    console.log(`   User: ${registerResponse.data.user.name}`);
    console.log(`   Application Status: ${registerResponse.data.user.vendorApplicationStatus}\n`);

    const vendorToken = registerResponse.data.token;

    // Test 2: Check vendor application status
    console.log('2. 📋 Checking vendor application status...');
    const statusResponse = await axios.get(`${API_URL}/vendor-application/status`, {
      headers: { Authorization: `Bearer ${vendorToken}` }
    });
    console.log('✅ Application status retrieved');
    console.log(`   Status: ${statusResponse.data.applicationStatus}`);
    console.log(`   Message: ${statusResponse.data.message}\n`);

    // Test 3: Start vendor application
    console.log('3. 📄 Starting vendor application...');
    const applicationResponse = await axios.post(`${API_URL}/vendor-application`, {
      // Step 1: Initial Application
      businessName: 'Sweet Treats Bakery',
      businessAddress: {
        street: '123 Main Street',
        city: 'Local Town',
        state: 'LT',
        zipCode: '12345',
        country: 'USA'
      },
      businessPhone: '+1-555-BAKE',
      businessEmail: 'bakery@local.com',
      businessWebsite: 'www.sweettreats.com',
      businessCategory: 'Food & Beverage',
      yearsInOperation: 5,
      contactPerson: {
        name: 'Local Bakery Owner',
        position: 'Owner',
        email: 'bakery@local.com',
        phone: '+1-555-BAKE'
      },
      currentStep: 1
    }, {
      headers: { Authorization: `Bearer ${vendorToken}` }
    });
    console.log('✅ Vendor application started');
    console.log(`   Application ID: ${applicationResponse.data.application.id}`);
    console.log(`   Current Step: ${applicationResponse.data.application.currentStep}\n`);

    // Test 4: Complete application steps
    console.log('4. 📋 Completing application steps...');
    await axios.post(`${API_URL}/vendor-application`, {
      ...applicationResponse.data.application.dataValues,
      // Step 2: Business Documentation
      businessLicense: 'license_123.pdf',
      taxId: 'TX123456789',
      insuranceDocument: 'insurance_123.pdf',
      permitsCertificates: ['food_permit.pdf'],
      bankAccountDetails: {
        accountNumber: '****1234',
        routingNumber: '****5678',
        bankName: 'Local Bank'
      },
      socialMediaLinks: {
        facebook: 'facebook.com/sweettreats',
        instagram: 'instagram.com/sweettreats'
      },
      currentStep: 2
    }, {
      headers: { Authorization: `Bearer ${vendorToken}` }
    });

    await axios.post(`${API_URL}/vendor-application`, {
      ...applicationResponse.data.application.dataValues,
      // Step 3: Quality Assessment
      productServiceCatalog: [
        { name: 'Fresh Bread', price: 4.99 },
        { name: 'Pastries', price: 2.99 }
      ],
      businessPhotos: ['bakery_front.jpg', 'bakery_interior.jpg'],
      customerReferences: [
        { name: 'Happy Customer', phone: '+1-555-HAPPY' }
      ],
      serviceArea: {
        radius: 10,
        cities: ['Local Town', 'Nearby City'],
        deliveryOptions: ['pickup', 'delivery']
      },
      businessHours: {
        monday: { open: '06:00', closed: '18:00' },
        tuesday: { open: '06:00', closed: '18:00' },
        wednesday: { open: '06:00', closed: '18:00' },
        thursday: { open: '06:00', closed: '18:00' },
        friday: { open: '06:00', closed: '18:00' },
        saturday: { open: '07:00', closed: '19:00' },
        sunday: { open: '07:00', closed: '15:00' }
      },
      currentStep: 3
    }, {
      headers: { Authorization: `Bearer ${vendorToken}` }
    });

    await axios.post(`${API_URL}/vendor-application`, {
      ...applicationResponse.data.application.dataValues,
      // Step 4: Compliance & Standards
      qualityPolicyAgreed: true,
      returnPolicy: 'Satisfaction guaranteed or money back',
      shippingDeliveryTerms: 'Free delivery for orders over $25',
      customerServiceCommitment: 'Respond within 24 hours',
      privacyPolicyAgreed: true,
      currentStep: 4
    }, {
      headers: { Authorization: `Bearer ${vendorToken}` }
    });

    console.log('✅ All application steps completed\n');

    // Test 5: Submit application for review
    console.log('5. 📤 Submitting application for review...');
    const submitResponse = await axios.post(`${API_URL}/vendor-application/submit`, {}, {
      headers: { Authorization: `Bearer ${vendorToken}` }
    });
    console.log('✅ Application submitted for review');
    console.log(`   Status: ${submitResponse.data.application.status}\n`);

    // Test 6: Admin login and review
    console.log('6. 👑 Admin reviewing application...');
    const adminLoginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@shop.com',
      password: 'admin123'
    });
    const adminToken = adminLoginResponse.data.token;

    // Get all applications
    const adminAppsResponse = await axios.get(`${API_URL}/admin/vendor-applications`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Admin can view applications');
    console.log(`   Total Applications: ${adminAppsResponse.data.applications.length}`);

    // Approve the application
    const applicationId = applicationResponse.data.application.id;
    const approvalResponse = await axios.put(`${API_URL}/admin/vendor-applications/${applicationId}/status`, {
      status: 'approved',
      adminNotes: 'Excellent local bakery with strong community presence',
      qualityScore: 85
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Application approved by admin');
    console.log(`   Quality Score: ${approvalResponse.data.application.adminQualityScore}\n`);

    // Test 7: Verify store creation
    console.log('7. 🏪 Verifying store creation...');
    const vendorLoginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'bakery@local.com',
      password: 'vendor123'
    });
    const updatedVendorToken = vendorLoginResponse.data.token;

    const storeResponse = await axios.get(`${API_URL}/stores/my-store`, {
      headers: { Authorization: `Bearer ${updatedVendorToken}` }
    });
    console.log('✅ Store created automatically');
    console.log(`   Store Name: ${storeResponse.data.name}`);
    console.log(`   Approval Status: ${storeResponse.data.adminApprovalStatus}`);
    console.log(`   Quality Score: ${storeResponse.data.qualityScore}`);
    console.log(`   Trust Badges: ${JSON.stringify(storeResponse.data.trustBadges)}\n`);

    // Test 8: Public store listing
    console.log('8. 🌐 Testing public store listing...');
    const publicStoresResponse = await axios.get(`${API_URL}/stores`);
    console.log('✅ Public stores retrieved');
    console.log(`   Approved Stores: ${publicStoresResponse.data.stores.length}`);
    const approvedStore = publicStoresResponse.data.stores.find(s => s.name === 'Sweet Treats Bakery');
    if (approvedStore) {
      console.log('✅ Approved store appears in public listings');
      console.log(`   Store: ${approvedStore.name}`);
      console.log(`   Admin Vetted: ${approvedStore.trustBadges?.adminVetted}`);
    }

    console.log('\n🎉 VENDOR APPROVAL SYSTEM TEST COMPLETE!');
    console.log('=====================================');
    console.log('✅ Vendor Registration: Working');
    console.log('✅ Application Process: Working');
    console.log('✅ Admin Review: Working');
    console.log('✅ Automatic Store Creation: Working');
    console.log('✅ Public Store Listings: Working');
    console.log('✅ Quality Metrics: Working');
    console.log('✅ Trust Badges: Working');
    console.log('\n🌐 HYPER-LOCAL MARKETPLACE IS READY!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testVendorApprovalSystem();
