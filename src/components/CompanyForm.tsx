'use client';

import { useState, useRef, useEffect } from 'react';
import { Company, OCRResponse } from '@/types';
import { OCRScanButton } from './OCRScanButton';
import RawTextViewer from './RawTextViewer';

interface CompanyFormData {
  name: string;
  cif: string;
  address: string;
  phone: string;
  email: string;
}

interface CompanyFormProps {
  onSubmit: (data: CompanyFormData) => Promise<void>;
  initialData?: Company;
  isLoading?: boolean;
}

interface FormErrors {
  name?: string;
  cif?: string;
  address?: string;
  phone?: string;
  email?: string;
}

const CompanyForm = ({ onSubmit, initialData, isLoading = false }: CompanyFormProps) => {
  const [formData, setFormData] = useState<CompanyFormData>({
    name: initialData?.name || '',
    cif: initialData?.cif || '',
    address: initialData?.address || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [highlightedFields, setHighlightedFields] = useState<Set<keyof CompanyFormData>>(new Set());
  const [isOCRLoading, setIsOCRLoading] = useState(false);
  const [showRawText, setShowRawText] = useState(false);
  
  // Ref to track mounted state
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Handle OCR scan completion
  const handleScanComplete = (response: OCRResponse) => {
    if (!isMounted.current) return;

    setIsOCRLoading(false);
    setExtractedText(response.rawText);
    setShowRawText(true);
    
    // Track which fields were auto-filled
    const filledFields = new Set<keyof CompanyFormData>();
    
    // Update form data with extracted data
    setFormData(prev => {
      const newData = { ...prev };
      Object.entries(response.extractedData).forEach(([key, value]) => {
        if (value && !prev[key as keyof CompanyFormData]) {
          newData[key as keyof CompanyFormData] = value;
          filledFields.add(key as keyof CompanyFormData);
        }
      });
      return newData;
    });

    // Highlight auto-filled fields
    setHighlightedFields(filledFields);
    setTimeout(() => {
      if (isMounted.current) {
        setHighlightedFields(new Set());
      }
    }, 2000);
  };

  // Handle OCR scan error
  const handleScanError = (error: string) => {
    if (!isMounted.current) return;
    setIsOCRLoading(false);
    setOcrError(error);
    setTimeout(() => {
      if (isMounted.current) {
        setOcrError(null);
      }
    }, 5000);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    if (!formData.name) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // CIF validation
    if (!formData.cif) {
      newErrors.cif = 'CIF is required';
    } else if (!/^\d{2,10}$/.test(formData.cif)) {
      newErrors.cif = 'CIF must be between 2 and 10 digits';
    }

    // Email validation
    if (formData.email && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    // Phone validation (Romanian format)
    if (formData.phone && !/^(\+407|07)\d{8}$/.test(formData.phone)) {
      newErrors.phone = 'Invalid Romanian phone number format (07XXXXXXXX or +407XXXXXXXX)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm()) {
      await onSubmit(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleScanStart = () => {
    setIsOCRLoading(true);
    setOcrError(null);
    setShowRawText(false);
  };

  return (
    <div className="space-y-6">
      {/* OCR Section */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Document Scanner</h3>
          <OCRScanButton
            onScanComplete={handleScanComplete}
            onScanError={handleScanError}
            onScanStart={handleScanStart}
            isLoading={isOCRLoading}
          />
        </div>
        
        {ocrError && (
          <div className="mb-4 p-3 rounded bg-red-50 border border-red-200">
            <p className="text-sm text-red-600">{ocrError}</p>
          </div>
        )}

        {showRawText && (
          <RawTextViewer
            text={extractedText}
            onClose={() => setShowRawText(false)}
          />
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Company Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md shadow-sm ${
              errors.name
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                : highlightedFields.has('name')
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
            } sm:text-sm`}
            disabled={isLoading}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="cif" className="block text-sm font-medium text-gray-700">
            CIF *
          </label>
          <input
            type="text"
            id="cif"
            name="cif"
            value={formData.cif}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md shadow-sm ${
              errors.cif
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                : highlightedFields.has('cif')
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
            } sm:text-sm`}
            disabled={isLoading}
          />
          {errors.cif && (
            <p className="mt-1 text-sm text-red-600">{errors.cif}</p>
          )}
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">
            Address
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md shadow-sm ${
              highlightedFields.has('address')
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
            } sm:text-sm`}
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
            Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="07XXXXXXXX"
            className={`mt-1 block w-full rounded-md shadow-sm ${
              errors.phone
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                : highlightedFields.has('phone')
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
            } sm:text-sm`}
            disabled={isLoading}
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md shadow-sm ${
              errors.email
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                : highlightedFields.has('email')
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
            } sm:text-sm`}
            disabled={isLoading}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
          )}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                Saving...
              </>
            ) : (
              'Save'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompanyForm;