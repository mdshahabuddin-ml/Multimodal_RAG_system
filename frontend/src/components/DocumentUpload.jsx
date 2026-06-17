/**
 * Document Upload component
 */
import React, { useState } from 'react';
import { FaFileUpload, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

function DocumentUpload({ onUploadComplete }) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploadStatus, setUploadStatus] = useState({});

  const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'text/plain', 'text/markdown'];
  const maxSize = 50 * 1024 * 1024; // 50MB

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
  };

  const handleFiles = (selectedFiles) => {
    const validFiles = selectedFiles.filter((file) => {
      if (!allowedTypes.includes(file.type)) {
        setUploadStatus((prev) => ({
          ...prev,
          [file.name]: { status: 'error', message: 'Unsupported file type' }
        }));
        return false;
      }
      if (file.size > maxSize) {
        setUploadStatus((prev) => ({
          ...prev,
          [file.name]: { status: 'error', message: 'File too large (max 50MB)' }
        }));
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      setFiles((prev) => [...prev, ...validFiles]);
      uploadFiles(validFiles);
    }
  };

  const uploadFiles = async (filesToUpload) => {
    for (const file of filesToUpload) {
      setUploadStatus((prev) => ({
        ...prev,
        [file.name]: { status: 'uploading', message: 'Uploading...' }
      }));

      // Simulate upload
      setTimeout(() => {
        setUploadStatus((prev) => ({
          ...prev,
          [file.name]: { status: 'success', message: 'Uploaded successfully' }
        }));
      }, 2000);
    }
  };

  const removeFile = (fileName) => {
    setFiles((prev) => prev.filter((f) => f.name !== fileName));
    setUploadStatus((prev) => {
      const newStatus = { ...prev };
      delete newStatus[fileName];
      return newStatus;
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload Documents</h2>

      {/* Drag and Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        }`}
      >
        <FaFileUpload size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Drop your files here or click to browse
        </h3>
        <p className="text-gray-600 mb-4">
          Supported formats: PDF, PNG, JPG, TXT, MD (Max 50MB per file)
        </p>
        <label className="inline-block">
          <input
            type="file"
            multiple
            onChange={handleFileSelect}
            accept=".pdf,.png,.jpg,.jpeg,.txt,.md"
            className="hidden"
          />
          <span className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 cursor-pointer">
            Select Files
          </span>
        </label>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Uploading Files ({files.length})
          </h3>
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.name}
                className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center space-x-3 flex-1">
                  <FaFileUpload size={20} className="text-gray-400" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 truncate">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {uploadStatus[file.name] && (
                    <div className="flex items-center space-x-2">
                      {uploadStatus[file.name].status === 'success' && (
                        <>
                          <FaCheckCircle size={20} className="text-green-500" />
                          <span className="text-sm text-green-600">
                            {uploadStatus[file.name].message}
                          </span>
                        </>
                      )}
                      {uploadStatus[file.name].status === 'error' && (
                        <>
                          <FaExclamationCircle size={20} className="text-red-500" />
                          <span className="text-sm text-red-600">
                            {uploadStatus[file.name].message}
                          </span>
                        </>
                      )}
                      {uploadStatus[file.name].status === 'uploading' && (
                        <>
                          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-sm text-blue-600">
                            {uploadStatus[file.name].message}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                  {uploadStatus[file.name]?.status === 'success' && (
                    <button
                      onClick={() => removeFile(file.name)}
                      className="text-red-600 hover:text-red-800"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DocumentUpload;
