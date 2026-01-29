require('dotenv').config();
const { models } = require('./models/sequelize');
const { Store, User } = models;

async function createStoreManually() {
  try {
    console.log('🔧 Creating store manually for existing store owner...\n');

    // Find the store owner
    const storeOwner = await User.findOne({ where: { email: 'testowner@shop.com' } });
    
    if (!storeOwner) {
      console.log('❌ Store owner not found');
      return;
    }

    console.log('✅ Found store owner:', storeOwner.name);

    // Check if store already exists
    const existingStore = await Store.findOne({ where: { ownerId: storeOwner.id } });
    
    if (existingStore) {
      console.log('✅ Store already exists:', existingStore.name);
      return;
    }

    // Create store
    const store = await Store.create({
      name: `${storeOwner.name}'s Store`,
      description: 'Welcome to my amazing store!',
      ownerId: storeOwner.id,
      contact: {
        email: storeOwner.email,
        phone: storeOwner.phone || '+1-555-8888'
      },
      address: storeOwner.address || {
        street: '888 Test Store Ave',
        city: 'Test City',
        state: 'TC',
        zipCode: '88888',
        country: 'USA'
      }
    });

    console.log('✅ Store created successfully!');
    console.log('   Store ID:', store.id);
    console.log('   Store Name:', store.name);
    console.log('   Owner ID:', store.ownerId);
    console.log('\n🎉 Store is now ready for use!');

  } catch (error) {
    console.error('❌ Error creating store:', error);
  }
}

createStoreManually();
