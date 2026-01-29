const express = require('express');
const { models } = require('../models/sequelize');
const { protect, authorize } = require('../middleware/auth-sequelize');

const router = express.Router();
const { User, Store, VendorApplication } = models;

// All vendor application routes require authentication
router.use(protect);

// @desc    Get current user's vendor application
// @route   GET /api/vendor-application
// @access  Private (Vendor)
router.get('/', async (req, res) => {
  try {
    const application = await VendorApplication.findOne({
      where: { userId: req.user.id },
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'name', 'email'],
          required: false
        }
      ]
    });

    if (!application) {
      return res.json({ application: null, status: 'none' });
    }

    res.json({ application, status: application.status });
  } catch (error) {
    console.error('Get vendor application error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Create or update vendor application
// @route   POST /api/vendor-application
// @access  Private (Vendor)
router.post('/', async (req, res) => {
  try {
    const {
      // Step 1: Initial Application
      businessName,
      businessAddress,
      businessPhone,
      businessEmail,
      businessWebsite,
      businessCategory,
      yearsInOperation,
      contactPerson,
      // Step 2: Business Documentation
      businessLicense,
      taxId,
      insuranceDocument,
      permitsCertificates,
      bankAccountDetails,
      socialMediaLinks,
      // Step 3: Quality Assessment
      productServiceCatalog,
      businessPhotos,
      customerReferences,
      serviceArea,
      businessHours,
      // Step 4: Compliance & Standards
      qualityPolicyAgreed,
      returnPolicy,
      shippingDeliveryTerms,
      customerServiceCommitment,
      privacyPolicyAgreed,
      currentStep
    } = req.body;

    // Check if user already has an application
    const existingApplication = await VendorApplication.findOne({
      where: { userId: req.user.id }
    });

    let application;

    if (existingApplication) {
      // Update existing application
      const updateData = {
        businessName,
        businessAddress,
        businessPhone,
        businessEmail,
        businessWebsite,
        businessCategory,
        yearsInOperation,
        contactPerson,
        businessLicense,
        taxId,
        insuranceDocument,
        permitsCertificates,
        bankAccountDetails,
        socialMediaLinks,
        productServiceCatalog,
        businessPhotos,
        customerReferences,
        serviceArea,
        businessHours,
        qualityPolicyAgreed,
        returnPolicy,
        shippingDeliveryTerms,
        customerServiceCommitment,
        privacyPolicyAgreed,
        currentStep: currentStep || existingApplication.currentStep
      };

      // Handle completedSteps properly
      console.log('Raw request body:', JSON.stringify(req.body, null, 2));
      console.log('Updating existing application. Body completedSteps:', req.body.completedSteps);
      console.log('Type of completedSteps:', typeof req.body.completedSteps);
      console.log('Existing completedSteps:', existingApplication.completedSteps);
      const existingCompleted = existingApplication.completedSteps || [];
      let newCompleted = [...existingCompleted];
      
      if (req.body.completedSteps && Array.isArray(req.body.completedSteps)) {
        // Merge existing and new completed steps, removing duplicates
        req.body.completedSteps.forEach(step => {
          if (!newCompleted.includes(step)) {
            newCompleted.push(step);
          }
        });
      } else {
        // Add current step to completed steps if not already there
        const currentStepNum = currentStep || existingApplication.currentStep;
        if (!newCompleted.includes(currentStepNum)) {
          newCompleted.push(currentStepNum);
        }
      }
      
      console.log('Final newCompleted:', newCompleted);
      updateData.completedSteps = newCompleted;

      application = await existingApplication.update(updateData);
    } else {
      // Create new application
      console.log('Creating new application with completedSteps:', req.body.completedSteps);
      application = await VendorApplication.create({
        userId: req.user.id,
        businessName,
        businessAddress,
        businessPhone,
        businessEmail,
        businessWebsite,
        businessCategory,
        yearsInOperation,
        contactPerson,
        businessLicense,
        taxId,
        insuranceDocument,
        permitsCertificates,
        bankAccountDetails,
        socialMediaLinks,
        productServiceCatalog,
        businessPhotos,
        customerReferences,
        serviceArea,
        businessHours,
        qualityPolicyAgreed,
        returnPolicy,
        shippingDeliveryTerms,
        customerServiceCommitment,
        privacyPolicyAgreed,
        currentStep: currentStep || 1,
        completedSteps: req.body.completedSteps || [currentStep || 1],
        status: 'pending'
      });
    }

    // Update user status
    await req.user.update({
      vendorApplicationStatus: application.status,
      businessInfo: {
        businessName,
        businessType: businessCategory,
        yearsInOperation,
        taxId,
        insuranceVerified: !!insuranceDocument,
        permitsUploaded: (permitsCertificates || []).length > 0,
        customerReferences: customerReferences || [],
        qualityScore: 0
      }
    });

    res.json({
      message: 'Application saved successfully',
      application
    });
  } catch (error) {
    console.error('Save vendor application error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Submit vendor application for review
// @route   POST /api/vendor-application/submit
// @access  Private (Vendor)
router.post('/submit', async (req, res) => {
  try {
    const application = await VendorApplication.findOne({
      where: { userId: req.user.id }
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Validate that all required steps are completed
    const requiredSteps = [1, 2, 3, 4];
    const completedSteps = application.completedSteps || [];
    
    const missingSteps = requiredSteps.filter(step => !completedSteps.includes(step));
    if (missingSteps.length > 0) {
      return res.status(400).json({
        message: 'Please complete all required steps before submitting',
        missingSteps
      });
    }

    // Update application status
    await application.update({
      status: 'under_review',
      currentStep: 5 // Review step
    });

    // Update user status
    await req.user.update({
      vendorApplicationStatus: 'under_review'
    });

    res.json({
      message: 'Application submitted for review',
      application
    });
  } catch (error) {
    console.error('Submit vendor application error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get vendor application requirements
// @route   GET /api/vendor-application/requirements
// @access  Private (Vendor)
router.get('/requirements', async (req, res) => {
  try {
    const requirements = {
      step1: {
        title: 'Initial Application',
        fields: [
          'businessName',
          'businessAddress',
          'businessPhone',
          'businessEmail',
          'businessCategory',
          'yearsInOperation',
          'contactPerson'
        ],
        required: true
      },
      step2: {
        title: 'Business Documentation',
        fields: [
          'businessLicense',
          'taxId',
          'insuranceDocument',
          'permitsCertificates',
          'bankAccountDetails'
        ],
        required: true
      },
      step3: {
        title: 'Quality Assessment',
        fields: [
          'productServiceCatalog',
          'businessPhotos',
          'customerReferences',
          'serviceArea',
          'businessHours'
        ],
        required: true
      },
      step4: {
        title: 'Compliance & Standards',
        fields: [
          'qualityPolicyAgreed',
          'returnPolicy',
          'shippingDeliveryTerms',
          'customerServiceCommitment',
          'privacyPolicyAgreed'
        ],
        required: true
      }
    };

    res.json({ requirements });
  } catch (error) {
    console.error('Get requirements error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get vendor application status
// @route   GET /api/vendor-application/status
// @access  Private (Vendor)
router.get('/status', async (req, res) => {
  try {
    const application = await VendorApplication.findOne({
      where: { userId: req.user.id },
      attributes: ['id', 'status', 'currentStep', 'completedSteps', 'adminReviewNotes', 'rejectionReason', 'additionalInfoRequired']
    });

    if (!application) {
      return res.json({
        status: 'none',
        message: 'No application found'
      });
    }

    const store = await Store.findOne({
      where: { ownerId: req.user.id },
      attributes: ['id', 'adminApprovalStatus', 'adminApprovedAt']
    });

    res.json({
      applicationStatus: application.status,
      currentStep: application.currentStep,
      completedSteps: application.completedSteps,
      adminReviewNotes: application.adminReviewNotes,
      rejectionReason: application.rejectionReason,
      additionalInfoRequired: application.additionalInfoRequired,
      storeStatus: store?.adminApprovalStatus,
      storeApprovedAt: store?.adminApprovedAt,
      message: getStatusMessage(application.status, store?.adminApprovalStatus)
    });
  } catch (error) {
    console.error('Get application status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

function getStatusMessage(applicationStatus, storeStatus) {
  const messages = {
    none: 'Start your vendor application to join our marketplace',
    pending: 'Your application is pending submission',
    under_review: 'Your application is under admin review',
    approved: 'Congratulations! Your application has been approved',
    rejected: 'Your application was rejected. Please review the feedback',
    requires_info: 'Additional information is required for your application'
  };

  if (applicationStatus === 'approved' && storeStatus === 'approved') {
    return 'Your store is live and ready to accept customers!';
  }

  return messages[applicationStatus] || 'Application status unknown';
}

module.exports = router;
