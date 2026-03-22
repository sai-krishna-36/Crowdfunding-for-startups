/**
 * Dashboard Page
 * ==============
 * User dashboard showing campaigns, investments, and statistics.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI, investmentAPI, recommendationAPI } from '../api';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch user profile
      const profileRes = await userAPI.getProfile(user._id);
      setProfile(profileRes.data.user);

      // Fetch transactions
      const txRes = await investmentAPI.getTransactions({ investor_id: user._id });
      setTransactions(txRes.data.transactions || []);

      // Fetch recommendations for investors
      if (user.role === 'investor') {
        const recRes = await recommendationAPI.getRecommendations(user._id);
        setRecommendations(recRes.data.recommendations || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  const stats = profile?.statistics || {};
  const campaigns = profile?.campaigns || [];
  const investments = profile?.investments || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back, {user.name}!
        </h1>
        <p className="text-gray-600">
          {user.role === 'startup' 
            ? 'Manage your campaigns and track your funding progress.'
            : 'Track your investments and discover new opportunities.'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {user.role === 'investor' ? (
          <>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Invested</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {formatCurrency(stats.total_invested)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Investments Made</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.total_investments || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">📊</span>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Campaigns Backed</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {investments.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">🎯</span>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Blockchain Txns</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {transactions.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">🔗</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Raised</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {formatCurrency(stats.total_raised)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Active Campaigns</p>
                  <p className="text-2xl font-bold text-green-600">
                    {campaigns.filter(c => c.status === 'active').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">🚀</span>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Campaigns</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {stats.campaigns_created || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">📋</span>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Investors</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {campaigns.reduce((sum, c) => sum + (c.investors?.length || 0), 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">👥</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Startup: My Campaigns */}
          {user.role === 'startup' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">My Campaigns</h2>
                <Link to="/create-campaign" className="btn-primary text-sm">
                  + New Campaign
                </Link>
              </div>

              {campaigns.length > 0 ? (
                <div className="space-y-4">
                  {campaigns.map((campaign) => (
                    <Link
                      key={campaign._id}
                      to={`/campaign/${campaign._id}`}
                      className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-800">{campaign.title}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          campaign.status === 'active' ? 'bg-green-100 text-green-700' :
                          campaign.status === 'funded' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {campaign.status}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${calculateProgress(campaign.raised, campaign.goal)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>{formatCurrency(campaign.raised)} raised</span>
                        <span>of {formatCurrency(campaign.goal)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🚀</div>
                  <p className="text-gray-600 mb-4">You haven't created any campaigns yet</p>
                  <Link to="/create-campaign" className="btn-primary">
                    Create Your First Campaign
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Investor: My Investments */}
          {user.role === 'investor' && (
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">My Investments</h2>

              {investments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-2 font-medium text-gray-600">Campaign</th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">Amount</th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">Date</th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">Tx Hash</th>
                      </tr>
                    </thead>
                    <tbody>
                      {investments.map((inv, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-2">
                            <Link 
                              to={`/campaign/${inv.campaign_id}`}
                              className="text-primary-600 hover:text-primary-700"
                            >
                              {inv.campaign_id?.slice(0, 8)}...
                            </Link>
                          </td>
                          <td className="py-3 px-2 font-medium">{formatCurrency(inv.amount)}</td>
                          <td className="py-3 px-2 text-gray-500">
                            {new Date(inv.timestamp).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-2">
                            <span className="font-mono text-xs text-gray-500">
                              {truncateHash(inv.transaction_hash)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">💼</div>
                  <p className="text-gray-600 mb-4">You haven't made any investments yet</p>
                  <Link to="/campaigns" className="btn-primary">
                    Browse Campaigns
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Blockchain Transactions */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Blockchain Transactions
            </h2>

            {transactions.length > 1 ? (
              <div className="space-y-3">
                {transactions.slice(1, 6).map((tx, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600 font-bold text-sm">#{tx.index}</span>
                      </div>
                      <div>
                        <p className="font-mono text-xs text-gray-600">{truncateHash(tx.hash)}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(tx.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-gray-800">
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                <p>No transactions recorded yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <div className="card p-6">
            <div className="text-center mb-4">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-3xl">{user.role === 'startup' ? '🚀' : '💼'}</span>
              </div>
              <h3 className="font-bold text-gray-800">{user.name}</h3>
              <p className="text-gray-500 text-sm">{user.email}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                {user.role}
              </span>
            </div>
          </div>

          {/* Recommendations for Investors */}
          {user.role === 'investor' && recommendations.length > 0 && (
            <div className="card p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                <span className="mr-2">⭐</span> Recommended For You
              </h3>
              <div className="space-y-3">
                {recommendations.slice(0, 3).map((campaign) => (
                  <Link
                    key={campaign._id}
                    to={`/campaign/${campaign._id}`}
                    className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <h4 className="font-medium text-gray-800 text-sm line-clamp-1">
                      {campaign.title}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {campaign.category} • {formatCurrency(campaign.goal)}
                    </p>
                  </Link>
                ))}
              </div>
              <Link
                to="/campaigns"
                className="block text-center text-primary-600 text-sm font-medium mt-4 hover:text-primary-700"
              >
                View All Campaigns →
              </Link>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {user.role === 'startup' ? (
                <>
                  <Link
                    to="/create-campaign"
                    className="block w-full p-3 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors text-center font-medium"
                  >
                    Create New Campaign
                  </Link>
                  <Link
                    to="/campaigns"
                    className="block w-full p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-center font-medium"
                  >
                    Browse Other Campaigns
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/campaigns"
                    className="block w-full p-3 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors text-center font-medium"
                  >
                    Find Campaigns to Invest
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
