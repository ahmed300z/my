const express = require('express');
const { models } = require('../../models/sequelize');
const { protect, authorize } = require('../../middleware/auth-sequelize');

const router = express.Router();
const { User, Store, VendorApplication } = models;

// All admin routes require admin role
router.use(protect);
router.use(authorize('admin'));

// Add debugging middleware
router.use((req, res, next) => {
  console.log('Admin route accessed:', req.method, req.path);
  console.log('User:', req.user ? req.user.id : 'No user');
  next();
});

// @desc    Get all vendor applications
// @route   GET /api/admin/vendor-applications
// @access  Private (Admin)
router.get('/vendor-applications', async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    if (search) {
      whereClause[models.Sequelize.Op.or] = [
        { businessName: { [models.Sequelize.Op.like]: `%${search}%` } },
        { '$user.email$': { [models.Sequelize.Op.like]: `%${search}%` } },
        { '$user.name$': { [models.Sequelize.Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: applications } = await VendorApplication.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'createdAt']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'name', 'email'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      applications,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get vendor applications error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get vendor application by ID
// @route   GET /api/admin/vendor-applications/:id
// @access  Private (Admin)
router.get('/vendor-applications/:id', async (req, res) => {
  try {
    const application = await VendorApplication.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'address', 'createdAt']
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'name', 'email'],
          required: false
        }
      ]
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json(application);
  } catch (error) {
    console.error('Get vendor application error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Update vendor application status
// @route   PUT /api/admin/vendor-applications/:id/status
// @access  Private (Admin)
router.put('/vendor-applications/:id/status', async (req, res) => {
  console.log('Admin approval route hit for ID:', req.params.id);
  try {
    const { status, adminNotes, qualityScore, rejectionReason, additionalInfoRequired } = req.body;

    console.log('Updating application status for ID:', req.params.id);
    console.log('Request body:', req.body);
    console.log('Admin user:', req.user ? req.user.id : 'No user found');

    const application = await VendorApplication.findByPk(req.params.id);
    if (!application) {
      console.log('Application not found for ID:', req.params.id);
      return res.status(404).json({ message: 'Application not found' });
    }

    // Update application
    const updateData = {
      status,
      adminReviewedBy: req.user.id,
      adminReviewedAt: new Date(),
      adminReviewNotes: adminNotes,
      adminQualityScore: qualityScore
    };

    if (status === 'rejected') {
      updateData.rejectionReason = rejectionReason;
    }

    if (status === 'requires_info') {
      updateData.additionalInfoRequired = additionalInfoRequired || [];
    }

    await application.update(updateData);

    // Update user status
    const user = await User.findByPk(application.userId);
    if (user) {
      await user.update({
        vendorApplicationStatus: status,
        adminNotes: adminNotes
      });

      // If approved, create store
      if (status === 'approved') {
        const existingStore = await Store.findOne({ where: { ownerId: user.id } });
        if (!existingStore) {
          await Store.create({
            name: application.businessName,
            description: `Quality local business - ${application.businessCategory}`,
            ownerId: user.id,
            contact: {
              email: application.businessEmail,
              phone: application.businessPhone,
              website: application.businessWebsite || ''
            },
            address: application.businessAddress,
            adminApprovalStatus: 'approved',
            adminApprovedAt: new Date(),
            adminApprovedBy: req.user.id,
            qualityScore: qualityScore || 0,
            trustBadges: {
              adminVetted: true,
              qualityCertified: (qualityScore || 0) >= 80,
              customerFavorite: false,
              fastResponder: false,
              localChampion: application.yearsInOperation >= 5
            },
            businessVerification: {
              licenseVerified: !!application.businessLicense,
              insuranceVerified: !!application.insuranceDocument,
              permitsVerified: (application.permitsCertificates || []).length > 0,
              taxIdVerified: !!application.taxId,
              addressVerified: true
            }
          });
        }
      }
    }

    // Send notification (in real app, would use email service)
    console.log(`Vendor application ${application.id} ${status} by admin ${req.user.id}`);

    res.json({
      message: `Application ${status} successfully`,
      application
    });
  } catch (error) {
    console.error('Update vendor application status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get vendor application statistics
// @route   GET /api/admin/vendor-applications/stats
// @access  Private (Admin)
router.get('/vendor-applications/stats', async (req, res) => {
  try {
    const stats = await Promise.all([
      VendorApplication.count({ where: { status: 'pending' } }),
      VendorApplication.count({ where: { status: 'under_review' } }),
      VendorApplication.count({ where: { status: 'approved' } }),
      VendorApplication.count({ where: { status: 'rejected' } }),
      VendorApplication.count({ where: { status: 'requires_info' } }),
      VendorApplication.count(),
      Store.count({ where: { adminApprovalStatus: 'approved' } }),
      Store.count({ where: { adminApprovalStatus: 'pending' } })
    ]);

    res.json({
      pending: stats[0],
      underReview: stats[1],
      approved: stats[2],
      rejected: stats[3],
      requiresInfo: stats[4],
      totalApplications: stats[5],
      approvedStores: stats[6],
      pendingStores: stats[7]
    });
  } catch (error) {
    console.error('Get vendor application stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get all stores with admin approval status
// @route   GET /api/admin/stores
// @access  Private (Admin)
router.get('/stores', async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status && status !== 'all') {
      whereClause.adminApprovalStatus = status;
    }

    if (search) {
      whereClause[models.Sequelize.Op.or] = [
        { name: { [models.Sequelize.Op.like]: `%${search}%` } },
        { '$owner.name$': { [models.Sequelize.Op.like]: `%${search}%` } },
        { '$owner.email$': { [models.Sequelize.Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: stores } = await Store.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: User,
          as: 'approver',
          attributes: ['id', 'name', 'email'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      stores,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get admin stores error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Update store approval status
// @route   PUT /api/admin/stores/:id/status
// @access  Private (Admin)
router.put('/stores/:id/status', async (req, res) => {
  try {
    const { adminApprovalStatus, adminNotes, qualityScore, featured } = req.body;

    const store = await Store.findByPk(req.params.id);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const updateData = {
      adminApprovalStatus,
      adminApprovedBy: req.user.id,
      adminNotes
    };

    if (adminApprovalStatus === 'approved') {
      updateData.adminApprovedAt = new Date();
      updateData.rejectionReason = null;
    } else if (adminApprovalStatus === 'rejected') {
      updateData.rejectionReason = adminNotes;
    }

    if (qualityScore !== undefined) {
      updateData.qualityScore = qualityScore;
    }

    if (featured !== undefined) {
      updateData.featured = featured;
      if (featured) {
        updateData.featuredAt = new Date();
      }
    }

    await store.update(updateData);

    res.json({
      message: `Store ${adminApprovalStatus} successfully`,
      store
    });
  } catch (error) {
    console.error('Update store status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
