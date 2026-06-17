/**
 * Navigation component for the application
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaChartBar, FaHome } from 'react-icons/fa';

function Navigation() {
  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 font-bold text-xl text-blue-600">
            <span>🚀</span>
            <span>Multimodal RAG</span>
          </Link>
          
          <div className="flex space-x-6">
            <Link to="/" className="flex items-center space-x-1 text-gray-700 hover:text-blue-600">
              <FaHome size={18} />
              <span>Home</span>
            </Link>
            <Link to="/search" className="flex items-center space-x-1 text-gray-700 hover:text-blue-600">
              <FaSearch size={18} />
              <span>Search</span>
            </Link>
            <Link to="/evaluation" className="flex items-center space-x-1 text-gray-700 hover:text-blue-600">
              <FaChartBar size={18} />
              <span>Evaluation</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
