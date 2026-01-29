module.exports = (sequelize, DataTypes) => {
  const VendorApplication = sequelize.define('VendorApplication', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    // Application Status
    status: {
      type: DataTypes.ENUM('pending', 'under_review', 'approved', 'rejected', 'requires_info'),
      defaultValue: 'pending',
      allowNull: false
    },
    // Step 1: Initial Application
    businessName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 200]
      }
    },
    businessAddress: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    },
    businessPhone: {
      type: DataTypes.STRING,
      allowNull: false
    },
    businessEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    businessWebsite: {
      type: DataTypes.STRING,
      allowNull: true
    },
    businessCategory: {
      type: DataTypes.STRING,
      allowNull: false
    },
    yearsInOperation: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },
    contactPerson: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {
        name: '',
        position: '',
        email: '',
        phone: ''
      }
    },
    // Step 2: Business Documentation
    businessLicense: {
      type: DataTypes.STRING,
      allowNull: true // File path or URL
    },
    taxId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    insuranceDocument: {
      type: DataTypes.STRING,
      allowNull: true
    },
    permitsCertificates: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    bankAccountDetails: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        accountNumber: '',
        routingNumber: '',
        bankName: ''
      }
    },
    socialMediaLinks: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        facebook: '',
        instagram: '',
        twitter: '',
        linkedin: ''
      }
    },
    // Step 3: Quality Assessment
    productServiceCatalog: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    businessPhotos: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    customerReferences: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    serviceArea: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        radius: 0,
        cities: [],
        deliveryOptions: []
      }
    },
    businessHours: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        monday: { open: '', closed: '' },
        tuesday: { open: '', closed: '' },
        wednesday: { open: '', closed: '' },
        thursday: { open: '', closed: '' },
        friday: { open: '', closed: '' },
        saturday: { open: '', closed: '' },
        sunday: { open: '', closed: '' }
      }
    },
    // Step 4: Compliance & Standards
    qualityPolicyAgreed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    returnPolicy: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    shippingDeliveryTerms: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    customerServiceCommitment: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    privacyPolicyAgreed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    // Admin Review Fields
    adminReviewNotes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    adminQualityScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
        max: 100
      }
    },
    adminReviewedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    adminReviewedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    additionalInfoRequired: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    // Application Progress
    currentStep: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      validate: {
        min: 1,
        max: 6
      }
    },
    completedSteps: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    }
  }, {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['adminReviewedBy']
      }
    ]
  });

  return VendorApplication;
};
