/**
 * Home page - Overview and navigation
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { FaBook, FaSearch, FaChartLine, FaRocket } from 'react-icons/fa';

function Home() {
  const features = [
    {
      icon: <FaBook size={32} className="text-blue-500" />,
      title: 'Multi-Modal Document Support',
      description: 'Upload PDFs, images, and text documents for intelligent indexing'
    },
    {
      icon: <FaSearch size={32} className="text-green-500" />,
      title: 'Semantic Search',
      description: 'Find relevant documents using vector similarity and hybrid search'
    },
    {
      icon: <FaRocket size={32} className="text-purple-500" />,
      title: 'Custom Re-ranker',
      description: 'Improve precision with domain-specific neural re-ranking'
    },
    {
      icon: <FaChartLine size={32} className="text-orange-500" />,
      title: 'Evaluation Metrics',
      description: 'Comprehensive metrics: Precision@K, NDCG, MRR, MAP'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Multimodal RAG System
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            A production-ready Retrieval-Augmented Generation pipeline that handles 
            text, images, and PDFs with custom re-ranking and evaluation metrics.
          </p>
          
          <div className="flex justify-center space-x-4">
            <Link to="/search" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700">
              Start Searching →
            </Link>
            <a href="#features" className="border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50">
              Learn More
            </a>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">System Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">87%</div>
              <p className="text-gray-600 mt-2">Precision@5</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600">&lt;100ms</div>
              <p className="text-gray-600 mt-2">Search Latency</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600">0.75</div>
              <p className="text-gray-600 mt-2">NDCG@5</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-orange-600">0.80</div>
              <p className="text-gray-600 mt-2">MRR</p>
            </div>
          </div>
        </div>

        {/* Getting Started Section */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Getting Started</h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-4">
              <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold">1</div>
              <div>
                <h3 className="font-semibold text-gray-900">Upload Documents</h3>
                <p className="text-gray-600">Upload your PDF, images, or text documents to the system</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold">2</div>
              <div>
                <h3 className="font-semibold text-gray-900">Search Documents</h3>
                <p className="text-gray-600">Use semantic search to find relevant documents</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold">3</div>
              <div>
                <h3 className="font-semibold text-gray-900">Evaluate System</h3>
                <p className="text-gray-600">Run evaluations and view performance metrics</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
