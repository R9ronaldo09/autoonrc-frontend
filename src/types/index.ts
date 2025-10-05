/**
 * Base user interface representing a user in the system
 */
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: string;
}

/**
 * Company interface representing a company entity
 */
export interface Company {
  id: string;
  name: string;
  cif: string;
  address: string;
  phone: string;
  email: string;
  documentPath?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Login request payload interface
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Register request payload interface
 */
export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
}

/**
 * Authentication response interface
 */
export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

/**
 * Pagination metadata interface
 */
export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Companies API response interface
 */
export interface CompaniesResponse {
  message: string;
  data: Company[];
  pagination: PaginationMeta;
  filters?: {
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  };
}

export interface OCRValidation {
  isValid: boolean;
  errors: string[];
}

export interface OCRMetadata {
  confidence: number;
  pages: number;
  processingTime: number;
}

export interface OCRResponse {
  success: boolean;
  extractedData: Partial<Company>;
  validation: OCRValidation;
  metadata: OCRMetadata;
  rawText: string;
}

/**
 * Generic API error interface
 */
export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}