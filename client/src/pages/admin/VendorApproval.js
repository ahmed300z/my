import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Eye, CheckCircle, XCircle, Clock, AlertCircle, Search, Filter, Download } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const VendorApproval = () => {
  const queryClient = useQueryClient();
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  // Get vendor applications
  const { data: applicationsData, isLoading } = useQuery(
    ['vendorApplications', filter, search],
    () => axios.get(`/api/admin/vendor-applications?status=${filter}&search=${search}`).then(res => res.data),
    {
      refetchInterval: 30000 // Refresh every 30 seconds
    }
  );

  // Get statistics
  const { data: stats } = useQuery(
    'vendorApplicationStats',
    () => axios.get('/api/admin/vendor-applications/stats').then(res => res.data)
  );

  // Approve application mutation
  const approveMutation = useMutation(
    ({ id, data }) => axios.put(`/api/admin/vendor-applications/${id}/status`, data),
    {
      onSuccess: () => {
        toast.success('Application approved successfully');
        queryClient.invalidateQueries('vendorApplications');
        queryClient.invalidateQueries('vendorApplicationStats');
        setShowDetails(false);
        setSelectedApplication(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to approve application');
      }
    }
  );

  // Reject application mutation
  const rejectMutation = useMutation(
    ({ id, data }) => axios.put(`/api/admin/vendor-applications/${id}/status`, data),
    {
      onSuccess: () => {
        toast.success('Application rejected');
        queryClient.invalidateQueries('vendorApplications');
        queryClient.invalidateQueries('vendorApplicationStats');
        setShowDetails(false);
        setSelectedApplication(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to reject application');
      }
    }
  );

  const handleApprove = (qualityScore = 80) => {
    if (!selectedApplication) return;

    approveMutation.mutate({
      id: selectedApplication.id,
      data: {
        status: 'approved',
        adminNotes: 'Application approved after thorough review',
        qualityScore
      }
    });
  };

  const handleReject = (rejectionReason) => {
    if (!selectedApplication) return;

    rejectMutation.mutate({
      id: selectedApplication.id,
      data: {
        status: 'rejected',
        rejectionReason,
        adminNotes: 'Application rejected - see rejection reason'
      }
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      under_review: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      requires_info: 'bg-orange-100 text-orange-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock className="w-4 h-4" />,
      under_review: <Eye className="w-4 h-4" />,
      approved: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
      requires_info: <AlertCircle className="w-4 h-4" />
    };
    return icons[status] || <Clock className="w-4 h-4" />;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Vendor Applications</h1>
          <p className="text-gray-600 mt-2">Review and approve vendor applications for the marketplace</p>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Eye className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Under Review</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.underReview}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Rejected</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Needs Info</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.requiresInfo}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search applications..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="requires_info">Requires Info</option>
              </select>
            </div>

            <div className="text-sm text-gray-600">
              {applicationsData?.pagination?.total || 0} applications found
            </div>
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Business
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applicant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applied
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {applicationsData?.applications?.map((application) => (
                  <tr key={application.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {application.businessName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {application.businessAddress?.city}, {application.businessAddress?.state}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{application.businessCategory}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {application.user?.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {application.user?.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                        {getStatusIcon(application.status)}
                        <span className="ml-1">{application.status.replace('_', ' ')}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(application.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setShowDetails(true);
                        }}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {application.status === 'under_review' && (
                        <>
                          <button
                            onClick={() => handleApprove(85)}
                            disabled={approveMutation.isLoading}
                            className="text-green-600 hover:text-green-900 mr-3 disabled:opacity-50"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Rejection reason:');
                              if (reason) handleReject(reason);
                            }}
                            disabled={rejectMutation.isLoading}
                            className="text-red-600 hover:text-red-900 disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Application Details Modal */}
        {showDetails && selectedApplication && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Application Details - {selectedApplication.businessName}
                  </h3>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Business Information */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Business Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Name:</span> {selectedApplication.businessName}
                      </div>
                      <div>
                        <span className="font-medium">Category:</span> {selectedApplication.businessCategory}
                      </div>
                      <div>
                        <span className="font-medium">Phone:</span> {selectedApplication.businessPhone}
                      </div>
                      <div>
                        <span className="font-medium">Email:</span> {selectedApplication.businessEmail}
                      </div>
                      <div>
                        <span className="font-medium">Years in Operation:</span> {selectedApplication.yearsInOperation}
                      </div>
                      <div>
                        <span className="font-medium">Website:</span> {selectedApplication.businessWebsite || 'N/A'}
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Business Address</h4>
                    <div className="text-sm">
                      {selectedApplication.businessAddress?.street}<br />
                      {selectedApplication.businessAddress?.city}, {selectedApplication.businessAddress?.state} {selectedApplication.businessAddress?.zipCode}
                    </div>
                  </div>

                  {/* Contact Person */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Contact Person</h4>
                    <div className="text-sm">
                      <div><span className="font-medium">Name:</span> {selectedApplication.contactPerson?.name}</div>
                      <div><span className="font-medium">Email:</span> {selectedApplication.contactPerson?.email}</div>
                      <div><span className="font-medium">Phone:</span> {selectedApplication.contactPerson?.phone}</div>
                    </div>
                  </div>

                  {/* Documentation */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Documentation</h4>
                    <div className="text-sm space-y-1">
                      <div><span className="font-medium">Business License:</span> {selectedApplication.businessLicense ? '✅ Uploaded' : '❌ Missing'}</div>
                      <div><span className="font-medium">Tax ID:</span> {selectedApplication.taxId || '❌ Missing'}</div>
                      <div><span className="font-medium">Insurance:</span> {selectedApplication.insuranceDocument ? '✅ Uploaded' : '❌ Missing'}</div>
                    </div>
                  </div>

                  {/* Quality Assessment */}
                  {selectedApplication.productServiceCatalog && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Products/Services</h4>
                      <div className="text-sm text-gray-600">
                        {selectedApplication.productServiceCatalog}
                      </div>
                    </div>
                  )}

                  {/* Application Status */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Application Status</h4>
                    <div className="text-sm space-y-1">
                      <div><span className="font-medium">Current Status:</span> 
                        <span className={`ml-2 px-2 py-1 rounded-full text-xs ${getStatusColor(selectedApplication.status)}`}>
                          {selectedApplication.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div><span className="font-medium">Current Step:</span> {selectedApplication.currentStep}/6</div>
                      <div><span className="font-medium">Applied:</span> {new Date(selectedApplication.createdAt).toLocaleDateString()}</div>
                      {selectedApplication.adminReviewedAt && (
                        <div><span className="font-medium">Reviewed:</span> {new Date(selectedApplication.adminReviewedAt).toLocaleDateString()}</div>
                      )}
                    </div>
                  </div>

                  {/* Admin Actions */}
                  {selectedApplication.status === 'under_review' && (
                    <div className="border-t pt-4">
                      <h4 className="font-medium text-gray-900 mb-2">Admin Actions</h4>
                      <div className="flex space-x-4">
                        <button
                          onClick={() => handleApprove(85)}
                          disabled={approveMutation.isLoading}
                          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50"
                        >
                          {approveMutation.isLoading ? 'Approving...' : 'Approve Application'}
                        </button>
                        <button
                          onClick={() => {
                            const reason = prompt('Rejection reason:');
                            if (reason) handleReject(reason);
                          }}
                          disabled={rejectMutation.isLoading}
                          className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50"
                        >
                          {rejectMutation.isLoading ? 'Rejecting...' : 'Reject Application'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Admin Notes */}
                  {selectedApplication.adminReviewNotes && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Admin Notes</h4>
                      <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                        {selectedApplication.adminReviewNotes}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorApproval;
