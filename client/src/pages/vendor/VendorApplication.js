import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { FileText, Upload, CheckCircle, AlertCircle, Clock, ArrowRight, ArrowLeft, Send, Eye } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const VendorApplication = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedFiles, setUploadedFiles] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue, watch, trigger } = useForm();

  // Get existing application
  const { data: applicationData, isLoading } = useQuery(
    'vendorApplication',
    () => axios.get('/api/vendor-application').then(res => res.data),
    {
      onSuccess: (data) => {
        if (data.application) {
          setCurrentStep(data.application.currentStep || 1);
          // Populate form with existing data
          Object.keys(data.application).forEach(key => {
            if (key !== 'id' && key !== 'userId' && key !== 'createdAt' && key !== 'updatedAt') {
              setValue(key, data.application[key]);
            }
          });
        }
      }
    }
  );

  // Get application requirements
  const { data: requirements } = useQuery(
    'applicationRequirements',
    () => axios.get('/api/vendor-application/requirements').then(res => res.data)
  );

  // Save application mutation
  const saveMutation = useMutation(
    (data) => axios.post('/api/vendor-application', data),
    {
      onSuccess: () => {
        toast.success('Application saved successfully');
        queryClient.invalidateQueries('vendorApplication');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to save application');
      }
    }
  );

  // Submit application mutation
  const submitMutation = useMutation(
    () => axios.post('/api/vendor-application/submit'),
    {
      onSuccess: () => {
        toast.success('Application submitted for review!');
        queryClient.invalidateQueries('vendorApplication');
        navigate('/vendor/application/status');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to submit application');
      }
    }
  );

  const steps = [
    { id: 1, title: 'Business Information', icon: FileText },
    { id: 2, title: 'Documentation', icon: Upload },
    { id: 3, title: 'Quality Assessment', icon: CheckCircle },
    { id: 4, title: 'Compliance', icon: AlertCircle },
    { id: 5, title: 'Review & Submit', icon: Eye }
  ];

  const handleFileUpload = (field, files) => {
    const file = files[0];
    if (file) {
      // In a real app, upload to server
      const filePath = `uploads/${file.name}`;
      setValue(field, filePath);
      setUploadedFiles(prev => ({ ...prev, [field]: file.name }));
    }
  };

  const saveStep = async (stepNumber) => {
    const formData = watch();
    await saveMutation.mutateAsync({
      ...formData,
      currentStep: stepNumber
    });
  };

  const nextStep = async () => {
    // Validate current step
    const stepFields = getStepFields(currentStep);
    let isValid = true;
    
    for (const field of stepFields) {
      const result = await trigger(field);
      if (!result) {
        isValid = false;
      }
    }

    if (!isValid) {
      toast.error('Please fill in all required fields');
      return;
    }

    await saveStep(currentStep + 1);
    setCurrentStep(currentStep + 1);
  };

  const prevStep = async () => {
    await saveStep(currentStep - 1);
    setCurrentStep(currentStep - 1);
  };

  const getStepFields = (step) => {
    const fieldMap = {
      1: ['businessName', 'businessAddress.street', 'businessAddress.city', 'businessAddress.state', 'businessAddress.zipCode', 'businessPhone', 'businessEmail', 'businessCategory', 'yearsInOperation', 'contactPerson.name', 'contactPerson.email'],
      2: ['businessLicense', 'taxId', 'insuranceDocument'],
      3: ['productServiceCatalog', 'customerReferences'],
      4: ['qualityPolicyAgreed', 'returnPolicy', 'privacyPolicyAgreed'],
      5: []
    };
    return fieldMap[step] || [];
  };

  const onSubmit = async () => {
    setIsSubmitting(true);
    try {
      await submitMutation.mutateAsync();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Open Your Local Shop
          </h1>
          <p className="text-lg text-gray-600">
            Join our community of trusted local businesses
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    isActive ? 'border-blue-500 bg-blue-500' : 
                    isCompleted ? 'border-green-500 bg-green-500' : 'border-gray-300'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      isActive || isCompleted ? 'text-white' : 'text-gray-400'
                    }`} />
                  </div>
                  <div className="ml-3">
                    <p className={`text-sm font-medium ${
                      isActive ? 'text-blue-600' : 
                      isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-px mx-4 ${
                      step.id < currentStep ? 'bg-green-500' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Step 1: Business Information */}
          {currentStep === 1 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-6">Business Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Name *
                  </label>
                  <input
                    {...register('businessName', { required: 'Business name is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Your business name"
                  />
                  {errors.businessName && (
                    <p className="text-red-500 text-sm mt-1">{errors.businessName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Category *
                  </label>
                  <select
                    {...register('businessCategory', { required: 'Category is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select category</option>
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Retail">Retail</option>
                    <option value="Services">Services</option>
                    <option value="Health & Beauty">Health & Beauty</option>
                    <option value="Home & Garden">Home & Garden</option>
                    <option value="Technology">Technology</option>
                    <option value="Education">Education</option>
                    <option value="Entertainment">Entertainment</option>
                  </select>
                  {errors.businessCategory && (
                    <p className="text-red-500 text-sm mt-1">{errors.businessCategory.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Years in Operation *
                  </label>
                  <input
                    type="number"
                    {...register('yearsInOperation', { 
                      required: 'Years in operation is required',
                      min: { value: 1, message: 'Must be at least 1 year' }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 5"
                  />
                  {errors.yearsInOperation && (
                    <p className="text-red-500 text-sm mt-1">{errors.yearsInOperation.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Phone *
                  </label>
                  <input
                    {...register('businessPhone', { required: 'Business phone is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="+1-555-123-4567"
                  />
                  {errors.businessPhone && (
                    <p className="text-red-500 text-sm mt-1">{errors.businessPhone.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    {...register('businessEmail', { 
                      required: 'Business email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="business@example.com"
                  />
                  {errors.businessEmail && (
                    <p className="text-red-500 text-sm mt-1">{errors.businessEmail.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Website
                  </label>
                  <input
                    {...register('businessWebsite')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://www.example.com"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-4">Business Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Street Address *
                    </label>
                    <input
                      {...register('businessAddress.street', { required: 'Street address is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="123 Main Street"
                    />
                    {errors.businessAddress?.street && (
                      <p className="text-red-500 text-sm mt-1">{errors.businessAddress.street.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                    <input
                      {...register('businessAddress.city', { required: 'City is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="City"
                    />
                    {errors.businessAddress?.city && (
                      <p className="text-red-500 text-sm mt-1">{errors.businessAddress.city.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State *
                    </label>
                    <input
                      {...register('businessAddress.state', { required: 'State is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="State"
                    />
                    {errors.businessAddress?.state && (
                      <p className="text-red-500 text-sm mt-1">{errors.businessAddress.state.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ZIP Code *
                    </label>
                    <input
                      {...register('businessAddress.zipCode', { required: 'ZIP code is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="12345"
                    />
                    {errors.businessAddress?.zipCode && (
                      <p className="text-red-500 text-sm mt-1">{errors.businessAddress.zipCode.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact Person */}
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-4">Contact Person</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name *
                    </label>
                    <input
                      {...register('contactPerson.name', { required: 'Contact name is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="John Doe"
                    />
                    {errors.contactPerson?.name && (
                      <p className="text-red-500 text-sm mt-1">{errors.contactPerson.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      {...register('contactPerson.email', { required: 'Contact email is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="contact@example.com"
                    />
                    {errors.contactPerson?.email && (
                      <p className="text-red-500 text-sm mt-1">{errors.contactPerson.email.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Documentation */}
          {currentStep === 2 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-6">Business Documentation</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business License *
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload('businessLicense', e.target.files)}
                      className="hidden"
                      id="businessLicense"
                    />
                    <label
                      htmlFor="businessLicense"
                      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 cursor-pointer flex items-center"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload License
                    </label>
                    {uploadedFiles.businessLicense && (
                      <span className="text-sm text-green-600">{uploadedFiles.businessLicense}</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Upload your valid business license (PDF, JPG, PNG)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tax ID *
                  </label>
                  <input
                    {...register('taxId', { required: 'Tax ID is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Your business tax ID"
                  />
                  {errors.taxId && (
                    <p className="text-red-500 text-sm mt-1">{errors.taxId.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Insurance Document
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload('insuranceDocument', e.target.files)}
                      className="hidden"
                      id="insuranceDocument"
                    />
                    <label
                      htmlFor="insuranceDocument"
                      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 cursor-pointer flex items-center"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Insurance
                    </label>
                    {uploadedFiles.insuranceDocument && (
                      <span className="text-sm text-green-600">{uploadedFiles.insuranceDocument}</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Upload liability insurance document (if applicable)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Quality Assessment */}
          {currentStep === 3 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-6">Quality Assessment</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Products/Services Catalog *
                  </label>
                  <textarea
                    {...register('productServiceCatalog', { required: 'Product catalog is required' })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="List your main products and services with prices..."
                  />
                  {errors.productServiceCatalog && (
                    <p className="text-red-500 text-sm mt-1">{errors.productServiceCatalog.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer References *
                  </label>
                  <textarea
                    {...register('customerReferences', { required: 'Customer references are required' })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Provide 2-3 customer references with contact information..."
                  />
                  {errors.customerReferences && (
                    <p className="text-red-500 text-sm mt-1">{errors.customerReferences.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Area
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      {...register('serviceArea.radius')}
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Service radius (miles)"
                    />
                    <input
                      {...register('serviceArea.cities')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Cities you serve"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Compliance */}
          {currentStep === 4 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-6">Compliance & Standards</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Return Policy *
                  </label>
                  <textarea
                    {...register('returnPolicy', { required: 'Return policy is required' })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your return policy..."
                  />
                  {errors.returnPolicy && (
                    <p className="text-red-500 text-sm mt-1">{errors.returnPolicy.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shipping/Delivery Terms *
                  </label>
                  <textarea
                    {...register('shippingDeliveryTerms', { required: 'Shipping terms are required' })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your shipping and delivery options..."
                  />
                  {errors.shippingDeliveryTerms && (
                    <p className="text-red-500 text-sm mt-1">{errors.shippingDeliveryTerms.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Service Commitment *
                  </label>
                  <textarea
                    {...register('customerServiceCommitment', { required: 'Service commitment is required' })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your customer service response times and commitments..."
                  />
                  {errors.customerServiceCommitment && (
                    <p className="text-red-500 text-sm mt-1">{errors.customerServiceCommitment.message}</p>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      {...register('qualityPolicyAgreed', { required: 'You must agree to quality standards' })}
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      I agree to maintain quality standards and provide excellent service *
                    </label>
                  </div>
                  {errors.qualityPolicyAgreed && (
                    <p className="text-red-500 text-sm">{errors.qualityPolicyAgreed.message}</p>
                  )}

                  <div className="flex items-center">
                    <input
                      {...register('privacyPolicyAgreed', { required: 'You must agree to privacy policy' })}
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      I agree to the privacy policy and data protection requirements *
                    </label>
                  </div>
                  {errors.privacyPolicyAgreed && (
                    <p className="text-red-500 text-sm">{errors.privacyPolicyAgreed.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Review & Submit */}
          {currentStep === 5 && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-6">Review & Submit</h2>
              
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">Application Summary</h3>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p><strong>Business:</strong> {watch('businessName')}</p>
                    <p><strong>Category:</strong> {watch('businessCategory')}</p>
                    <p><strong>Years in Operation:</strong> {watch('yearsInOperation')}</p>
                    <p><strong>Contact:</strong> {watch('businessEmail')}</p>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="font-medium text-yellow-900 mb-2">Next Steps</h3>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• Your application will be reviewed by our admin team</li>
                    <li>• We'll verify your business documentation</li>
                    <li>• You'll receive an email within 3-5 business days</li>
                    <li>• Approved vendors can set up their store immediately</li>
                  </ul>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-medium text-green-900 mb-2">Quality Assurance</h3>
                  <p className="text-sm text-green-800">
                    All vendors are personally reviewed to ensure they meet our quality standards 
                    and provide excellent service to our community.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </button>

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Application
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default VendorApplication;
