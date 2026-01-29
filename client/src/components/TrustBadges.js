import React from 'react';
import { CheckCircle, Award, Shield, Star, Clock, MapPin } from 'lucide-react';

const TrustBadges = ({ store, className = '' }) => {
  const badges = store?.trustBadges || {};
  const verification = store?.businessVerification || {};
  const qualityScore = store?.qualityScore || 0;

  const getQualityScoreColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-blue-600 bg-blue-100';
    if (score >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-gray-600 bg-gray-100';
  };

  const getQualityScoreLabel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Very Good';
    if (score >= 70) return 'Good';
    return 'Fair';
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Quality Score */}
      {qualityScore > 0 && (
        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getQualityScoreColor(qualityScore)}`}>
          <Star className="w-4 h-4 mr-1" />
          Quality Score: {qualityScore}/100 ({getQualityScoreLabel(qualityScore)})
        </div>
      )}

      {/* Trust Badges */}
      <div className="flex flex-wrap gap-2">
        {badges.adminVetted && (
          <div className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            <Shield className="w-4 h-4 mr-1" />
            Admin Vetted
          </div>
        )}

        {badges.qualityCertified && (
          <div className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            <Award className="w-4 h-4 mr-1" />
            Quality Certified
          </div>
        )}

        {badges.customerFavorite && (
          <div className="inline-flex items-center px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
            <Star className="w-4 h-4 mr-1" />
            Customer Favorite
          </div>
        )}

        {badges.fastResponder && (
          <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <Clock className="w-4 h-4 mr-1" />
            Fast Responder
          </div>
        )}

        {badges.localChampion && (
          <div className="inline-flex items-center px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
            <MapPin className="w-4 h-4 mr-1" />
            Local Champion
          </div>
        )}
      </div>

      {/* Verification Status */}
      <div className="flex flex-wrap gap-2 text-xs">
        {verification.licenseVerified && (
          <div className="inline-flex items-center text-gray-600">
            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
            License Verified
          </div>
        )}

        {verification.insuranceVerified && (
          <div className="inline-flex items-center text-gray-600">
            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
            Insured
          </div>
        )}

        {verification.permitsVerified && (
          <div className="inline-flex items-center text-gray-600">
            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
            Permits Verified
          </div>
        )}

        {verification.addressVerified && (
          <div className="inline-flex items-center text-gray-600">
            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
            Address Verified
          </div>
        )}
      </div>

      {/* Admin Approval Date */}
      {store?.adminApprovedAt && (
        <div className="text-xs text-gray-500">
          Approved on {new Date(store.adminApprovedAt).toLocaleDateString()}
        </div>
      )}
    </div>
  );
};

export default TrustBadges;
