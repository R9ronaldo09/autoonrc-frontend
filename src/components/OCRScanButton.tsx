'use client';

import { useRef } from 'react';
import { DocumentIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import { OCRResponse } from '@/types';
import api from '@/lib/api';

interface OCRScanButtonProps {
  onScanComplete: (response: OCRResponse) => void;
  onScanError: (error: string) => void;
  onScanStart: () => void;
  isLoading: boolean;
}

export const OCRScanButton: React.FC<OCRScanButtonProps> = ({
  onScanComplete,
  onScanError,
  onScanStart,
  isLoading,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    // Check file type
    if (file.type !== 'application/pdf') {
      onScanError('Please select a valid PDF file');
      return false;
    }

    // Check file size (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      onScanError('File size must be less than 10MB');
      return false;
    }

    return true;
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!validateFile(file)) {
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    onScanStart();

    try {
      const formData = new FormData();
      formData.append('document', file);

      const response = await api.post<OCRResponse>('/api/scan/scan-document', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 second timeout
      });

      onScanComplete(response.data);
    } catch (error) {
      if (error instanceof Error) {
        onScanError(error.message);
      } else if (axios.isAxiosError(error)) {
        onScanError(
          error.response?.data?.message ||
          'Failed to process document. Please try again.'
        );
      } else {
        onScanError('An unexpected error occurred');
      }
    } finally {
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleFileSelect}
        disabled={isLoading}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isLoading}
        className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-700"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Scanning document... This may take 30-60 seconds
          </>
        ) : (
          <>
            <DocumentIcon className="-ml-1 mr-2 h-5 w-5 text-gray-700" />
            Scan PDF to extract data
          </>
        )}
      </button>
    </div>
  );
};

export default OCRScanButton;