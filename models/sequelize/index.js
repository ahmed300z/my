const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Import models
const User = require('./User')(sequelize, DataTypes);
const Store = require('./Store')(sequelize, DataTypes);
const Product = require('./Product')(sequelize, DataTypes);
const Order = require('./Order')(sequelize, DataTypes);
const OrderItem = require('./OrderItem')(sequelize, DataTypes);
const VendorApplication = require('./VendorApplication')(sequelize, DataTypes);

// Define associations
const models = { User, Store, Product, Order, OrderItem, VendorApplication };

// User-Store relationship
User.hasOne(Store, { foreignKey: 'ownerId', as: 'store' });
Store.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Store-Product relationship
Store.hasMany(Product, { foreignKey: 'storeId', as: 'products' });
Product.belongsTo(Store, { foreignKey: 'storeId', as: 'store' });

// User-Order relationship
User.hasMany(Order, { foreignKey: 'customerId', as: 'customerOrders' });
Order.belongsTo(User, { foreignKey: 'customerId', as: 'customerUser' });

// Store-Order relationship
Store.hasMany(Order, { foreignKey: 'storeId', as: 'storeOrders' });
Order.belongsTo(Store, { foreignKey: 'storeId', as: 'storeInfo' });

// Order-Product relationship (through OrderItems)
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'orderItems' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'productInfo' });
Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'productOrderItems' });

// User-VendorApplication relationship
User.hasOne(VendorApplication, { foreignKey: 'userId', as: 'vendorApplication' });
VendorApplication.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Admin review relationships
User.hasMany(VendorApplication, { foreignKey: 'adminReviewedBy', as: 'reviewedApplications' });
VendorApplication.belongsTo(User, { foreignKey: 'adminReviewedBy', as: 'reviewer' });

User.hasMany(Store, { foreignKey: 'adminApprovedBy', as: 'approvedStores' });
Store.belongsTo(User, { foreignKey: 'adminApprovedBy', as: 'approver' });

// Sync database
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true }); // Use alter to update schema
    console.log('MySQL database synchronized successfully');
  } catch (error) {
    console.error('Error syncing database:', error);
  }
};

module.exports = {
  sequelize,
  models,
  syncDatabase
};
