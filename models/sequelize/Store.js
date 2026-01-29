module.exports = (sequelize, DataTypes) => {
  const Store = sequelize.define('Store', {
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
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    logo: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Store logo image URL'
    },
    banner: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Store banner image URL'
    },
    contact: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        email: '',
        phone: '',
        website: ''
      }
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
    settings: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        currency: 'USD',
        taxRate: 0,
        shippingPolicy: '',
        returnPolicy: ''
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0.00,
      validate: {
        min: 0,
        max: 5
      }
    },
    ratingCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    // Admin approval and quality metrics
    adminApprovalStatus: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'suspended'),
      defaultValue: 'pending',
      allowNull: false
    },
    adminApprovedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    adminApprovedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    qualityScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    trustBadges: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        adminVetted: false,
        qualityCertified: false,
        customerFavorite: false,
        fastResponder: false,
        localChampion: false
      }
    },
    businessVerification: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        licenseVerified: false,
        insuranceVerified: false,
        permitsVerified: false,
        taxIdVerified: false,
        addressVerified: false
      }
    },
    performanceMetrics: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        averageResponseTime: 0,
        orderFulfillmentRate: 0,
        customerSatisfactionScore: 0,
        returnRate: 0,
        onTimeDeliveryRate: 0
      }
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    adminNotes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    featuredAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    timestamps: true,
    indexes: [
      {
        fields: ['ownerId']
      },
      {
        fields: ['isActive']
      }
    ]
  });

  return Store;
};
