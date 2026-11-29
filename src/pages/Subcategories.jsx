import { useState, useEffect } from 'react';
import { useValidation } from '../components/common/ValidationProvider';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  RotateCcw,
  Layers
} from 'lucide-react';

export default function Subcategories({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';
  const { showError, hideError, clearAllErrors } = useValidation();

  const [subcategories, setSubcategories] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search, Filters & Sorting state
  const [search, setSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  // Form modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentSubcategory, setCurrentSubcategory] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Delete modal state
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [subcategoryToDelete, setSubcategoryToDelete] = useState(null);

  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'deleted'
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [subcategoryToRestore, setSubcategoryToRestore] = useState(null);
  const [isPermanentConfirmOpen, setIsPermanentConfirmOpen] = useState(false);
  const [subcategoryToPermanentlyDelete, setSubcategoryToPermanentlyDelete] = useState(null);

  // Form input state
  const [formData, setFormData] = useState({
    category: '',
    name: '',
    slug: '',
    description: '',
    status: 'Active'
  });

  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [slugError, setSlugError] = useState('');

  const validateSlug = (val) => {
    if (!val.trim()) {
      return 'Slug is required.';
    }
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(val)) {
      return 'Slug must contain only lowercase letters, numbers, and hyphens, and cannot have leading, trailing, or consecutive hyphens.';
    }
    return '';
  };

  const slugify = (text) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
  };

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      // Fetch active categories to link
      const response = await fetch('/api/categories?limit=100&status=Active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setCategoriesList(data.categories || []);
      }
    } catch (err) {
      console.error('Failed to load categories catalog:', err.message);
    }
  };

  const fetchSubcategories = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search);
      if (selectedCategoryFilter !== 'All') params.append('category', selectedCategoryFilter);
      if (activeTab === 'deleted' || statusFilter === 'Deleted') {
        params.append('showDeleted', 'true');
      } else if (statusFilter !== 'All') {
        params.append('status', statusFilter);
      }
      params.append('sortBy', sortBy);
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);

      const response = await fetch(`/api/subcategories?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve subcategories.');
      }

      setSubcategories(data.subcategories || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchSubcategories();
  }, [search, selectedCategoryFilter, statusFilter, sortBy, currentPage, activeTab]);

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can create subcategories.');
      return;
    }
    if (categoriesList.length === 0) {
      alert('Please create at least one active parent Category first before adding a Subcategory.');
      return;
    }
    setCurrentSubcategory(null);
    setFormData({
      category: categoriesList[0]?._id || '',
      name: '',
      slug: '',
      description: '',
      status: 'Active'
    });
    setIsSlugManuallyEdited(false);
    setSlugError('');
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleOpenEdit = (sub) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can edit subcategories.');
      return;
    }
    setCurrentSubcategory(sub);
    setFormData({
      category: sub.category?._id || '',
      name: sub.name,
      slug: sub.slug,
      description: sub.description || '',
      status: sub.status
    });
    setIsSlugManuallyEdited(false);
    setSlugError('');
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    clearAllErrors();
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    if (val.trim()) {
      hideError(document.getElementById('subcategory-name'));
    }
    setFormData(prev => {
      const nextData = { ...prev, name: val };
      if (!isSlugManuallyEdited || !prev.slug.trim()) {
        nextData.slug = slugify(val);
        setSlugError('');
        setTimeout(() => {
          const sEl = document.getElementById('subcategory-slug');
          if (sEl && !validateSlug(nextData.slug)) hideError(sEl);
        }, 10);
      }
      return nextData;
    });
  };

  const handleSlugChange = (e) => {
    const val = e.target.value.toLowerCase().replace(/\s+/g, '-');
    setIsSlugManuallyEdited(true);
    setFormData(prev => ({
      ...prev,
      slug: val
    }));
    if (!val.trim()) {
      setIsSlugManuallyEdited(false);
      setSlugError('Slug is required.');
    } else {
      const err = validateSlug(val);
      setSlugError(err);
      if (!err) {
        hideError(document.getElementById('subcategory-slug'));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.category) {
      const el = document.getElementById('subcategory-category');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!formData.name.trim()) {
      const el = document.getElementById('subcategory-name');
      showError(el, 'Please fill out this field.');
      return;
    }

    const currentSlugError = validateSlug(formData.slug);
    if (currentSlugError) {
      const el = document.getElementById('subcategory-slug');
      showError(el, currentSlugError);
      return;
    }

    setFormLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const url = currentSubcategory ? `/api/subcategories/${currentSubcategory._id}` : '/api/subcategories';
      const method = currentSubcategory ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          category: formData.category,
          name: formData.name.trim(),
          slug: formData.slug.trim(),
          description: formData.description.trim(),
          status: formData.status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit subcategory.');
      }

      setSuccess(currentSubcategory ? `Subcategory "${data.name}" successfully updated.` : `Subcategory "${data.name}" successfully created.`);
      handleCloseForm();
      fetchSubcategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = (id, name) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can delete subcategories.');
      return;
    }
    setError('');
    setSuccess('');
    setSubcategoryToDelete({ _id: id, name });
    setIsDeleteConfirmOpen(true);
  };

  const executeDelete = async () => {
    if (!subcategoryToDelete) return;
    setError('');
    setSuccess('');
    setIsDeleteConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/subcategories/${subcategoryToDelete._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete subcategory.');
      }

      setSuccess(`Subcategory "${subcategoryToDelete.name}" successfully deleted.`);
      setSubcategoryToDelete(null);
      if (currentPage > 1 && subcategories.length <= 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchSubcategories();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestore = (id, name) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can restore subcategories.');
      return;
    }
    setError('');
    setSuccess('');
    setSubcategoryToRestore({ _id: id, name });
    setIsRestoreConfirmOpen(true);
  };

  const executeRestore = async () => {
    if (!subcategoryToRestore) return;
    setError('');
    setSuccess('');
    setIsRestoreConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/subcategories/${subcategoryToRestore._id}/restore`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to restore subcategory.');
      }

      setSuccess(`Subcategory "${subcategoryToRestore.name}" successfully restored.`);
      setSubcategoryToRestore(null);
      fetchSubcategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const triggerPermanentDelete = (subcategory) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can permanently delete subcategories.');
      return;
    }
    setError('');
    setSuccess('');
    setSubcategoryToPermanentlyDelete(subcategory);
    setIsPermanentConfirmOpen(true);
  };

  const executePermanentDelete = async () => {
    if (!subcategoryToPermanentlyDelete) return;
    setError('');
    setSuccess('');
    setIsPermanentConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/subcategories/${subcategoryToPermanentlyDelete._id}/permanent`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to permanently delete subcategory.');
      }

      setSuccess(`Subcategory "${subcategoryToPermanentlyDelete.name}" permanently deleted.`);
      setSubcategoryToPermanentlyDelete(null);
      if (currentPage > 1 && subcategories.length <= 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchSubcategories();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Layers className="text-blue-600" size={24} />
            Subcategory Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">Configure child subcategories dependent on parent product divisions.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 p-2 rounded-xl text-xs shrink-0">
            <span className="font-semibold text-slate-600 flex items-center gap-1.5 px-2">
              <ShieldAlert size={14} className="text-blue-600" /> Privilege:
            </span>
            <span className={`px-2.5 py-1 rounded-lg font-bold shadow-sm ${isSuperAdmin ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'
              }`}>
              {defaultRole}
            </span>
          </div>

          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-100 hover:shadow-lg cursor-pointer"
            >
              <Plus size={16} />
              New Subcategory
            </button>
          )}
        </div>
      </div>

      {/* Role Notice */}
      <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs ${isSuperAdmin ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-amber-50 text-amber-800 border-amber-100'
        }`}>
        <div className={`w-2 h-2 rounded-full shrink-0 ${isSuperAdmin ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        <p className="leading-relaxed">
          {isSuperAdmin
            ? 'Logged in as **Super Admin**: You have full authority to create, edit, or delete any subcategory indices.'
            : 'Logged in as **Admin**: Subcategory creation and modifications are locked. Standard Admins hold view-only catalog privileges.'
          }
        </p>
      </div>

      {/* Success/Error Alerts */}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-sm font-semibold border border-emerald-100 flex items-center gap-2">
          <CheckCircle2 size={16} /> {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 text-rose-800 text-sm font-semibold border border-rose-100 flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Tabs */}
      {isSuperAdmin && (
        <div className="flex border-b border-slate-200 gap-2 bg-white px-6 pt-2 rounded-t-2xl border-t border-x border-slate-200/60 shadow-xs overflow-x-auto scrollbar-none whitespace-nowrap">
          <button
            onClick={() => { setActiveTab('active'); setStatusFilter('All'); setCurrentPage(1); }}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-200 cursor-pointer shrink-0 ${activeTab === 'active'
                ? 'border-blue-600 text-blue-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
          >
            Active Subcategories
          </button>
          <button
            onClick={() => { setActiveTab('deleted'); setStatusFilter('Deleted'); setCurrentPage(1); }}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-200 cursor-pointer shrink-0 ${activeTab === 'deleted'
                ? 'border-blue-600 text-blue-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
          >
            Deleted Subcategories
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="flex flex-col lg:flex-row gap-3 flex-1">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search subcategories by name..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center sm:flex-wrap">
              <select
                value={selectedCategoryFilter}
                onChange={(e) => { setSelectedCategoryFilter(e.target.value); setCurrentPage(1); }}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto"
              >
                <option value="All">All Parent Categories</option>
                {categoriesList.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setStatusFilter(val);
                  if (val === 'Deleted') {
                    setActiveTab('deleted');
                  } else if (activeTab === 'deleted') {
                    setActiveTab('active');
                  }
                  setCurrentPage(1);
                }}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active Only</option>
                <option value="Inactive">Inactive Only</option>
                {isSuperAdmin && <option value="Deleted">Deleted Subcategories</option>}
              </select>

              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto col-span-2 sm:col-span-1"
              >
                <option value="newest">Sort: Newest</option>
                <option value="oldest">Sort: Oldest</option>
                <option value="name">Sort: Name A-Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table grid */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin text-blue-600 mb-3" size={24} />
            <p className="text-sm">Fetching subcategories grid...</p>
          </div>
        ) : subcategories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                  <th className="p-4">Subcategory Name</th>
                  <th className="p-4">Parent Category</th>
                  <th className="p-4">Slug URL</th>
                  {activeTab === 'deleted' ? (
                    <>
                      <th className="p-4">Deleted Date</th>
                      <th className="p-4">Deleted By</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4">Description</th>
                      <th className="p-4 w-32">Status</th>
                    </>
                  )}
                  <th className="p-4 w-32 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {subcategories.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-50/50 group transition-colors">
                    <td className="p-4 font-semibold text-slate-900">{sub.name}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold rounded-lg">
                        {sub.category?.name || 'Unlinked'}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-500">{sub.slug}</td>
                    {activeTab === 'deleted' ? (
                      <>
                        <td className="p-4 text-xs text-slate-500">
                          {sub.deletedAt ? new Date(sub.deletedAt).toLocaleString() : '-'}
                        </td>
                        <td className="p-4 text-xs text-slate-500">
                          {sub.deletedByName || sub.deletedBy?.name || sub.deletedBy?.email || 'System'}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-4 text-xs text-slate-500 max-w-xs truncate">{sub.description || '-'}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${sub.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sub.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            {sub.status}
                          </span>
                        </td>
                      </>
                    )}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isSuperAdmin ? (
                          activeTab === 'deleted' ? (
                            <>
                              <button
                                onClick={() => handleRestore(sub._id, sub.name)}
                                className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                                title="Restore Subcategory"
                              >
                                <RotateCcw size={16} />
                              </button>
                              <button
                                onClick={() => triggerPermanentDelete(sub)}
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                title="Permanently Delete Subcategory"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleOpenEdit(sub)}
                                className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                                title="Edit Subcategory"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(sub._id, sub.name)}
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                title="Delete Subcategory"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )
                        ) : (
                          <span className="text-xs text-slate-400 italic">Read-only</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <Layers className="mx-auto mb-3 text-slate-300" size={32} />
            <p className="font-semibold text-sm">No subcategories found matching filters.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
            <span className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-700">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
              <span className="font-semibold text-slate-700">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of <span className="font-semibold text-slate-700">{totalItems}</span> items
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === 1 ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                  }`}
              >
                <ChevronLeft size={16} />
              </button>
              {(() => {
                const pages = [];
                const maxVisiblePages = 5;
                if (totalPages <= maxVisiblePages) {
                  for (let i = 1; i <= totalPages; i++) pages.push(i);
                } else {
                  pages.push(1);
                  let start = Math.max(2, currentPage - 1);
                  let end = Math.min(totalPages - 1, currentPage + 1);
                  if (currentPage <= 2) {
                    end = 3;
                  } else if (currentPage >= totalPages - 1) {
                    start = totalPages - 2;
                  }
                  if (start > 2) pages.push('...');
                  for (let i = start; i <= end; i++) pages.push(i);
                  if (end < totalPages - 1) pages.push('...');
                  pages.push(totalPages);
                }
                return pages.map((pageNum, index) => {
                  if (pageNum === '...') {
                    return (
                      <span key={`ellipsis-${index}`} className="w-8 h-8 flex items-center justify-center text-xs font-bold text-slate-400 select-none shrink-0">
                        ...
                      </span>
                    );
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border shrink-0 cursor-pointer ${currentPage === pageNum ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                });
              })()}
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === totalPages ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                  }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Form modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">
                {currentSubcategory ? 'Edit Subcategory' : 'Create New Subcategory'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Parent Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="subcategory-category"
                  value={formData.category}
                  onChange={(e) => {
                    setFormData({ ...formData, category: e.target.value });
                    if (e.target.value) hideError(document.getElementById('subcategory-category'));
                  }}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                >
                  {categoriesList.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Subcategory Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="subcategory-name"
                  type="text"
                  value={formData.name}
                  onChange={handleNameChange}
                  placeholder="e.g. Monocrystalline"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Slug URL <span className="text-red-500">*</span>
                </label>
                <input
                  id="subcategory-slug"
                  type="text"
                  value={formData.slug}
                  onChange={handleSlugChange}
                  placeholder="e.g. solar-panels"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  This slug will be used in the URL.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter subcategory details..."
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Subcategory Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all flex items-center gap-1.5"
                >
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : currentSubcategory ? 'Save Changes' : 'Create Subcategory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal: Soft Delete Confirmation */}
      {isDeleteConfirmOpen && subcategoryToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-amber-50 border border-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-600">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Soft Deletion</h3>
                <p className="text-sm text-slate-500">
                  Are you sure you want to soft-delete Subcategory <strong>{subcategoryToDelete.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This will hide the subcategory from active views and archive it.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsDeleteConfirmOpen(false); setSubcategoryToDelete(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Soft Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Restore Confirmation */}
      {isRestoreConfirmOpen && subcategoryToRestore && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <RotateCcw size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Subcategory Restoration</h3>
                <p className="text-sm text-slate-500">
                  Are you sure you want to restore Subcategory <strong>{subcategoryToRestore.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This will return the subcategory to active catalog listing and make it available.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsRestoreConfirmOpen(false); setSubcategoryToRestore(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeRestore}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Restore Subcategory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Permanent Delete Confirmation */}
      {isPermanentConfirmOpen && subcategoryToPermanentlyDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-rose-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-600">
                <ShieldAlert size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Permanent Deletion</h3>
                <p className="text-sm text-slate-500">
                  Are you absolutely sure you want to permanently delete Subcategory <strong>{subcategoryToPermanentlyDelete.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This action is <strong>irreversible</strong> and will permanently wipe this subcategory from the database.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsPermanentConfirmOpen(false); setSubcategoryToPermanentlyDelete(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executePermanentDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
