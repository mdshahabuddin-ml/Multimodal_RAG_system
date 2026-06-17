/**
 * Result Card component - Displays a single search result
 */
import React from 'react';
import { FaFileAlt, FaImage, FaFileText } from 'react-icons/fa';

function ResultCard({ result }) {
  // Determine file icon based on source
  const getFileIcon = (sourceFile) => {
    if (sourceFile.endsWith('.pdf')) return <FaFileAlt className="text-red-500" />;
    if (sourceFile.match(/\.(png|jpg|jpeg|gif)$/i)) return <FaImage className="text-blue-500" />;
    return <FaFileText className="text-gray-500" />;
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
      {/* Header with Rank and Source */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-semibold text-sm">
            {result.rank}
          </span>
          <div className="flex items-center space-x-2">
            {getFileIcon(result.source_file)}
            <span className="text-sm font-semibold text-gray-700">{result.source_file}</span>
            {result.page_number && (
              <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                Page {result.page_number}
              </span>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold text-gray-700">Relevance</div>
          <div className="flex items-center">
            <div className="w-20 h-2 bg-gray-300 rounded-full mr-2">
              <div
                className="h-2 bg-green-500 rounded-full"
                style={{ width: `${result.relevance_score * 100}%` }}
              ></div>
            </div>
            <span className="text-lg font-bold text-green-600">
              {(result.relevance_score * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        <p className="text-gray-700 line-clamp-3">
          {result.chunk_text}
        </p>
      </div>

      {/* Footer with Actions */}
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500">
          Document ID: {result.document_id}
        </span>
        <div className="space-x-2">
          <button className="px-3 py-1 text-sm bg-blue-100 text-blue-600 rounded hover:bg-blue-200">
            View
          </button>
          <button className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResultCard;
