/**
 * Investment Page
 * ===============
 * Page for investors to make investments in campaigns.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { campaignAPI, investmentAPI } from '../api';
import { useAuth } from '../context/AuthContext';

function Investment() {
  const { campaignId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchCampaign();
  }, [campaignId]);

  const fetchCampaign = async () => {
    try {
      const response = await campaignAPI.getById(campaignId);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess(null);

    const investmentAmount = parseFloat(amount);

    if (isNaN(investmentAmount) || investmentAmount <= 0) {
      setError('Please enter a valid investment amount');
      setSubmitting(false);
      return;
    }

    if (investmentAmount < 10) {
      setError('Minimum investment amount is $10');
      setSubmitting(false);
      return;
    }

    try {
      const response = await investmentAPI.invest({
        campaign_id: campaignId,
        investor_id: user._id,
        amount: investmentAmount,
      });

      setSuccess({
        message: 'Investment successful!',
        transactionHash: response.data.transaction_hash,
        blockIndex: response.data.block_index,
        amount: investmentAmount,
      });

      // Refresh campaign data
      fetchCampaign();
    } catch (err) {
      setError(err.response?.data?.error || 'Investment failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickAmounts = [50, 100, 250, 500, 1000];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Campaign Not Found</h2>
          <Link to="/campaigns" className="btn-primary">
            Browse Campaigns
          </Link>
        </div>
      </div>
    );
  }

  const progress = calculateProgress(campaign.raised, campaign.goal);
  const remaining = campaign.goal - campaign.raised;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Success Message */}
      {success && (
        <div className="card p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 mb-6">
          <div className="text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-green-700 mb-2">
              Investment Successful!
            </h2>
            <p className="text-green-600 mb-4">
              You have invested {formatCurrency(success.amount)} in this campaign.
            </p>
            
            <div className="bg-white rounded-lg p-4 mb-4">
              <h4 className="text-sm font-medium text-gray-600 mb-2">Blockchain Transaction</h4>
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="font-mono text-xs text-gray-700">
                  Block #{success.blockIndex}: {success.transactionHash.slice(0, 16)}...
                </span>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link to={`/campaign/${campaignId}`} className="btn-primary">
                View Campaign
              </Link>
              <Link to="/dashboard" className="btn-secondary">
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}

      {!success && (
        <>
          {/* Campaign Summary */}
          <div className="card p-6 mb-6">
            <div className="flex items-start space-x-4">
              <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-3xl">🚀</span>
              </div>
              <div className="flex-grow">
                <h2 className="text-xl font-bold text-gray-800 mb-1">{campaign.title}</h2>
                <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                  {campaign.category}
                </span>
                
                <div className="mt-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-primary-600">
                      {formatCurrency(campaign.raised)} raised
                    </span>
                    <span className="text-gray-500">
                      of {formatCurrency(campaign.goal)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatCurrency(Math.max(remaining, 0))} to go
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Investment Form */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Make an Investment</h3>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Quick Amount Buttons */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Quick select
                </label>
                <div className="flex flex-wrap gap-2">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt.toString())}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        amount === amt.toString()
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Amount Input */}
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                  Investment Amount ($)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                    $
                  </span>
                  <input
                    type="number"
                    id="amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-field pl-8 text-2xl font-bold"
                    placeholder="0"
                    min="10"
                    step="1"
                    required
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">Minimum investment: $10</p>
              </div>

              {/* Investment Summary */}
              {amount && parseFloat(amount) >= 10 && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Investment Amount</span>
                    <span className="font-medium">{formatCurrency(parseFloat(amount))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Platform Fee (0%)</span>
                    <span className="font-medium">$0</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between">
                    <span className="font-medium">Total</span>
                    <span className="font-bold text-primary-600">{formatCurrency(parseFloat(amount))}</span>
                  </div>
                </div>
              )}

              {/* Blockchain Notice */}
              <div className="bg-green-50 rounded-lg p-4 flex items-start space-x-3">
                <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <h4 className="font-medium text-green-800">Blockchain Secured</h4>
                  <p className="text-sm text-green-700">
                    Your investment will be recorded on our blockchain for transparent and immutable record-keeping.
                  </p>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || !amount || parseFloat(amount) < 10}
                className="btn-success w-full text-lg py-3 flex items-center justify-center"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing Investment...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Confirm Investment
                  </>
                )}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

export default Investment;
