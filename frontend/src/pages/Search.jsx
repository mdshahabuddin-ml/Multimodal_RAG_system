/**
 * Search page - Document search interface
 */
import React, { useState } from 'react';
import { FaSearch, FaFileUpload, FaSpinner } from 'react-icons/fa';
import SearchBar from '../components/SearchBar';
import ResultCard from '../components/ResultCard';
import DocumentUpload from '../components/DocumentUpload';

function Search() {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('semantic'); // semantic, hybrid, reranked

  const handleSearch = async (query) => {
    setSearchQuery(query);
    setIsLoading(true);
    try {
      // TODO: Call API endpoint
      // For now, mock response
      setTimeout(() => {
        setResults([
          {
            rank: 1,
            chunk_text: 'Sample result text about the topic...',
            relevance_score: 0.92,
            document_id: 'doc-1',
            source_file: 'sample.pdf',
            page_number: 1
          },
          {
            rank: 2,
            chunk_text: 'Another relevant result...',
            relevance_score: 0.87,
            document_id: 'doc-2',
            source_file: 'document.txt',
            page_number: null
          },
          {
            rank: 3,
            chunk_text: 'Third result with good relevance...',
            relevance_score: 0.79,
            document_id: 'doc-3',
            source_file: 'image-text.png',
            page_number: null
          }
        ]);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Search error:', error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Search Documents</h1>
          <p className="text-gray-600">Find relevant documents using semantic search across your uploaded collection</p>
        </div>

        {/* Search Controls */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-4">Search Type</label>
            <div className="flex space-x-4">
              {[
                { value: 'semantic', label: 'Semantic Search', desc: 'Vector-based similarity' },
                { value: 'hybrid', label: 'Hybrid Search', desc: 'Vector + Keyword' },
                { value: 'reranked', label: 'With Re-ranking', desc: 'Higher precision' }
              ].map((option) => (
                <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="searchType"
                    value={option.value}
                    checked={searchType === option.value}
                    onChange={(e) => setSearchType(e.target.value)}
                    className="w-4 h-4"
                  />
                  <div>
                    <span className="font-semibold text-gray-700">{option.label}</span>
                    <p className="text-xs text-gray-500">{option.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <SearchBar onSearch={handleSearch} />

          <div className="mt-6 text-right">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="inline-flex items-center space-x-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              <FaFileUpload size={18} />
              <span>Upload Documents</span>
            </button>
          </div>
        </div>

        {/* Upload Section */}
        {showUpload && (
          <div className="mb-8">
            <DocumentUpload onUploadComplete={() => setShowUpload(false)} />
          </div>
        )}

        {/* Results Section */}
        {(isLoading || results.length > 0) && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <FaSpinner className="animate-spin text-blue-600" size={32} />
                <span className="ml-4 text-gray-600">Searching documents...</span>
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Results for "{searchQuery}" ({results.length} found)
                </h2>
                <div className="space-y-4">
                  {results.map((result) => (
                    <ResultCard key={result.rank} result={result} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && results.length === 0 && searchQuery === '' && (
          <div className="text-center py-12">
            <FaSearch size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-500 mb-2">Ready to search</h3>
            <p className="text-gray-400">Enter a query above to search your documents</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Search;
