'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  PencilIcon,
  TrashIcon,
  DocumentArrowDownIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import api from '@/lib/api';
import { isAuthenticated, removeToken } from '@/lib/auth';
import { Company, CompaniesResponse, PaginationMeta } from '@/types';
import Modal from '@/components/Modal';
import SearchBar from '@/components/SearchBar';
import Pagination from '@/components/Pagination';
import CompanyForm from '@/components/CompanyForm';
import Toast, { ToastType } from '@/components/Toast';

interface SortOption {
  label: string;
  value: string;
  order: 'asc' | 'desc';
}

const sortOptions: SortOption[] = [
  { label: 'Name A-Z', value: 'name', order: 'asc' },
  { label: 'Name Z-A', value: 'name', order: 'desc' },
  { label: 'Newest', value: 'createdAt', order: 'desc' },
  { label: 'Oldest', value: 'createdAt', order: 'asc' },
];

const DashboardPage = () => {
  const router = useRouter();

  // State
  const [companies, setCompanies] = useState<Company[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSort, setSelectedSort] = useState<SortOption>(sortOptions[0]);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [toast, setToast] = useState<{ show: boolean; message: string; type: ToastType }>({ 
    show: false, 
    message: '', 
    type: 'success' 
  });

  // Show toast message
  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({ show: true, message, type });
  }, []);

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login');
    }
  }, [router]);

  // Fetch companies
  const fetchCompanies = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get<CompaniesResponse>('/api/companies', {
        params: {
          page: pagination.currentPage,
          limit: pagination.itemsPerPage,
          search,
          sortBy: selectedSort.value,
          sortOrder: selectedSort.order,
        },
      });
      setCompanies(response.data.data);
      setPagination(response.data.pagination);
    } catch (_) {
      showToast('Failed to fetch companies', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.currentPage, pagination.itemsPerPage, search, selectedSort.value, selectedSort.order, setIsLoading, showToast]);

  useEffect(() => {
    fetchCompanies();
  }, [pagination.currentPage, pagination.itemsPerPage, search, selectedSort.value, selectedSort.order, fetchCompanies]);

  interface CompanyFormData {
    name: string;
    cif: string;
    address: string;
    phone: string;
    email: string;
    documentPath?: string;
  }

  // Handle company creation/update
  const handleSubmitCompany = async (formData: CompanyFormData) => {
    try {
      if (selectedCompany) {
        await api.put(`/api/companies/${selectedCompany.id}`, formData);
        showToast('Company updated successfully', 'success');
      } else {
        await api.post('/api/companies', formData);
        showToast('Company created successfully', 'success');
      }
      setModalOpen(false);
      fetchCompanies();
    } catch (error) {
      if (error instanceof Error) {
        showToast(error.message, 'error');
      } else {
        showToast('Failed to save company', 'error');
      }
    }
  };

  // Handle company deletion
  const handleDeleteCompany = async () => {
    if (!selectedCompany) return;

    try {
      await api.delete(`/api/companies/${selectedCompany.id}`);
      showToast('Company deleted successfully', 'success');
      setDeleteModalOpen(false);
      fetchCompanies();
    } catch (error) {
      if (error instanceof Error) {
        showToast(error.message, 'error');
      } else {
        showToast('Failed to delete company', 'error');
      }
    }
  };

  // Handle document download
  const handleDownloadDocument = async (filename: string) => {
    try {
      window.open(`${process.env.NEXT_PUBLIC_API_URL}/api/upload/document/${filename}`, '_blank');
    } catch (_) {
      showToast('Failed to download document', 'error');
    }
  };

  // Handle logout
  const handleLogout = () => {
    removeToken();
    router.replace('/login');
  };

  // Error handler complete

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex">
              <div className="flex flex-shrink-0 items-center">
                <h1 className="text-xl font-bold text-gray-900">AutoONRC Dashboard</h1>
              </div>
            </div>
            <div className="flex items-center">
              <button
                onClick={handleLogout}
                className="ml-4 inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="md:flex md:items-center md:justify-between mb-6">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
              Companies
            </h2>
          </div>
          <div className="mt-4 flex md:ml-4 md:mt-0">
            <button
              onClick={() => {
                setSelectedCompany(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
              Add New Company
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 grid gap-4 md:flex md:items-center md:justify-between">
          <SearchBar
            onSearch={setSearch}
            placeholder="Search by name, CIF, or email..."
          />
          <select
            value={`${selectedSort.value}-${selectedSort.order}`}
            onChange={(e) => {
              const option = sortOptions.find(
                opt => `${opt.value}-${opt.order}` === e.target.value
              );
              if (option) setSelectedSort(option);
            }}
            className="mt-2 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 md:mt-0 md:w-auto"
          >
            {sortOptions.map((option) => (
              <option key={`${option.value}-${option.order}`} value={`${option.value}-${option.order}`}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Companies List */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
          ) : companies.length === 0 ? (
            <div className="text-center py-12">
              <p className="mt-1 text-sm text-gray-500">
                No companies found. Create your first company!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CIF
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {companies.map((company) => (
                    <tr key={company.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {company.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {company.cif}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {company.address}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>{company.phone}</div>
                        <div>{company.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-3">
                          <button
                            onClick={() => {
                              setSelectedCompany(company);
                              setModalOpen(true);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <PencilIcon className="h-5 w-5" aria-hidden="true" />
                          </button>
                          {company.documentPath && (
                            <button
                              onClick={() => handleDownloadDocument(company.documentPath!)}
                              className="text-gray-600 hover:text-gray-900"
                            >
                              <DocumentArrowDownIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setSelectedCompany(company);
                              setDeleteModalOpen(true);
                            }}
                            className="text-red-600 hover:text-red-900"
                          >
                            <TrashIcon className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!isLoading && companies.length > 0 && (
            <Pagination
              pagination={pagination}
              onPageChange={(page) => setPagination(prev => ({ ...prev, currentPage: page }))}
              onLimitChange={(limit) => setPagination(prev => ({ ...prev, itemsPerPage: limit, currentPage: 1 }))}
            />
          )}
        </div>
      </main>

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedCompany ? 'Edit Company' : 'Add New Company'}
      >
        <CompanyForm
          onSubmit={handleSubmitCompany}
          initialData={selectedCompany || undefined}
          isLoading={isLoading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Company"
        maxWidth="sm"
      >
        <div className="mt-2">
          <p className="text-sm text-gray-500">
            Are you sure you want to delete {selectedCompany?.name}? This action cannot be undone.
          </p>
        </div>

        <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
          <button
            type="button"
            className="inline-flex w-full justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm"
            onClick={handleDeleteCompany}
          >
            Delete
          </button>
          <button
            type="button"
            className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm"
            onClick={() => setDeleteModalOpen(false)}
          >
            Cancel
          </button>
        </div>
      </Modal>

      {/* Toast Notifications */}
      <div className="fixed bottom-0 right-0 z-50 p-4 sm:p-6">
        <Toast
          show={toast.show}
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(prev => ({ ...prev, show: false }))}
        />
      </div>
    </div>
  );
};

export default DashboardPage;