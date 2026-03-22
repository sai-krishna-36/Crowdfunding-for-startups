/**
 * API Service
 * ===========
 * Axios configuration and API endpoints for the crowdfunding platform.
 */

import axios from 'axios';

// API Base URL
const API_BASE_URL = 'http://localhost:5000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// AUTHENTICATION APIs
// ============================================================

export const authAPI = {
  /**
   * Register a new user
   * @param {Object} userData - { name, email, password, role }
   */
  register: (userData) => api.post('/register', userData),

  /**
   * Login user
   * @param {Object} credentials - { email, password }
   */
  login: (credentials) => api.post('/login', credentials),
};

// ============================================================
// CAMPAIGN APIs
// ============================================================

export const campaignAPI = {
  /**
   * Get all campaigns
   * @param {Object} filters - { category, status }
   */
  getAll: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/campaigns${params ? `?${params}` : ''}`);
  },

  /**
   * Get single campaign by ID
   * @param {string} id - Campaign ID
   */
  getById: (id) => api.get(`/campaign/${id}`),

  /**
   * Create a new campaign
   * @param {Object} campaignData - Campaign details
   */
  create: (campaignData) => api.post('/create-campaign', campaignData),
};

// ============================================================
// INVESTMENT APIs
// ============================================================

export const investmentAPI = {
  /**
   * Make an investment
   * @param {Object} investmentData - { campaign_id, investor_id, amount }
   */
  invest: (investmentData) => api.post('/invest', investmentData),

  /**
   * Get transactions/investments
   * @param {Object} filters - { investor_id, campaign_id }
   */
  getTransactions: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/transactions${params ? `?${params}` : ''}`);
  },
};

// ============================================================
// PREDICTION APIs
// ============================================================

export const predictionAPI = {
  /**
   * Get campaign success prediction
   * @param {Object} campaignData - { goal, category, country, duration }
   */
  predict: (campaignData) => api.post('/predict', campaignData),
};

// ============================================================
// RECOMMENDATION APIs
// ============================================================

export const recommendationAPI = {
  /**
   * Get personalized recommendations for a user
   * @param {string} userId - User ID
   */
  getRecommendations: (userId) => api.get(`/recommendations/${userId}`),
};

// ============================================================
// USER APIs
// ============================================================

export const userAPI = {
  /**
   * Get user profile
   * @param {string} userId - User ID
   */
  getProfile: (userId) => api.get(`/user/${userId}`),
};

// ============================================================
// UTILITY APIs
// ============================================================

export const utilityAPI = {
  /**
   * Get available categories
   */
  getCategories: () => api.get('/categories'),

  /**
   * Check API health
   */
  healthCheck: () => api.get('/health'),

  /**
   * Validate blockchain
   */
  validateBlockchain: () => api.get('/blockchain/validate'),
};

export default api;
