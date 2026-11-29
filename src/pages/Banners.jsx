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
  Eye,
  ArrowUp,
  ArrowDown,
  Upload,
  Calendar,
  ToggleLeft,
  ToggleRight,
  ExternalLink,
  Info
} from 'lucide-react';

export default function Banners({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';
  const { showError, hideError, clearAllErrors } = useValidation();

  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filtering states
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentBanner, setCurrentBanner] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewBanner, setViewBanner] = useState(null);

  // File Upload states
  const [desktopFile, setDesktopFile] = useState(null);
  const [tabletFile, setTabletFile] = useState(null);
  const [mobileFile, setMobileFile] = useState(null);

  // Image previews
  const [desktopPreview, setDesktopPreview] = useState('');
  const [tabletPreview, setTabletPreview] = useState('');
  const [mobilePreview, setMobilePreview] = useState('');

  // Form fields
  const [formData, setFormData] = useState({
    // Text & Images
    title: '',
    subtitle: '',
    description: '',
    buttonText: '',
    buttonUrl: '',

    // Colors
    bgColor: '#ffffff',
    textColor: '#000000',
    subtitleColor: '#4b5563',
    descriptionColor: '#6b7280',
    overlayColor: '#000000',
    overlayOpacity: 0.4,
    gradientStart: '#000000',
    gradientEnd: '#00000000',
    gradientDirection: 'to right',

    // Typography
    fontFamily: 'Inter, sans-serif',
    textAlign: 'left',
    contentPosition: 'center',
    titleFontSizeDesktop: '',
    titleFontSizeMobile: 24,
    titleFontWeight: '700',
    subtitleFontSize: 18,
    descriptionFontSize: 14,

    // Layout & Spacing
    minHeightDesktop: '',
    paddingDesktop: 40,
    borderRadius: 16,

    // Button
    buttonBgColor: '#2563eb',
    buttonHoverBgColor: '#1d4ed8',
    buttonTextColor: '#ffffff',
    buttonFontSize: 14,
    buttonBorderRadius: 8,
    buttonBorderWidth: 0,
    buttonBorderColor: '#2563eb',

    // Badge
    badgeText: '',
    badgeBgColor: '#ef4444',
    badgeTextColor: '#ffffff'
  });


  const locations = [
    'Home Hero Slider',
    'Home Promotional Banner',
    'Home Bottom Banner',
    'Products Page Top Banner',
    'Shop Page Top Banner',
    'Shop Sidebar Banner',
    'Product Details Banner',
    'Blog Banner'
  ];

  const fetchBanners = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();

      params.append('isDeleted', 'false');

      if (locationFilter !== 'All') {
        params.append('location', locationFilter);
      }
      if (statusFilter !== 'All') {
        params.append('status', statusFilter);
      }

      const response = await fetch(`/api/banners?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve banners.');
      }

      // Filter by client-side search query
      let filtered = data.banners || [];
      if (search.trim()) {
        const term = search.toLowerCase();
        filtered = filtered.filter(b =>
          b.title.toLowerCase().includes(term) ||
          b.subtitle?.toLowerCase().includes(term) ||
          b.location.toLowerCase().includes(term)
        );
      }

      setBanners(filtered);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, [locationFilter, statusFilter]);

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchBanners();
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size too large. Maximum size is 10MB.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    if (type === 'desktop') {
      setDesktopFile(file);
      setDesktopPreview(previewUrl);
      hideError(document.getElementById('banner-desktop-file'));
    } else if (type === 'tablet') {
      setTabletFile(file);
      setTabletPreview(previewUrl);
    } else if (type === 'mobile') {
      setMobileFile(file);
      setMobilePreview(previewUrl);
    }
  };

  const resetForm = () => {
    setCurrentBanner(null);
    setDesktopFile(null);
    setTabletFile(null);
    setMobileFile(null);
    setDesktopPreview('');
    setTabletPreview('');
    setMobilePreview('');
    const now = new Date();
    const tenYears = new Date();
    tenYears.setFullYear(now.getFullYear() + 10);

    const formatForInput = (d) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hours = String(d.getHours()).padStart(2, '0');
      const mins = String(d.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${mins}`;
    };

    setFormData({
      title: '',
      subtitle: '',
      description: '',
      buttonText: '',
      buttonUrl: '',
      location: 'Home Hero Slider',
      displayOrder: 0,
      status: 'Active',
      openInNewTab: false,
      startDate: formatForInput(now),
      endDate: formatForInput(tenYears),
      textColor: '#ffffff',
      subtitleColor: '#e2e8f0',
      overlayColor: '#000000',
      overlayOpacity: 0.4,
      textAlign: 'left',
      titleFontSizeDesktop: '',
      titleFontWeight: '700',
      borderRadius: 16,
      minHeightDesktop: 450,
      paddingDesktop: 40,
      buttonBgColor: '#2563eb',
      buttonTextColor: '#ffffff',
      buttonHoverBgColor: '#1d4ed8',
      buttonBorderRadius: 8
    });
    setError('');
  };

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      setError('Access denied: Only Super Admin users can create banners.');
      return;
    }
    resetForm();
    clearAllErrors();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (banner) => {
    // Both ADMIN and SUPER_ADMIN can edit banners
    resetForm();
    setCurrentBanner(banner);

    // Set text and styling fields
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      description: banner.description || '',
      buttonText: banner.buttonText || '',
      buttonUrl: banner.buttonUrl || '',
      location: banner.location,
      displayOrder: banner.displayOrder || 0,
      status: banner.status,
      openInNewTab: banner.openInNewTab || false,
      startDate: banner.startDate ? banner.startDate.substring(0, 16) : '',
      endDate: banner.endDate ? banner.endDate.substring(0, 16) : '',
      textColor: banner.textColor || '#ffffff',
      subtitleColor: banner.subtitleColor || '#e2e8f0',
      overlayColor: banner.overlayColor || '#000000',
      overlayOpacity: banner.overlayOpacity !== undefined ? banner.overlayOpacity : 0.4,
      textAlign: banner.textAlign || 'left',
      titleFontSizeDesktop: banner.titleFontSizeDesktop,
      titleFontWeight: banner.titleFontWeight || '700',
      borderRadius: banner.borderRadius !== undefined ? banner.borderRadius : 16,
      minHeightDesktop: banner.minHeightDesktop,
      paddingDesktop: banner.paddingDesktop || 40,
      buttonBgColor: banner.buttonBgColor || '#2563eb',
      buttonTextColor: banner.buttonTextColor || '#ffffff',
      buttonHoverBgColor: banner.buttonHoverBgColor || '#1d4ed8',
      buttonBorderRadius: banner.buttonBorderRadius !== undefined ? banner.buttonBorderRadius : 8
    });

    // Existing image previews
    setDesktopPreview(banner.desktopImage || '');
    setTabletPreview(banner.tabletImage || '');
    setMobilePreview(banner.mobileImage || '');

    clearAllErrors();
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    clearAllErrors();
  };

  const handleOpenView = (banner) => {
    setViewBanner(banner);
    setIsViewOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.title.trim()) {
      const el = document.getElementById('banner-title');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!formData.location) {
      const el = document.getElementById('banner-location');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!currentBanner && !desktopFile) {
      const el = document.getElementById('banner-desktop-file');
      showError(el, 'Please upload a desktop banner image.');
      return;
    }

    setFormLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const data = new FormData();

      // Append text fields
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });

      // Append files
      if (desktopFile) {
        data.append('desktopImage', desktopFile);
      } else if (currentBanner) {
        data.append('desktopImage', currentBanner.desktopImage);
      }

      if (tabletFile) {
        data.append('tabletImage', tabletFile);
      } else if (currentBanner && currentBanner.tabletImage) {
        data.append('tabletImage', currentBanner.tabletImage);
      }

      if (mobileFile) {
        data.append('mobileImage', mobileFile);
      } else if (currentBanner && currentBanner.mobileImage) {
        data.append('mobileImage', currentBanner.mobileImage);
      }

      let response;
      const url = currentBanner ? `/api/banners/${currentBanner._id}` : '/api/banners';
      const method = currentBanner ? 'PUT' : 'POST';

      response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
          // Let browser set the Content-Type with form-data boundary
        },
        body: data
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'Failed to save banner.');
      }

      setSuccess(`Banner ${currentBanner ? 'updated' : 'created'} successfully!`);
      handleCloseForm();
      resetForm();
      fetchBanners();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleStatus = async (banner) => {
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const newStatus = banner.status === 'Active' ? 'Inactive' : 'Active';

      const response = await fetch(`/api/banners/${banner._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status.');
      }

      setSuccess(`Banner status updated to ${newStatus}.`);
      fetchBanners();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) {
      setError('Access denied: Only Super Admin users can delete banners.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this banner?')) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/banners/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete banner.');
      }

      setSuccess('Banner soft-deleted successfully.');
      fetchBanners();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestore = async (id) => {
    if (!isSuperAdmin) {
      setError('Access denied: Only Super Admin users can restore banners.');
      return;
    }

    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/banners/${id}/restore`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to restore banner.');
      }

      setSuccess('Banner restored successfully.');
      fetchBanners();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMoveOrder = async (index, direction) => {
    if (!isSuperAdmin) return;

    const newBanners = [...banners];
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= newBanners.length) return;

    // Swap elements
    const temp = newBanners[index];
    newBanners[index] = newBanners[targetIndex];
    newBanners[targetIndex] = temp;

    // Set new ordered list locally
    setBanners(newBanners);

    // Save display order to backend
    try {
      const token = localStorage.getItem('adminToken');
      const ids = newBanners.map(b => b._id);

      const response = await fetch('/api/banners/reorder', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ids })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update reorder.');
      }
      setSuccess('Banners display order updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const getScheduleStatus = (banner) => {
    const now = new Date();
    const start = new Date(banner.startDate);
    const end = new Date(banner.endDate);

    if (now < start) {
      return { text: 'Scheduled', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    }
    if (now > end) {
      return { text: 'Expired', color: 'bg-rose-100 text-rose-800 border-rose-200' };
    }
    return { text: 'Live Now', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Banner Management</h1>
          <p className="text-slate-500 text-xs mt-1">
            Create, schedule, reorder, and assign responsive banner campaigns to showcase across storefront locations.
          </p>
        </div>
        {isSuperAdmin && (
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs shadow-md shadow-blue-100 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <Plus size={16} />
            Create Banner
          </button>
        )}
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold animate-in fade-in duration-200">
          <CheckCircle2 size={16} className="text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold animate-in fade-in duration-200">
          <AlertCircle size={16} className="text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters and Tabs */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 pb-px gap-6 text-xs font-bold">
          <span className="pb-3 border-b-2 border-blue-600 text-blue-600 font-extrabold select-none">
            Active Banners
          </span>
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-full md:max-w-md">
            <Search size={16} className="text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKeyPress}
              placeholder="Search by title, location..."
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none w-full"
            />
            {search && (
              <button onClick={() => { setSearch(''); fetchBanners(); }} className="text-slate-400 hover:text-slate-600">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location:</span>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-xs font-semibold text-slate-600 px-3 py-1.8 rounded-lg focus:outline-none cursor-pointer"
              >
                <option value="All">All Locations</option>
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-xs font-semibold text-slate-600 px-3 py-1.8 rounded-lg focus:outline-none cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button
              onClick={fetchBanners}
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-slate-600 hover:text-slate-900 shadow-2xs transition-colors cursor-pointer"
              title="Refresh Banner List"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid or Table Listing */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <RefreshCw className="animate-spin text-blue-500" size={32} />
            <p className="text-xs font-semibold animate-pulse">Loading banners database...</p>
          </div>
        ) : banners.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-4">
            <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-2xl">
              🖼️
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-700">No banners found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                There are no banners in this range. Try modifying your filters or create a new campaign layout.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-6 py-4">Image Previews</th>
                  <th className="px-6 py-4">Banner Details</th>
                  <th className="px-6 py-4">Location & Scheduling</th>
                  <th className="px-6 py-4">Status & Order</th>
                  <th className="px-6 py-4">Audit Logs</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-slate-700">
                {banners.map((banner, index) => {
                  const schedule = getScheduleStatus(banner);
                  return (
                    <tr key={banner._id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Image Preview Card */}
                      <td className="px-6 py-4 shrink-0">
                        <div className="flex items-center gap-1.5">
                          {/* Desktop thumbnail */}
                          <div className="group relative h-10 w-16 bg-slate-100 border border-gray-200 rounded-md overflow-hidden" title="Desktop View">
                            <img src={banner.desktopImage} className="object-cover h-full w-full" alt="Desktop Preview" />
                            <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-[8px] text-white font-extrabold">DESK</span>
                            </div>
                          </div>
                          {/* Tablet thumbnail */}
                          {banner.tabletImage && (
                            <div className="group relative h-10 w-10 bg-slate-100 border border-gray-200 rounded-md overflow-hidden" title="Tablet View">
                              <img src={banner.tabletImage} className="object-cover h-full w-full" alt="Tablet Preview" />
                              <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-[8px] text-white font-extrabold">TAB</span>
                              </div>
                            </div>
                          )}
                          {/* Mobile thumbnail */}
                          {banner.mobileImage && (
                            <div className="group relative h-10 w-7 bg-slate-100 border border-gray-200 rounded-md overflow-hidden" title="Mobile View">
                              <img src={banner.mobileImage} className="object-cover h-full w-full" alt="Mobile Preview" />
                              <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-[8px] text-white font-extrabold">MOB</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Details */}
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <h4 className="font-bold text-slate-800 text-sm">{banner.title}</h4>
                          {banner.subtitle && <p className="text-slate-400 text-[11px] truncate max-w-xs">{banner.subtitle}</p>}
                          {banner.buttonText && (
                            <div className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-gray-200 font-semibold mt-1">
                              <span>CTA: {banner.buttonText}</span>
                              <ExternalLink size={10} className="shrink-0" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Location & Scheduling */}
                      <td className="px-6 py-4">
                        <div className="space-y-1.5">
                          <span className="text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.8 rounded-full text-[10px] font-extrabold uppercase tracking-wide">
                            {banner.location}
                          </span>
                          <div className="flex flex-col text-[10px] text-slate-400 gap-0.5 font-semibold pt-1">
                            <span className="flex items-center gap-1">🗓️ Start: {new Date(banner.startDate).toLocaleString()}</span>
                            <span className="flex items-center gap-1">⏱️ End: {new Date(banner.endDate).toLocaleString()}</span>
                          </div>
                        </div>
                      </td>

                      {/* Status & Display Order */}
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {/* Toggle Switch */}
                            <button
                              onClick={() => handleToggleStatus(banner)}
                              className={`flex items-center transition-colors cursor-pointer ${banner.status === 'Active' ? 'text-emerald-600 hover:text-emerald-700' : 'text-slate-400 hover:text-slate-500'
                                }`}
                              title="Toggle Active / Inactive"
                            >
                              {banner.status === 'Active' ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                              <span className={`text-[10px] font-bold uppercase ml-1 px-1.5 py-0.3 rounded ${banner.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                }`}>
                                {banner.status}
                              </span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                            {/* Display order arrows */}
                            {isSuperAdmin && (
                              <div className="flex flex-col gap-0.5 mr-1.5">
                                <button
                                  onClick={() => handleMoveOrder(index, -1)}
                                  disabled={index === 0}
                                  className="text-slate-400 hover:text-blue-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowUp size={12} />
                                </button>
                                <button
                                  onClick={() => handleMoveOrder(index, 1)}
                                  disabled={index === banners.length - 1}
                                  className="text-slate-400 hover:text-blue-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowDown size={12} />
                                </button>
                              </div>
                            )}
                            <span className="bg-gray-150 px-2 py-0.5 rounded text-gray-800 font-mono text-[10px]">Order: {banner.displayOrder}</span>
                            <span className={`px-2 py-0.5 border text-[9px] font-extrabold uppercase tracking-wide rounded ${schedule.color}`}>
                              {schedule.text}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Audit */}
                      <td className="px-6 py-4">
                        <div className="text-[10px] text-slate-400 space-y-1 font-semibold">
                          <p>By: <span className="text-slate-700 font-bold">{banner.createdBy || 'Unknown'}</span></p>
                          <p>Updated: <span className="text-slate-500">{new Date(banner.updatedAt).toLocaleDateString()}</span></p>
                          {banner.lastUpdatedBy && <p>Editor: <span className="text-slate-700 font-bold">{banner.lastUpdatedBy}</span></p>}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenView(banner)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 bg-gray-50 border border-gray-250/60 rounded-lg shadow-3xs cursor-pointer transition-colors"
                            title="Quick View Banner"
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            onClick={() => handleOpenEdit(banner)}
                            className="p-1.5 text-blue-500 hover:text-blue-700 bg-blue-50/50 border border-blue-100/50 rounded-lg shadow-3xs cursor-pointer transition-colors"
                            title="Edit Campaign"
                          >
                            <Edit size={14} />
                          </button>
                          {isSuperAdmin && (
                            <button
                              onClick={() => handleDelete(banner._id)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 bg-rose-50/50 border border-rose-100/50 rounded-lg shadow-3xs cursor-pointer transition-colors"
                              title="Delete (Soft Delete)"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* VIEW MODAL */}
      {isViewOpen && viewBanner && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-gray-150 pb-4">
              <div>
                <span className="text-[9px] font-black uppercase bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded">
                  {viewBanner.location}
                </span>
                <h3 className="text-base font-bold text-slate-800 mt-1">{viewBanner.title}</h3>
              </div>
              <button
                onClick={() => setIsViewOpen(false)}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Responsive Layout Previews */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Device Render Previews</span>

                {/* Desktop View Box */}
                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs relative bg-slate-900 text-white h-44 flex items-center p-6">
                  <img src={viewBanner.desktopImage} className="absolute inset-0 object-cover object-center w-full h-full opacity-60 z-0" alt="Desk Preview" />
                  <div className="absolute inset-0 bg-black/40 z-10" />
                  <div className="relative z-20 max-w-md space-y-2">
                    <span className="text-[10px] bg-blue-600/80 px-2 py-0.5 rounded uppercase font-bold">{viewBanner.subtitle || 'Promo'}</span>
                    <h4 className="text-lg font-black leading-tight">{viewBanner.title}</h4>
                    <p className="text-[10px] text-gray-200 line-clamp-2">{viewBanner.description}</p>
                    {viewBanner.buttonText && (
                      <button className="px-4 py-1.5 bg-blue-600 text-white text-[9px] font-extrabold rounded-full">{viewBanner.buttonText}</button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* Tablet View Box */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs relative bg-slate-900 text-white h-36 flex items-center p-4">
                    <img src={viewBanner.tabletImage || viewBanner.desktopImage} className="absolute inset-0 object-cover object-center w-full h-full opacity-60 z-0" alt="Tablet Preview" />
                    <div className="absolute inset-0 bg-black/45 z-10" />
                    <div className="relative z-20 space-y-1">
                      <span className="text-[8px] bg-blue-600/80 px-1.5 py-0.2 rounded uppercase font-bold">Tablet View</span>
                      <h4 className="text-sm font-black leading-tight">{viewBanner.title}</h4>
                      {viewBanner.buttonText && (
                        <button className="px-3 py-1 bg-blue-600 text-white text-[8px] font-extrabold rounded-full">{viewBanner.buttonText}</button>
                      )}
                    </div>
                  </div>

                  {/* Mobile View Box */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs relative bg-slate-900 text-white h-36 flex items-center p-4">
                    <img src={viewBanner.mobileImage || viewBanner.desktopImage} className="absolute inset-0 object-cover object-center w-full h-full opacity-60 z-0" alt="Mobile Preview" />
                    <div className="absolute inset-0 bg-black/50 z-10" />
                    <div className="relative z-20 space-y-1">
                      <span className="text-[8px] bg-blue-600/80 px-1.5 py-0.2 rounded uppercase font-bold">Mobile View</span>
                      <h4 className="text-xs font-black leading-tight line-clamp-2">{viewBanner.title}</h4>
                      {viewBanner.buttonText && (
                        <button className="px-2.5 py-1 bg-blue-600 text-white text-[8px] font-extrabold rounded-full">{viewBanner.buttonText}</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Text metadata values */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-xs pt-4 border-t border-gray-150 font-semibold">
                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 text-[10px] uppercase">Destination URL Link</span>
                  <a
                    href={viewBanner.buttonUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1 truncate font-bold"
                  >
                    {viewBanner.buttonUrl || 'None'}
                    {viewBanner.buttonUrl && <ExternalLink size={12} />}
                  </a>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 text-[10px] uppercase">Open Link in New Tab</span>
                  <span className="text-slate-700 font-bold">{viewBanner.openInNewTab ? 'Yes (target="_blank")' : 'No'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 text-[10px] uppercase">Start Date Scheduling</span>
                  <span className="text-slate-700 font-bold">{new Date(viewBanner.startDate).toLocaleString()}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 text-[10px] uppercase">End Date Scheduling</span>
                  <span className="text-slate-700 font-bold">{new Date(viewBanner.endDate).toLocaleString()}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 text-[10px] uppercase">Created By</span>
                  <span className="text-slate-700 font-bold">{viewBanner.createdBy || 'System'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 text-[10px] uppercase">Last Updated</span>
                  <span className="text-slate-700 font-bold">{new Date(viewBanner.updatedAt).toLocaleString()} ({viewBanner.lastUpdatedBy})</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-150 gap-3">
              <button
                onClick={() => setIsViewOpen(false)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => { setIsViewOpen(false); handleOpenEdit(viewBanner); }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Edit Banner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE & EDIT FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-gray-150 pb-4">
              <h3 className="text-base font-bold text-slate-800">
                {currentBanner ? 'Edit Banner Campaign' : 'Create New Banner'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Form columns */}
              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-5 text-xs font-semibold">

                {/* Title */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    Banner Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="banner-title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, title: e.target.value }));
                      if (e.target.value.trim()) hideError(document.getElementById('banner-title'));
                    }}
                    placeholder="Enter campaign title (e.g. Save 20% on Solar Panels)"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-700 font-semibold"
                  />
                </div>

                {/* Subtitle */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Subtitle / Badge Label</label>
                  <input
                    type="text"
                    value={formData.subtitle}
                    onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                    placeholder="e.g. Premium Monocrystalline / Zero Down Payment"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-700 font-semibold"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Campaign Description</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter short description explaining the banner promotion..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-700 font-semibold resize-none"
                  />
                </div>

                {/* Location Selection */}
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    Storefront Location Placement <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="banner-location"
                    value={formData.location}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, location: e.target.value }));
                      if (e.target.value) hideError(document.getElementById('banner-location'));
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-600 font-semibold cursor-pointer"
                  >
                    {locations.map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                {/* Display Order */}
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Display Sort Order *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.displayOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, displayOrder: parseInt(e.target.value) || 0 }))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-700 font-semibold font-mono"
                  />
                </div>

                {/* CTA Button Text */}
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">CTA Button Text</label>
                  <input
                    type="text"
                    value={formData.buttonText}
                    onChange={(e) => setFormData(prev => ({ ...prev, buttonText: e.target.value }))}
                    placeholder="e.g. Shop Now / Explore Panels"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-700 font-semibold"
                  />
                </div>

                {/* CTA Redirect URL */}
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">CTA Destination Link URL</label>
                  <input
                    type="text"
                    value={formData.buttonUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, buttonUrl: e.target.value }))}
                    placeholder="e.g. /shop or /products/solar-panel"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-700 font-semibold"
                  />
                </div>

                {/* Scheduling - Start Date */}
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Calendar size={12} className="text-slate-400" /> Start Date Campaign *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-600 font-semibold"
                  />
                </div>

                {/* Scheduling - End Date */}
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Calendar size={12} className="text-slate-400" /> End Date Campaign *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:bg-white text-slate-600 font-semibold"
                  />
                </div>

                {/* 1. Setting switches container  */}
                <div className="flex flex-wrap items-center gap-4 sm:gap-6 sm:col-span-2 py-2 border-t border-b border-gray-100 bg-slate-50/50 p-4 rounded-2xl">
                  <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.openInNewTab}
                      onChange={(e) => setFormData(prev => ({ ...prev, openInNewTab: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer h-4 w-4"
                    />
                    <span>Open Redirect URL Link in New Browser Tab</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Status Check:</span>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, status: prev.status === 'Active' ? 'Inactive' : 'Active' }))}
                      className={`flex items-center transition-colors cursor-pointer ${formData.status === 'Active' ? 'text-blue-600' : 'text-slate-400'
                        }`}
                    >
                      {formData.status === 'Active' ? <ToggleRight size={26} /> : <ToggleLeft size={26} />}
                      <span className="text-[10px] font-bold uppercase ml-1">{formData.status}</span>
                    </button>
                  </div>
                </div>  
                
                <div className="sm:col-span-2 space-y-4 pt-4 border-t border-slate-200">

                  {/* SECTION 1: TYPOGRAPHY & ALIGNMENT */}
                  <div className="w-full bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2 border-b border-slate-200 pb-2">
                       Typography & Alignment
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Text Alignment</label>
                        <select
                          value={formData.textAlign || 'left'}
                          onChange={(e) => setFormData(prev => ({ ...prev, textAlign: e.target.value }))}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 font-medium text-slate-700"
                        >
                          <option value="left">Left Align</option>
                          <option value="center">Center Align</option>
                          <option value="right">Right Align</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Title Size (Desktop px)</label>
                        <input
                          type="number"
                          value={formData.titleFontSizeDesktop || 0}
                          onChange={(e) => setFormData(prev => ({ ...prev, titleFontSizeDesktop: Number(e.target.value) }))}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 font-medium text-slate-700"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Title Weight</label>
                        <select
                          value={formData.titleFontWeight || '700'}
                          onChange={(e) => setFormData(prev => ({ ...prev, titleFontWeight: e.target.value }))}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 font-medium text-slate-700"
                        >
                          <option value="400">Normal (400)</option>
                          <option value="600">Semi Bold (600)</option>
                          <option value="700">Bold (700)</option>
                          <option value="900">Black (900)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  {/* SECTION 2: COLORS & OVERLAY */}
                  <div className="w-full bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2 border-b border-slate-200 pb-2">
                       Colors & Overlay Settings
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Title Color</label>
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5">
                          <input
                            type="color"
                            value={formData.textColor || '#ffffff'}
                            onChange={(e) => setFormData(prev => ({ ...prev, textColor: e.target.value }))}
                            className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                          />
                          <span className="text-[11px] font-mono text-slate-600 uppercase">{formData.textColor || '#ffffff'}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Subtitle Color</label>
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5">
                          <input
                            type="color"
                            value={formData.subtitleColor || '#e2e8f0'}
                            onChange={(e) => setFormData(prev => ({ ...prev, subtitleColor: e.target.value }))}
                            className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                          />
                          <span className="text-[11px] font-mono text-slate-600 uppercase">{formData.subtitleColor || '#e2e8f0'}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Overlay Color</label>
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5">
                          <input
                            type="color"
                            value={formData.overlayColor || '#000000'}
                            onChange={(e) => setFormData(prev => ({ ...prev, overlayColor: e.target.value }))}
                            className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                          />
                          <span className="text-[11px] font-mono text-slate-600 uppercase">{formData.overlayColor || '#000000'}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                          <span>Overlay Opacity</span>
                          <span className="text-blue-600 font-bold">{Math.round((formData.overlayOpacity ?? 0.4) * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={formData.overlayOpacity ?? 0.4}
                          onChange={(e) => setFormData(prev => ({ ...prev, overlayOpacity: parseFloat(e.target.value) }))}
                          className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                  {/* SECTION 3: LAYOUT & SPACING */}
                  <div className="w-full bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2 border-b border-slate-200 pb-2">
                     Layout & Spacing
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Border Radius (px)</label>
                        <input
                          type="number"
                          value={formData.borderRadius ?? 16}
                          onChange={(e) => setFormData(prev => ({ ...prev, borderRadius: Number(e.target.value) }))}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 font-medium text-slate-700"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Min Height (px)</label>
                        <input
                          type="number"
                          value={formData.minHeightDesktop || 0}
                          onChange={(e) => setFormData(prev => ({ ...prev, minHeightDesktop: Number(e.target.value) }))}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 font-medium text-slate-700"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Padding (px)</label>
                        <input
                          type="number"
                          value={formData.paddingDesktop || 40}
                          onChange={(e) => setFormData(prev => ({ ...prev, paddingDesktop: Number(e.target.value) }))}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 font-medium text-slate-700"
                        />
                      </div>
                    </div>
                  </div>
                  {/* SECTION 4: CTA BUTTON STYLING */}
                  <div className="w-full bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2 border-b border-slate-200 pb-2">
                       CTA Button Settings
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Button Background Color</label>
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5">
                          <input
                            type="color"
                            value={formData.buttonBgColor || '#2563eb'}
                            onChange={(e) => setFormData(prev => ({ ...prev, buttonBgColor: e.target.value }))}
                            className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                          />
                          <span className="text-[11px] font-mono text-slate-600 uppercase">{formData.buttonBgColor || '#2563eb'}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Button Text Color</label>
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5">
                          <input
                            type="color"
                            value={formData.buttonTextColor || '#ffffff'}
                            onChange={(e) => setFormData(prev => ({ ...prev, buttonTextColor: e.target.value }))}
                            className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                          />
                          <span className="text-[11px] font-mono text-slate-600 uppercase">{formData.buttonTextColor || '#ffffff'}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">Button Border Radius (px)</label>
                        <input
                          type="number"
                          value={formData.buttonBorderRadius ?? 8}
                          onChange={(e) => setFormData(prev => ({ ...prev, buttonBorderRadius: Number(e.target.value) }))}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 font-medium text-slate-700"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Media Image Upload section */}
                <div className="sm:col-span-2 space-y-3 pt-2">
                  <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px] block">Media Image Assets</span>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Desktop Image upload */}
                    <div id="banner-desktop-file" className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3 items-center justify-between text-center relative bg-slate-50/30">
                      <div className="flex flex-col items-center">
                        <Upload size={20} className="text-slate-400 mb-1" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Desktop View *</span>
                        <span className="text-[9px] text-slate-400 font-semibold mt-0.5">High-Res Layout</span>
                      </div>

                      {desktopPreview ? (
                        <div className="h-16 w-28 bg-slate-100 rounded-lg overflow-hidden border border-gray-200 relative group">
                          <img src={desktopPreview} className="object-cover h-full w-full" alt="Desktop Preview" />
                          <button
                            type="button"
                            onClick={() => { setDesktopFile(null); setDesktopPreview(''); }}
                            className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black transition-colors cursor-pointer"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ) : (
                        <div className="h-16 w-28 bg-gray-100 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-[10px] text-gray-400 font-semibold select-none">
                          No File Chosen
                        </div>
                      )}

                      <label className="px-3.5 py-1.8 bg-white hover:bg-gray-50 text-slate-600 border border-gray-200 rounded-lg font-bold text-[10px] cursor-pointer shadow-3xs transition-colors mt-1 block w-full text-center">
                        Upload
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          required={!currentBanner}
                          onChange={(e) => handleFileChange(e, 'desktop')}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Tablet Image upload */}
                    <div className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3 items-center justify-between text-center relative bg-slate-50/30">
                      <div className="flex flex-col items-center">
                        <Upload size={20} className="text-slate-400 mb-1" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Tablet Override</span>
                        <span className="text-[9px] text-slate-400 font-semibold mt-0.5">Auto-Generated if empty</span>
                      </div>

                      {tabletPreview ? (
                        <div className="h-16 w-20 bg-slate-100 rounded-lg overflow-hidden border border-gray-200 relative group">
                          <img src={tabletPreview} className="object-cover h-full w-full" alt="Tablet Preview" />
                          <button
                            type="button"
                            onClick={() => { setTabletFile(null); setTabletPreview(''); }}
                            className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black transition-colors cursor-pointer"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ) : (
                        <div className="h-16 w-20 bg-gray-100 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-[10px] text-gray-400 font-semibold select-none">
                          Auto-Resize
                        </div>
                      )}

                      <label className="px-3.5 py-1.8 bg-white hover:bg-gray-50 text-slate-600 border border-gray-200 rounded-lg font-bold text-[10px] cursor-pointer shadow-3xs transition-colors mt-1 block w-full text-center">
                        Upload
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleFileChange(e, 'tablet')}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Mobile Image upload */}
                    <div className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3 items-center justify-between text-center relative bg-slate-50/30">
                      <div className="flex flex-col items-center">
                        <Upload size={20} className="text-slate-400 mb-1" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Mobile Override</span>
                        <span className="text-[9px] text-slate-400 font-semibold mt-0.5">Auto-Generated if empty</span>
                      </div>

                      {mobilePreview ? (
                        <div className="h-16 w-12 bg-slate-100 rounded-lg overflow-hidden border border-gray-200 relative group">
                          <img src={mobilePreview} className="object-cover h-full w-full" alt="Mobile Preview" />
                          <button
                            type="button"
                            onClick={() => { setMobileFile(null); setMobilePreview(''); }}
                            className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black transition-colors cursor-pointer"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ) : (
                        <div className="h-16 w-12 bg-gray-100 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-[10px] text-gray-400 font-semibold select-none">
                          Auto-Resize
                        </div>
                      )}

                      <label className="px-3.5 py-1.8 bg-white hover:bg-gray-50 text-slate-600 border border-gray-200 rounded-lg font-bold text-[10px] cursor-pointer shadow-3xs transition-colors mt-1 block w-full text-center">
                        Upload
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleFileChange(e, 'mobile')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end pt-4 border-t border-gray-150 gap-3">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                  disabled={formLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs shadow-md transition-all hover:scale-[1.01] active:scale-95 cursor-pointer flex items-center gap-2"
                  disabled={formLoading}
                >
                  {formLoading ? (
                    <>
                      <RefreshCw className="animate-spin" size={14} />
                      Saving Banner...
                    </>
                  ) : (
                    'Save Campaign'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
