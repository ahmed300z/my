const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [6, 100]
      }
    },
    role: {
      type: DataTypes.ENUM('shopper', 'store_owner', 'admin'),
      defaultValue: 'shopper',
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    address: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    },
    // Vendor application fields
    vendorApplicationStatus: {
      type: DataTypes.ENUM('none', 'pending', 'under_review', 'approved', 'rejected', 'requires_info'),
      defaultValue: 'none',
      allowNull: false
    },
    businessInfo: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        businessName: '',
        businessType: '',
        yearsInOperation: 0,
        taxId: '',
        insuranceVerified: false,
        permitsUploaded: false,
        customerReferences: [],
        qualityScore: 0
      }
    },
    adminNotes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    timestamps: true,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      }
    }
  });

  // Instance methods
  User.prototype.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  };

  User.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());
    delete values.password;
    return values;
  };

  return User;
};
