'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface RawTextViewerProps {
  text: string;
  onClose: () => void;
}

const RawTextViewer = ({ text, onClose }: RawTextViewerProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="mt-4 bg-gray-50 rounded-md p-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          {isExpanded ? (
            <ChevronUpIcon className="h-5 w-5 mr-1" />
          ) : (
            <ChevronDownIcon className="h-5 w-5 mr-1" />
          )}
          View Raw Extracted Text
        </button>
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-500"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
      
      {isExpanded && (
        <div className="mt-2">
          <p className="text-xs text-gray-500 mb-2">
            Review extracted text to verify accuracy. Edit form fields as needed.
          </p>
          <textarea
            readOnly
            value={text}
            className="w-full h-32 p-2 text-sm font-mono border border-gray-300 rounded-md bg-gray-50"
            style={{ resize: 'vertical' }}
          />
        </div>
      )}
    </div>
  );
};

export default RawTextViewer;