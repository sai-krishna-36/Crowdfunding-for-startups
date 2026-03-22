/**
 * Footer Component
 * ================
 * Site footer with links and copyright information.
 */

import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-xl font-bold">CrowdFund</span>
            </div>
            <p className="text-gray-400 mb-4">
              A secure crowdfunding platform powered by blockchain technology and AI predictions.
              Connect startups with investors and make funding transparent.
            </p>
            <div className="flex space-x-4">
              <span className="px-3 py-1 bg-green-600 text-white text-xs rounded-full">
                Blockchain Secured
              </span>
              <span className="px-3 py-1 bg-blue-600 text-white text-xs rounded-full">
                AI Powered
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/campaigns" className="text-gray-400 hover:text-white transition-colors">
                  Browse Campaigns
                </Link>
              </li>
              <li>
                <Link to="/create-campaign" className="text-gray-400 hover:text-white transition-colors">
                  Start a Campaign
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-gray-400 hover:text-white transition-colors">
                  Join Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Technology Stack</h3>
            <ul className="space-y-2 text-gray-400">
              <li>React + Vite</li>
              <li>Flask Backend</li>
              <li>MongoDB Database</li>
              <li>Scikit-Learn ML</li>
              <li>Custom Blockchain</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2026 CrowdFund. Final Year Engineering Project.</p>
          <p className="text-sm mt-2">Crowdfunding using Blockchain for Startups and Investors</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
