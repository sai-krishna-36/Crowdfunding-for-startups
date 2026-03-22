/**
 * Home Page
 * =========
 * Landing page showcasing the crowdfunding platform features.
 */

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Fuel Innovation with
              <span className="block text-primary-200">Blockchain-Secured Crowdfunding</span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Connect startups with investors on a transparent, secure platform powered by AI predictions and blockchain technology.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/campaigns" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors">
                Browse Campaigns
              </Link>
              {!isAuthenticated() && (
                <Link to="/register" className="bg-primary-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-400 transition-colors border border-primary-400">
                  Get Started
                </Link>
              )}
              {isAuthenticated() && user?.role === 'startup' && (
                <Link to="/create-campaign" className="bg-primary-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-400 transition-colors border border-primary-400">
                  Create Campaign
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We combine the latest technologies to create a secure and intelligent crowdfunding experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Blockchain Feature */}
            <div className="card p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Blockchain Security</h3>
              <p className="text-gray-600">
                Every investment transaction is recorded on our immutable blockchain, ensuring complete transparency and security.
              </p>
            </div>

            {/* AI Feature */}
            <div className="card p-8 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">AI Predictions</h3>
              <p className="text-gray-600">
                Our machine learning models analyze campaign data to predict success probability, helping you make informed decisions.
              </p>
            </div>

            {/* Smart Recommendations */}
            <div className="card p-8 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Smart Recommendations</h3>
              <p className="text-gray-600">
                Get personalized campaign recommendations based on your investment history and preferences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Simple steps to start funding or creating campaigns
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* For Startups */}
            <div className="bg-white rounded-xl p-8 shadow-md">
              <h3 className="text-2xl font-bold text-primary-600 mb-6 flex items-center">
                <span className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                  🚀
                </span>
                For Startups
              </h3>
              <ol className="space-y-4">
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">1</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Register as Startup</h4>
                    <p className="text-gray-600 text-sm">Create your account and verify your identity</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">2</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Create Campaign</h4>
                    <p className="text-gray-600 text-sm">Set your funding goal, deadline, and tell your story</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">3</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Get AI Prediction</h4>
                    <p className="text-gray-600 text-sm">Our AI predicts your campaign's success probability</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">4</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Receive Funding</h4>
                    <p className="text-gray-600 text-sm">Watch investments come in with blockchain verification</p>
                  </div>
                </li>
              </ol>
            </div>

            {/* For Investors */}
            <div className="bg-white rounded-xl p-8 shadow-md">
              <h3 className="text-2xl font-bold text-green-600 mb-6 flex items-center">
                <span className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                  💰
                </span>
                For Investors
              </h3>
              <ol className="space-y-4">
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">1</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Register as Investor</h4>
                    <p className="text-gray-600 text-sm">Create your investor account</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">2</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Browse Campaigns</h4>
                    <p className="text-gray-600 text-sm">Explore campaigns with AI success predictions</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">3</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Get Recommendations</h4>
                    <p className="text-gray-600 text-sm">Receive personalized campaign suggestions</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">4</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Invest Securely</h4>
                    <p className="text-gray-600 text-sm">Each transaction is recorded on the blockchain</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Transform Your Ideas into Reality?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of startups and investors on our secure platform.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/register" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors">
              Create Account
            </Link>
            <Link to="/campaigns" className="bg-primary-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-400 transition-colors border border-primary-400">
              Explore Campaigns
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
