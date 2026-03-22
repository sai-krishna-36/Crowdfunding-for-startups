/**
 * Campaign Details Page
 * =====================
 * Detailed view of a single campaign with investment options.
 */

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { campaignAPI } from '../api';
import { useAuth } from '../context/AuthContext';

// Country code to full name mapping
const countryNames = {
  US: 'United States', GB: 'United Kingdom', CA: 'Canada', AU: 'Australia',
  DE: 'Germany', FR: 'France', IT: 'Italy', ES: 'Spain', NL: 'Netherlands',
  SE: 'Sweden', CH: 'Switzerland', AT: 'Austria', BE: 'Belgium', DK: 'Denmark',
  NO: 'Norway', IE: 'Ireland', NZ: 'New Zealand', SG: 'Singapore', HK: 'Hong Kong',
  JP: 'Japan', MX: 'Mexico', LU: 'Luxembourg'
};

function CampaignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  const fetchCampaign = async () => {
    try {
      const response = await campaignAPI.getById(id);
      setCampaign(response.data.campaign);
    } catch (err) {
      setError('Campaign not found');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const calculateProgress = (raised, goal) => {
    if (!goal) return 0;
    return Math.min((raised / goal) * 100, 100);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const truncateHash = (hash) => {
    if (!hash) return '';
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Campaign Not Found</h2>
          <p className="text-gray-600 mb-6">The campaign you're looking for doesn't exist.</p>
          <Link to="/campaigns" className="btn-primary">
            Browse Campaigns
          </Link>
        </div>
      </div>
    );
  }

  const progress = calculateProgress(campaign.raised, campaign.goal);
  const prediction = campaign.prediction;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Campaign Image */}
          <div className="card overflow-hidden mb-6">
            <div className="h-64 md:h-96 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
              {campaign.image_url ? (
                <img src={campaign.image_url} alt={campaign.title} className="w-full h-full object-cover" />
              ) : (
                <div className="text-8xl">🚀</div>
              )}
            </div>
          </div>

          {/* Campaign Info */}
          <div className="card p-6 mb-6">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium rounded-full">
                {campaign.category}
              </span>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                campaign.status === 'active' ? 'bg-green-100 text-green-700' :
                campaign.status === 'funded' ? 'bg-blue-100 text-blue-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {campaign.status?.charAt(0).toUpperCase() + campaign.status?.slice(1)}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              {campaign.title}
            </h1>

            <p className="text-gray-600 text-lg leading-relaxed">
              {campaign.description}
            </p>
          </div>

          {/* AI Prediction Card */}
          {prediction && (
            <div className="card p-6 mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                AI Success Prediction
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                  <div className={`text-4xl font-bold mb-1 ${
                    prediction.success_probability >= 0.7 ? 'text-green-600' :
                    prediction.success_probability >= 0.5 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {Math.round(prediction.success_probability * 100)}%
                  </div>
                  <div className="text-gray-600 text-sm">Success Probability</div>
                </div>
                
                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                  <div className={`text-lg font-semibold mb-1 ${
                    prediction.success_probability >= 0.7 ? 'text-green-600' :
                    prediction.success_probability >= 0.5 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {prediction.prediction}
                  </div>
                  <div className="text-gray-600 text-sm">Prediction</div>
                </div>
                
                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                  <div className="text-lg font-semibold text-gray-800 mb-1">
                    {prediction.confidence || 'N/A'}
                  </div>
                  <div className="text-gray-600 text-sm">Confidence Level</div>
                </div>
              </div>
            </div>
          )}

          {/* Blockchain Transactions */}
          {campaign.blockchain_transactions && campaign.blockchain_transactions.length > 0 && (
            <div className="card p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Blockchain Transactions
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2 font-medium text-gray-600">Block</th>
                      <th className="text-left py-3 px-2 font-medium text-gray-600">Hash</th>
                      <th className="text-left py-3 px-2 font-medium text-gray-600">Amount</th>
                      <th className="text-left py-3 px-2 font-medium text-gray-600">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaign.blockchain_transactions.map((tx, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-2">#{tx.index}</td>
                        <td className="py-3 px-2 font-mono text-xs text-primary-600">
                          {truncateHash(tx.hash)}
                        </td>
                        <td className="py-3 px-2 font-medium">{formatCurrency(tx.amount)}</td>
                        <td className="py-3 px-2 text-gray-500">
                          {new Date(tx.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Funding Progress Card */}
          <div className="card p-6 sticky top-24">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-3xl font-bold text-primary-600">
                  {formatCurrency(campaign.raised)}
                </span>
                <span className="text-gray-500">
                  of {formatCurrency(campaign.goal)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-primary-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-right text-sm text-gray-500 mt-1">
                {progress.toFixed(1)}% funded
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-800">
                  {campaign.investors?.length || 0}
                </div>
                <div className="text-sm text-gray-500">Investors</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-800">
                  {campaign.duration || 0}
                </div>
                <div className="text-sm text-gray-500">Days Left</div>
              </div>
            </div>

            <div className="space-y-3 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Country</span>
                <span className="font-medium">{countryNames[campaign.country] || campaign.country || 'United States'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Deadline</span>
                <span className="font-medium">{formatDate(campaign.deadline)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Created</span>
                <span className="font-medium">{formatDate(campaign.created_at)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            {isAuthenticated() && user?.role === 'investor' && campaign.status === 'active' && (
              <button
                onClick={() => navigate(`/invest/${campaign._id}`)}
                className="btn-success w-full text-lg py-3 flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Invest Now
              </button>
            )}

            {!isAuthenticated() && (
              <div className="text-center">
                <p className="text-gray-600 mb-3">Sign in to invest in this campaign</p>
                <Link to="/login" className="btn-primary w-full block text-center">
                  Sign In
                </Link>
              </div>
            )}

            {isAuthenticated() && user?.role === 'startup' && (
              <div className="text-center text-gray-500 text-sm">
                Startups cannot invest in campaigns
              </div>
            )}

            {campaign.status !== 'active' && (
              <div className={`text-center p-3 rounded-lg ${
                campaign.status === 'funded' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              }`}>
                {campaign.status === 'funded' ? '🎉 This campaign has been funded!' : 'This campaign is no longer active'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CampaignDetails;
