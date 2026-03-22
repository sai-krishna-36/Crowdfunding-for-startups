/**
 * Campaign List Page
 * ==================
 * Browse all crowdfunding campaigns with filtering options.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { campaignAPI, utilityAPI, recommendationAPI } from '../api';
import { useAuth } from '../context/AuthContext';

function CampaignList() {
  const [campaigns, setCampaigns] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchCampaigns();
    fetchCategories();
    if (isAuthenticated() && user?.role === 'investor') {
      fetchRecommendations();
    }
  }, [selectedCategory]);

  const fetchCampaigns = async () => {
    try {
      const filters = selectedCategory ? { category: selectedCategory } : {};
      const response = await campaignAPI.getAll(filters);
      setCampaigns(response.data.campaigns || []);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await utilityAPI.getCategories();
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const response = await recommendationAPI.getRecommendations(user._id);
      setRecommendations(response.data.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    }
  };

  const calculateProgress = (raised, goal) => {
    if (!goal) return 0;
    return Math.min((raised / goal) * 100, 100);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getPredictionColor = (prediction) => {
    if (!prediction?.success_probability) return 'gray';
    const prob = prediction.success_probability;
    if (prob >= 0.7) return 'green';
    if (prob >= 0.5) return 'yellow';
    return 'red';
  };

  const CampaignCard = ({ campaign }) => (
    <Link to={`/campaign/${campaign._id}`} className="card-hover">
      {/* Campaign Image */}
      <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
        {campaign.image_url ? (
          <img src={campaign.image_url} alt={campaign.title} className="w-full h-full object-cover" />
        ) : (
          <div className="text-6xl">🚀</div>
        )}
      </div>

      <div className="p-5">
        {/* Category Badge */}
        <div className="flex items-center justify-between mb-2">
          <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
            {campaign.category}
          </span>
          {campaign.prediction && (
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              getPredictionColor(campaign.prediction) === 'green' ? 'bg-green-100 text-green-700' :
              getPredictionColor(campaign.prediction) === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {Math.round(campaign.prediction.success_probability * 100)}% Success
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {campaign.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {campaign.description}
        </p>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-primary-600">
              {formatCurrency(campaign.raised || 0)}
            </span>
            <span className="text-gray-500">
              of {formatCurrency(campaign.goal)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${calculateProgress(campaign.raised, campaign.goal)}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="flex justify-between text-sm text-gray-500">
          <span>{campaign.investors?.length || 0} investors</span>
          <span>{campaign.duration} days left</span>
        </div>
      </div>
    </Link>
  );

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
          Explore Campaigns
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Discover innovative startups and fund the next big idea
        </p>
      </div>

      {/* Recommendations Section (for investors) */}
      {isAuthenticated() && user?.role === 'investor' && recommendations.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <span className="mr-2">⭐</span> Recommended for You
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.slice(0, 3).map((campaign) => (
              <div key={campaign._id} className="relative">
                <CampaignCard campaign={campaign} />
                {campaign.recommendation_reason && (
                  <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium">
                    {campaign.recommendation_reason}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-medium text-gray-700">Filter by:</span>
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !selectedCategory ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {categories.slice(0, 8).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Campaign Grid */}
      {campaigns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign._id} campaign={campaign} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No campaigns found</h3>
          <p className="text-gray-600 mb-6">
            {selectedCategory
              ? `No campaigns in the "${selectedCategory}" category yet.`
              : 'Be the first to create a campaign!'}
          </p>
          {isAuthenticated() && user?.role === 'startup' && (
            <Link to="/create-campaign" className="btn-primary">
              Create Campaign
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default CampaignList;
