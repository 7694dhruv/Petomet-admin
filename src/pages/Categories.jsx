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
  Grid,
  Upload
} from 'lucide-react';

export default function Categories({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';
  const { showError, hideError, clearAllErrors } = useValidation();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search, Filters & Sorting state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  // Form modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Delete modal state
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'deleted'
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [categoryToRestore, setCategoryToRestore] = useState(null);
  const [isPermanentConfirmOpen, setIsPermanentConfirmOpen] = useState(false);
  const [categoryToPermanentlyDelete, setCategoryToPermanentlyDelete] = useState(null);

  // Form input state
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    status: 'Active',
    isFeatured: false
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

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
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search);
      if (activeTab === 'deleted' || statusFilter === 'Deleted') {
        params.append('showDeleted', 'true');
      } else if (statusFilter !== 'All') {
        params.append('status', statusFilter);
      }
      params.append('sortBy', sortBy);
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);

      const response = await fetch(`/api/categories?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve categories.');
      }

      setCategories(data.categories || []);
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
  }, [search, statusFilter, sortBy, currentPage, activeTab]);

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can create categories.');
      return;
    }
    setCurrentCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      status: 'Active',
      isFeatured: false
    });
    setImageFile(null);
    setImagePreview('');
    setIsSlugManuallyEdited(false);
    setSlugError('');
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleOpenEdit = (category) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can edit categories.');
      return;
    }
    setCurrentCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      status: category.status,
      isFeatured: category.isFeatured || false
    });
    setImageFile(null);
    setImagePreview(category.image ? category.image : '');
    setIsSlugManuallyEdited(false);
    setSlugError('');
    clearAllErrors();
    setIsFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setImageFile(null);
    setImagePreview('');
    clearAllErrors();
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    if (val.trim()) {
      hideError(document.getElementById('category-name'));
    }
    setFormData(prev => {
      const nextData = { ...prev, name: val };
      if (!isSlugManuallyEdited || !prev.slug.trim()) {
        nextData.slug = slugify(val);
        setSlugError('');
        setTimeout(() => {
          const sEl = document.getElementById('category-slug');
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
        hideError(document.getElementById('category-slug'));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name.trim()) {
      const el = document.getElementById('category-name');
      showError(el, 'Please fill out this field.');
      return;
    }

    const currentSlugError = validateSlug(formData.slug);
    if (currentSlugError) {
      const el = document.getElementById('category-slug');
      showError(el, currentSlugError);
      return;
    }

    setFormLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const url = currentCategory ? `/api/categories/${currentCategory._id}` : '/api/categories';
      const method = currentCategory ? 'PUT' : 'POST';

      const submitData = new FormData();
      submitData.append('name', formData.name.trim());
      submitData.append('slug', formData.slug.trim());
      submitData.append('description', formData.description.trim());
      submitData.append('status', formData.status);
      submitData.append('isFeatured', formData.isFeatured);
      
      if (imageFile) {
        submitData.append('image', imageFile);
      } else if (currentCategory && imagePreview === '') {
        // If image was cleared/removed
        submitData.append('image', '');
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: submitData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit category.');
      }

      setSuccess(currentCategory ? `Category "${data.name}" successfully updated.` : `Category "${data.name}" successfully created.`);
      handleCloseForm();
      fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = (id, name) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can delete categories.');
      return;
    }
    setError('');
    setSuccess('');
    setCategoryToDelete({ _id: id, name });
    setIsDeleteConfirmOpen(true);
  };

  const executeDelete = async () => {
    if (!categoryToDelete) return;
    setError('');
    setSuccess('');
    setIsDeleteConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/categories/${categoryToDelete._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete category.');
      }

      setSuccess(`Category "${categoryToDelete.name}" successfully deleted.`);
      setCategoryToDelete(null);
      if (currentPage > 1 && categories.length <= 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchCategories();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestore = (id, name) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can restore categories.');
      return;
    }
    setError('');
    setSuccess('');
    setCategoryToRestore({ _id: id, name });
    setIsRestoreConfirmOpen(true);
  };

  const executeRestore = async () => {
    if (!categoryToRestore) return;
    setError('');
    setSuccess('');
    setIsRestoreConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/categories/${categoryToRestore._id}/restore`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to restore category.');
      }

      setSuccess(`Category "${categoryToRestore.name}" successfully restored.`);
      setCategoryToRestore(null);
      fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const triggerPermanentDelete = (category) => {
    if (!isSuperAdmin) {
      setError('Permission denied: Only Super Admin users can permanently delete categories.');
      return;
    }
    setError('');
    setSuccess('');
    setCategoryToPermanentlyDelete(category);
    setIsPermanentConfirmOpen(true);
  };

  const executePermanentDelete = async () => {
    if (!categoryToPermanentlyDelete) return;
    setError('');
    setSuccess('');
    setIsPermanentConfirmOpen(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/categories/${categoryToPermanentlyDelete._id}/permanent`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to permanently delete category.');
      }

      setSuccess(`Category "${categoryToPermanentlyDelete.name}" permanently deleted.`);
      setCategoryToPermanentlyDelete(null);
      if (currentPage > 1 && categories.length <= 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchCategories();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex flex-wrap items-center gap-2.5">
            <Grid className="text-blue-600" size={24} />
            <span>Category Management</span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
              isSuperAdmin 
                ? 'bg-purple-50 text-purple-700 border-purple-100' 
                : 'bg-blue-50 text-blue-700 border-blue-100'
            }`}>
              <ShieldAlert size={12} className="text-blue-600" />
              {defaultRole}
            </span>
          </h1>
          <p className="text-sm text-gray-500">Configure parent categories for Solyug Energy products listing catalogue.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-100 hover:shadow-lg cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus size={16} />
              New Category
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
            ? 'Logged in as **Super Admin**: You have full clearance to create, edit, or soft-delete any categories.'
            : 'Logged in as **Admin**: Category creation and modifications are locked. Standard Admins hold view-only catalog privileges.'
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
            Active Categories
          </button>
          <button
            onClick={() => { setActiveTab('deleted'); setStatusFilter('Deleted'); setCurrentPage(1); }}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-200 cursor-pointer shrink-0 ${activeTab === 'deleted'
                ? 'border-blue-600 text-blue-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
          >
            Deleted Categories
          </button>
        </div>
      )}

      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="flex flex-col lg:flex-row gap-3 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search categories by name..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center">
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
                {isSuperAdmin && <option value="Deleted">Deleted Categories</option>}
              </select>

              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto"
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
            <p className="text-sm">Fetching category indexes...</p>
          </div>
        ) : categories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                  {activeTab !== 'deleted' ? (
                    <>
                      <th className="p-4">Category Name</th>
                      <th className="p-4">Slug URL</th>
                      <th className="p-4">Description</th>
                      <th className="p-4 w-32">Status</th>
                      <th className="p-4 w-32 text-right">Actions</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4">Category Name</th>
                      <th className="p-4">Slug URL</th>
                      <th className="p-4">Deleted Date</th>
                      <th className="p-4">Deleted By</th>
                      <th className="p-4 w-32 text-right">Actions</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-slate-50/50 group transition-colors">
                    <td className="p-4 font-semibold text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 shrink-0 flex items-center justify-center">
                          {cat.image ? (
                            <img src={cat.image} className="w-full h-full object-cover" alt={cat.name} />
                          ) : (
                            <Grid size={16} className="text-slate-400" />
                          )}
                        </div>
                        <span className="flex items-center gap-2">
                          {cat.name}
                          {cat.isFeatured && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-100" title="Featured Category">
                              ★ Featured
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-500">{cat.slug}</td>
                    {activeTab !== 'deleted' ? (
                      <>
                        <td className="p-4 text-xs text-slate-500 max-w-xs truncate">{cat.description || '-'}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cat.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cat.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            {cat.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {isSuperAdmin ? (
                              <>
                                <button
                                  onClick={() => handleOpenEdit(cat)}
                                  className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                                  title="Edit Category"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={() => handleDelete(cat._id, cat.name)}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                  title="Delete Category"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-slate-400 italic">Read-only</span>
                            )}
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-4 text-xs text-slate-500">
                          {cat.deletedAt ? new Date(cat.deletedAt).toLocaleString('en-IN') : '-'}
                        </td>
                        <td className="p-4 text-xs text-slate-500">
                          {cat.deletedByName || cat.deletedBy?.name || cat.deletedBy?.email || 'System'}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {isSuperAdmin ? (
                              <>
                                <button
                                  onClick={() => handleRestore(cat._id, cat.name)}
                                  className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                                  title="Restore Category"
                                >
                                  <RotateCcw size={16} />
                                </button>
                                <button
                                  onClick={() => triggerPermanentDelete(cat)}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                  title="Permanently Delete Category"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-slate-400 italic">Read-only</span>
                            )}
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <Grid className="mx-auto mb-3 text-slate-300" size={32} />
            <p className="font-semibold text-sm">No categories found matching filters.</p>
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
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
              <h3 className="text-base font-bold text-slate-900">
                {currentCategory ? 'Edit Category' : 'Create New Category'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden" noValidate>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="category-name"
                  type="text"
                  value={formData.name}
                  onChange={handleNameChange}
                  placeholder="e.g. Solar Panels"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Slug URL <span className="text-red-500">*</span>
                </label>
                <input
                  id="category-slug"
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
                  placeholder="Enter category descriptions..."
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category Image</label>
                <div className="flex items-center gap-4">
                  {imagePreview && (
                    <div className="relative w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                      <img 
                        src={imagePreview.startsWith('http') || imagePreview.startsWith('/') ? imagePreview : imagePreview} 
                        className="w-full h-full object-cover" 
                        alt="Preview" 
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview('');
                        }}
                        className="absolute top-0.5 right-0.5 p-1 bg-red-500/80 hover:bg-red-600 text-white rounded-full transition-colors cursor-pointer"
                        title="Remove image"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  )}
                  <label className="flex-grow flex flex-col items-center justify-center border border-dashed border-slate-250 hover:border-blue-400 py-3.5 px-4 rounded-xl cursor-pointer hover:bg-slate-50/50 transition-all select-none">
                    <Upload size={18} className="text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                      {imageFile ? imageFile.name : 'Upload Category Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

               <div>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                  />
                  Featured Category (Only one category can be featured at a time)
                </label>
                {formData.isFeatured && (
                  <p className="text-[11px] text-amber-600 font-bold mt-1 select-none animate-in fade-in duration-200">
                    ⚠️ Note: Featuring this category will automatically un-feature any previously featured category.
                  </p>
                )}
              </div>

              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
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
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : currentCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal: Soft Delete Confirmation */}
      {isDeleteConfirmOpen && categoryToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-amber-50 border border-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-600">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Soft Deletion</h3>
                <p className="text-sm text-slate-500">
                  Are you sure you want to soft-delete Category <strong>{categoryToDelete.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This will hide the category from active views and archive it.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsDeleteConfirmOpen(false); setCategoryToDelete(null); }}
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
      {isRestoreConfirmOpen && categoryToRestore && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <RotateCcw size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Category Restoration</h3>
                <p className="text-sm text-slate-500">
                  Are you sure you want to restore Category <strong>{categoryToRestore.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This will return the category to active catalog listing and make it available.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsRestoreConfirmOpen(false); setCategoryToRestore(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeRestore}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all"
              >
                Restore Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Permanent Delete Confirmation */}
      {isPermanentConfirmOpen && categoryToPermanentlyDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-rose-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-600">
                <ShieldAlert size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Confirm Permanent Deletion</h3>
                <p className="text-sm text-slate-500">
                  Are you absolutely sure you want to permanently delete Category <strong>{categoryToPermanentlyDelete.name}</strong>?
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                This action is <strong>irreversible</strong> and will permanently wipe this category from the database.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setIsPermanentConfirmOpen(false); setCategoryToPermanentlyDelete(null); }}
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
