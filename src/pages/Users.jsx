import { useState, useEffect } from 'react';
import { useValidation } from '../components/common/ValidationProvider';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Check,
  Building,
  User,
  Phone,
  Mail,
  FileText,
  Calendar,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  SlidersHorizontal,
  KeyRound,
  ShieldCheck,
  ShieldAlert as ShieldIcon,
  Trash,
  CornerUpLeft,
  Image,
  Globe,
  MapPin,
  BadgeAlert
} from 'lucide-react';

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

export default function UsersPage({ viewMode, currentUser }) {
  const { showError, hideError, clearAllErrors } = useValidation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search, Filter, Sort, Pagination
  const [search, setSearch] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('All');
  const [emailVerifyFilter, setEmailVerifyFilter] = useState('All');
  const [mobileVerifyFilter, setMobileVerifyFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const itemsPerPage = 5;

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Forms
  const [formData, setFormData] = useState({
    full_name: '',
    company_name: '',
    email: '',
    country_code: '+91',
    mobile_number: '',
    registered_address: '',
    password: '',
    gst: '',
    is_email_verified: false,
    is_mobile_verified: false,
    isActive: true
  });
  const [logoFile, setLogoFile] = useState(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  // Fetch B2B Users from Backend APIs
  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();

      params.append('page', currentPage);
      params.append('limit', itemsPerPage);
      params.append('sort', sortBy);
      if (search.trim()) params.append('search', search);

      // Tab overrides or dropdown selectors
      if (viewMode === 'active') {
        params.append('isActive', 'true');
      } else if (viewMode === 'inactive') {
        params.append('isActive', 'false');
      } else if (isActiveFilter !== 'All') {
        params.append('isActive', isActiveFilter === 'Active' ? 'true' : 'false');
      }

      if (emailVerifyFilter !== 'All') {
        params.append('is_email_verified', emailVerifyFilter === 'Verified' ? 'true' : 'false');
      }
      if (mobileVerifyFilter !== 'All') {
        params.append('is_mobile_verified', mobileVerifyFilter === 'Verified' ? 'true' : 'false');
      }

      const endpoint = viewMode === 'deleted' ? '/api/users/deleted' : '/api/users';
      const response = await fetch(`${endpoint}?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve B2B users list.');
      }

      if (viewMode === 'deleted') {
        // Deleted API returns a list directly or structure
        if (data.users) {
          setUsers(data.users);
          setTotalPages(data.totalPages || 1);
          setTotalUsers(data.totalUsers || data.users.length);
        } else {
          setUsers(data);
          setTotalPages(1);
          setTotalUsers(data.length);
        }
      } else {
        setUsers(data.users || []);
        setTotalPages(data.totalPages || 1);
        setTotalUsers(data.totalUsers || 0);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [viewMode, search, isActiveFilter, emailVerifyFilter, mobileVerifyFilter, sortBy]);

  useEffect(() => {
    fetchUsers();
  }, [viewMode, search, isActiveFilter, emailVerifyFilter, mobileVerifyFilter, sortBy, currentPage]);

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      alert('Access Denied. Only Super Administrators can register new B2B user accounts.');
      return;
    }
    setSelectedUser(null);
    setLogoFile(null);
    setFormData({
      full_name: '',
      company_name: '',
      email: '',
      country_code: '+91',
      mobile_number: '',
      registered_address: '',
      password: '',
      gst: '',
      is_email_verified: false,
      is_mobile_verified: false,
      isActive: true
    });
    setError('');
    setSuccess('');
    clearAllErrors();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setLogoFile(null);
    setFormData({
      full_name: user.full_name,
      company_name: user.company_name,
      email: user.email,
      country_code: user.country_code || '+91',
      mobile_number: String(user.mobile_number),
      registered_address: user.registered_address,
      password: '', // do not display password
      gst: user.gst,
      is_email_verified: user.is_email_verified,
      is_mobile_verified: user.is_mobile_verified,
      isActive: user.isActive
    });
    setError('');
    setSuccess('');
    clearAllErrors();
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    clearAllErrors();
  };

  const handleOpenPreview = (user) => {
    setSelectedUser(user);
    setIsPreviewOpen(true);
  };

  const handleOpenReset = (user) => {
    if (!isSuperAdmin) {
      alert('Access Denied. Only Super Administrators are permitted to reset user passwords.');
      return;
    }
    setSelectedUser(user);
    setResetPasswordVal('');
    setError('');
    setSuccess('');
    clearAllErrors();
    setIsResetOpen(true);
  };

  const handleCloseReset = () => {
    setIsResetOpen(false);
    clearAllErrors();
  };

  // Submit create or edit form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.full_name.trim()) {
      const el = document.getElementById('user-full-name');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!formData.company_name.trim()) {
      const el = document.getElementById('user-company-name');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!formData.email.trim()) {
      const el = document.getElementById('user-email');
      showError(el, 'Please fill out this field.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      const el = document.getElementById('user-email');
      showError(el, 'Please enter a valid email address.');
      return;
    }
    if (!formData.gst.trim()) {
      const el = document.getElementById('user-gst');
      showError(el, 'Please fill out this field.');
      return;
    }
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstRegex.test(formData.gst.toUpperCase())) {
      const el = document.getElementById('user-gst');
      showError(el, 'Please enter a valid 15-character GSTIN format.');
      return;
    }
    if (!formData.country_code.trim()) {
      const el = document.getElementById('user-country-code');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!formData.mobile_number.trim()) {
      const el = document.getElementById('user-mobile-number');
      showError(el, 'Please fill out this field.');
      return;
    }
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.mobile_number)) {
      const el = document.getElementById('user-mobile-number');
      showError(el, 'Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!selectedUser) {
      if (!formData.password) {
        const el = document.getElementById('user-password');
        showError(el, 'Please fill out this field.');
        return;
      }
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        const el = document.getElementById('user-password');
        showError(el, 'Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.');
        return;
      }
    }
    if (!formData.registered_address.trim()) {
      const el = document.getElementById('user-address');
      showError(el, 'Please fill out this field.');
      return;
    }

    setFormLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const submitData = new FormData();

      // Append text fields
      Object.keys(formData).forEach(key => {
        if (key === 'password' && selectedUser) {
          // Skip password field on edit mode
          return;
        }
        submitData.append(key, formData[key]);
      });

      // Append file
      if (logoFile) {
        submitData.append('company_logo', logoFile);
      }

      const method = selectedUser ? 'PUT' : 'POST';
      const endpoint = selectedUser ? `/api/users/${selectedUser._id}` : '/api/users';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: submitData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error occurred during form submission.');
      }

      setSuccess(selectedUser ? `User details updated successfully.` : `B2B User account successfully registered.`);
      handleCloseForm();
      fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Toggling status
  const handleToggleStatus = async (user) => {
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/users/${user._id}/toggle-status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to toggle account status.');
      }

      setSuccess(`Account status updated: ${user.full_name} is now ${data.isActive ? 'Active' : 'Inactive'}.`);
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Verification states
  const handleToggleEmailVerify = async (user) => {
    if (!isSuperAdmin) return;
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/users/${user._id}/verify-email`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to verify email.');
      }

      setSuccess(`Email verification updated: ${user.full_name} set to ${data.is_email_verified ? 'Verified' : 'Unverified'}.`);
      fetchUsers();
      if (isPreviewOpen && selectedUser?._id === user._id) {
        setSelectedUser(prev => ({ ...prev, is_email_verified: data.is_email_verified }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleMobileVerify = async (user) => {
    if (!isSuperAdmin) return;
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/users/${user._id}/verify-mobile`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to verify mobile.');
      }

      setSuccess(`Mobile verification updated: ${user.full_name} set to ${data.is_mobile_verified ? 'Verified' : 'Unverified'}.`);
      fetchUsers();
      if (isPreviewOpen && selectedUser?._id === user._id) {
        setSelectedUser(prev => ({ ...prev, is_mobile_verified: data.is_mobile_verified }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Password reset override submission
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!resetPasswordVal) {
      const el = document.getElementById('user-reset-password');
      showError(el, 'Please fill out this field.');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(resetPasswordVal)) {
      const el = document.getElementById('user-reset-password');
      showError(el, 'Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.');
      return;
    }

    setFormLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/users/${selectedUser._id}/reset-password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ password: resetPasswordVal })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to reset password.');
      }

      setSuccess(`Password override successful for ${selectedUser.full_name}.`);
      handleCloseReset();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Soft delete action
  const handleSoftDelete = async (user) => {
    if (!isSuperAdmin) {
      alert('Access Denied. Only Super Administrators can delete user profiles.');
      return;
    }
    if (!window.confirm(`Are you sure you want to soft delete the user account for "${user.full_name}"? This will move it to the deleted users repository.`)) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/users/${user._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to soft delete.');
      }

      setSuccess(`User account ${user.full_name} moved to trash successfully.`);
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Restore action
  const handleRestore = async (user) => {
    if (!isSuperAdmin) return;
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/users/${user._id}/restore`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to restore user.');
      }

      setSuccess(`User account ${user.full_name} successfully restored to active status.`);
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Permanent Delete action
  const handlePermanentDelete = async (user) => {
    if (!isSuperAdmin) return;
    if (!window.confirm(`WARNING: Are you sure you want to PERMANENTLY delete user "${user.full_name}"? This action is irreversible and will purge their data completely.`)) {
      return;
    }
    if (!window.confirm(`FINAL CONFIRMATION: Please verify again. Delete "${user.full_name}" permanent?`)) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/users/${user._id}/permanent`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to permanently delete.');
      }

      setSuccess(`User account ${user.full_name} has been permanently purged from the database.`);
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Generate Page Title & Icon
  const getHeaderInfo = () => {
    switch (viewMode) {
      case 'active':
        return { title: 'Active B2B Users', desc: 'Manage procurement-ready partner profiles and active admin dashboards.' };
      case 'inactive':
        return { title: 'Inactive B2B Users', desc: 'Access dormant, suspended, or newly created accounts awaiting verification.' };
      case 'deleted':
        return { title: 'Deleted Users Directory', desc: 'Secure repository of soft-deleted partner companies. Restore or purge files permanently.' };
      default:
        return { title: 'B2B Users Management', desc: 'Central command panel: register corporate profiles, inspect GSTIN details, and audit status.' };
    }
  };

  const header = getHeaderInfo();

  return (
    <div className="space-y-6 font-sans">
      {/* Header section with Role Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="text-blue-600" size={24} />
            {header.title}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{header.desc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Create User Button */}
          {isSuperAdmin && viewMode !== 'deleted' && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-100 hover:shadow-lg cursor-pointer shrink-0"
            >
              <Plus size={16} />
              Register User
            </button>
          )}

          {/* Role Status Panel */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600">
            <ShieldIcon size={14} className={isSuperAdmin ? 'text-purple-600 animate-pulse' : 'text-blue-600'} />
            Role: <span className={isSuperAdmin ? 'text-purple-700' : 'text-blue-700'}>{currentUser?.role}</span>
          </div>
        </div>
      </div>

      {/* Success/Error Alerts */}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-sm font-semibold border border-emerald-100 flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 size={16} className="text-emerald-600" /> {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 text-rose-800 text-sm font-semibold border border-rose-100 flex items-center gap-2 animate-in fade-in duration-200">
          <AlertCircle size={16} className="text-rose-600" /> {error}
        </div>
      )}

      {/* Search & Filter Panel */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="flex flex-col lg:flex-row gap-3 flex-1">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by name, company, email, phone, or GST..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full font-medium"
              />
            </div>

            {/* Dropdown Filters */}
            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:flex-wrap lg:flex-nowrap">
              {viewMode === 'all' && (
                <select
                  value={isActiveFilter}
                  onChange={(e) => setIsActiveFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium text-slate-700 cursor-pointer w-full sm:w-auto"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active Users</option>
                  <option value="Inactive">Inactive Users</option>
                </select>
              )}

              {viewMode !== 'deleted' && (
                <>
                  <select
                    value={emailVerifyFilter}
                    onChange={(e) => setEmailVerifyFilter(e.target.value)}
                    className="px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium text-slate-700 cursor-pointer w-full sm:w-auto"
                  >
                    <option value="All">Email: All</option>
                    <option value="Verified">Email: Verified</option>
                    <option value="Unverified">Email: Unverified</option>
                  </select>

                  <select
                    value={mobileVerifyFilter}
                    onChange={(e) => setMobileVerifyFilter(e.target.value)}
                    className="px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium text-slate-700 cursor-pointer w-full sm:w-auto"
                  >
                    <option value="All">Mobile: All</option>
                    <option value="Verified">Mobile: Verified</option>
                    <option value="Unverified">Mobile: Unverified</option>
                  </select>
                </>
              )}

              {/* Sort Selector */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium text-slate-700 cursor-pointer w-full sm:w-auto col-span-2 sm:col-span-1"
              >
              {viewMode === 'deleted' ? (
                <>
                  <option value="deletedNewest">Deleted Date: Newest</option>
                  <option value="deletedOldest">Deleted Date: Oldest</option>
                </>
              ) : (
                <>
                  <option value="newest">Created: Newest</option>
                  <option value="oldest">Created: Oldest</option>
                </>
              )}
              <option value="nameAsc">Name: A-Z</option>
              <option value="nameDesc">Name: Z-A</option>
              <option value="companyAsc">Company: A-Z</option>
              <option value="companyDesc">Company: Z-A</option>
              <option value="gstAsc">GST Number: A-Z</option>
              <option value="gstDesc">GST Number: Z-A</option>
            </select>
          </div>
        </div>
      </div>
    </div>

      {/* Directory Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin text-blue-600 mb-3" size={28} />
            <p className="text-sm font-semibold">Fetching user records...</p>
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                  <th className="p-4">Logo & Company</th>
                  <th className="p-4">User Details</th>
                  <th className="p-4">GST Number</th>
                  <th className="p-4">Email status</th>
                  <th className="p-4">Mobile status</th>
                  {viewMode === 'deleted' ? (
                    <>
                      <th className="p-4">Deleted Date</th>
                      <th className="p-4">Deleted By</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4">Status</th>
                      <th className="p-4">Created Date</th>
                    </>
                  )}
                  <th className="p-4 text-right w-40">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => {
                  const createdDate = new Date(u.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  });
                  const deletedDate = u.deletedAt ? new Date(u.deletedAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                  }) : '';

                  return (
                    <tr key={u._id} className="hover:bg-slate-50/40 group transition-colors">
                      {/* Logo & Company */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-slate-50 shrink-0">
                            {u.company_logo ? (
                              <img src={u.company_logo} alt={u.company_name} className="w-full h-full object-cover" />
                            ) : (
                              <Building className="text-slate-400" size={18} />
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {u.company_name}
                            </h4>
                            <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin size={10} />
                              {u.registered_address ? u.registered_address.slice(0, 25) + (u.registered_address.length > 25 ? '...' : '') : ''}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* User details */}
                      <td className="p-4">
                        <div>
                          <span className="font-bold text-slate-800 block">{u.full_name}</span>
                          <a href={`mailto:${u.email}`} className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 font-mono mt-0.5">
                            <Mail size={10} /> {u.email}
                          </a>
                          <span className="text-xs text-slate-400 block font-semibold mt-0.5">
                            {u.country_code} {u.mobile_number}
                          </span>
                        </div>
                      </td>

                      {/* GST */}
                      <td className="p-4">
                        <span className="font-mono text-xs text-slate-700 bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 rounded tracking-wider uppercase font-bold">
                          {u.gst}
                        </span>
                      </td>

                      {/* Email Verified Toggle Switch */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleEmailVerify(u)}
                            disabled={!isSuperAdmin}
                            className={`relative inline-flex h-6 w-11 shrink-0 transition-colors duration-200 ease-in-out rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${u.is_email_verified ? 'bg-emerald-500' : 'bg-slate-300'
                              } ${isSuperAdmin ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                            title={isSuperAdmin ? 'Click to toggle email verification' : ''}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${u.is_email_verified ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                          <span className={`text-xs font-bold ${u.is_email_verified ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {u.is_email_verified ? 'Verified' : 'Unverified'}
                          </span>
                        </div>
                      </td>

                                
                      {/* Mobile Verified Toggle Switch */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleMobileVerify(u)}
                            disabled={!isSuperAdmin}
                            className={`relative inline-flex h-6 w-11 shrink-0 transition-colors duration-200 ease-in-out rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${u.is_mobile_verified ? 'bg-emerald-500' : 'bg-slate-300'
                              } ${isSuperAdmin ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                            title={isSuperAdmin ? 'Click to toggle mobile verification' : ''}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${u.is_mobile_verified ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                          <span className={`text-xs font-bold ${u.is_mobile_verified ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {u.is_mobile_verified ? 'Verified' : 'Unverified'}
                          </span>
                        </div>
                      </td>


                      {viewMode === 'deleted' ? (
                        <>
                          <td className="p-4 font-mono text-xs text-slate-600 font-semibold">{deletedDate}</td>
                          <td className="p-4 text-xs font-semibold text-slate-700">
                            {u.deletedBy ? u.deletedBy.name : <span className="text-slate-400 italic">Unknown</span>}
                          </td>
                        </>
                      ) : (
                        <>
                          {/* Active / Inactive Toggle Switch */}
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(u)}
                                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${u.isActive ? 'bg-emerald-500' : 'bg-slate-300'
                                  }`}
                                title={u.isActive ? 'Click to deactivate user' : 'Click to activate user'}
                              >
                                <span
                                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${u.isActive ? 'translate-x-5' : 'translate-x-0'
                                    }`}
                                />
                              </button>
                              <span className={`text-xs font-bold ${u.isActive ? 'text-emerald-700' : 'text-slate-500'}`}>
                                {u.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 font-mono text-xs text-slate-500 font-semibold">{createdDate}</td>
                        </>
                      )}

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenPreview(u)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>

                          {viewMode === 'deleted' ? (
                            <>
                              {isSuperAdmin && (
                                <>
                                  <button
                                    onClick={() => handleRestore(u)}
                                    className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                                    title="Restore User Account"
                                  >
                                    <CornerUpLeft size={16} />
                                  </button>
                                  <button
                                    onClick={() => handlePermanentDelete(u)}
                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                    title="Permanently Delete User"
                                  >
                                    <Trash size={16} />
                                  </button>
                                </>
                              )}
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleOpenEdit(u)}
                                className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                                title="Edit User Information"
                              >
                                <Edit size={16} />
                              </button>

                              {isSuperAdmin && (
                                <>
                                  <button
                                    onClick={() => handleOpenReset(u)}
                                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer"
                                    title="Override/Reset Password"
                                  >
                                    <KeyRound size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleSoftDelete(u)}
                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                    title="Soft Delete User"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <Users className="mx-auto mb-3 text-slate-300 animate-pulse" size={38} />
            <p className="font-semibold text-sm">No user records found.</p>
            <p className="text-xs text-gray-400 mt-1">Try adapting your search parameters or query filters.</p>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
            <span className="text-xs text-slate-500 font-semibold">
              Showing <span className="font-bold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-bold text-slate-700">
                {currentPage * itemsPerPage > totalUsers ? totalUsers : currentPage * itemsPerPage}
              </span>{' '}
              of <span className="font-bold text-slate-700">{totalUsers}</span> users
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === 1
                  ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                  : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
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
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === totalPages
                  ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                  : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                  }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: View Details */}
      {isPreviewOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center">
                  {selectedUser.company_logo ? (
                    <img src={selectedUser.company_logo} alt={selectedUser.company_name} className="w-full h-full object-cover" />
                  ) : (
                    <Building className="text-slate-400" size={22} />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    {selectedUser.company_name}
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${selectedUser.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      : 'bg-rose-50 text-rose-500 border-rose-100'
                      }`}>{selectedUser.isActive ? 'Active' : 'Inactive'}</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">GSTIN Identification: {selectedUser.gst}</p>
                </div>
              </div>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="p-1 hover:bg-slate-200/60 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* General Information */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                    <User size={14} className="text-blue-500" />
                    Contact & Authority Details
                  </h4>
                  <div className="grid grid-cols-1 gap-2.5 text-sm">
                    <div className="flex">
                      <span className="text-slate-400 font-medium w-28 shrink-0">Full Name:</span>
                      <span className="text-slate-800 font-bold">{selectedUser.full_name}</span>
                    </div>
                    <div className="flex">
                      <span className="text-slate-400 font-medium w-28 shrink-0">Email:</span>
                      <a href={`mailto:${selectedUser.email}`} className="text-blue-600 font-bold hover:underline font-mono">{selectedUser.email}</a>
                    </div>
                    <div className="flex">
                      <span className="text-slate-400 font-medium w-28 shrink-0">Mobile Number:</span>
                      <span className="text-slate-800 font-bold">{selectedUser.country_code} {selectedUser.mobile_number}</span>
                    </div>
                    <div className="flex">
                      <span className="text-slate-400 font-medium w-28 shrink-0">GSTIN Number:</span>
                      <span className="text-slate-800 font-mono font-bold tracking-wider">{selectedUser.gst}</span>
                    </div>
                  </div>
                </div>

                {/* Verification & Status details */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-blue-500" />
                    Verification Checkpoints
                  </h4>
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Email Verification:</span>
                      <button
                        onClick={() => handleToggleEmailVerify(selectedUser)}
                        disabled={!isSuperAdmin}
                        className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all border ${selectedUser.is_email_verified
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                          } ${isSuperAdmin ? 'cursor-pointer hover:bg-opacity-80' : 'cursor-default'}`}
                      >
                        <Check size={12} className={selectedUser.is_email_verified ? 'text-emerald-600' : 'text-slate-400'} />
                        {selectedUser.is_email_verified ? 'Verified Address' : 'Pending Verification'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Mobile Verification:</span>
                      <button
                        onClick={() => handleToggleMobileVerify(selectedUser)}
                        disabled={!isSuperAdmin}
                        className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all border ${selectedUser.is_mobile_verified
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                          } ${isSuperAdmin ? 'cursor-pointer hover:bg-opacity-80' : 'cursor-default'}`}
                      >
                        <Check size={12} className={selectedUser.is_mobile_verified ? 'text-emerald-600' : 'text-slate-400'} />
                        {selectedUser.is_mobile_verified ? 'Verified Number' : 'Pending Verification'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Office Address */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                  <MapPin size={14} className="text-blue-500" />
                  Registered Corporate Address
                </h4>
                <p className="text-sm text-slate-700 font-medium leading-relaxed bg-slate-50 border border-slate-100 p-4 rounded-xl font-medium">
                  {selectedUser.registered_address}
                </p>
              </div>

              {/* Deletion Metadata if Soft-Deleted */}
              {selectedUser.isDeleted && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs space-y-2 text-rose-800 font-medium animate-pulse">
                  <h4 className="font-bold flex items-center gap-1.5 uppercase tracking-wide">
                    <BadgeAlert size={14} className="text-rose-600" />
                    Soft Deletion Record Details
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div>Deleted Timestamp: {new Date(selectedUser.deletedAt).toLocaleString()}</div>
                    <div>Deleted By: {selectedUser.deletedBy ? `${selectedUser.deletedBy.name} (${selectedUser.deletedBy.email})` : 'System'}</div>
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="text-[10px] text-slate-400 flex justify-between font-mono pt-2 border-t border-slate-100">
                <span>Account Created: {new Date(selectedUser.createdAt).toLocaleString()}</span>
                <span>Last Updated: {new Date(selectedUser.updatedAt).toLocaleString()}</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              {viewMode === 'deleted' && isSuperAdmin && (
                <>
                  <button
                    onClick={() => { handleRestore(selectedUser); setIsPreviewOpen(false); }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-sm transition-all"
                  >
                    Restore Profile
                  </button>
                  <button
                    onClick={() => { handlePermanentDelete(selectedUser); setIsPreviewOpen(false); }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-sm transition-all"
                  >
                    Permanently Purge
                  </button>
                </>
              )}
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="px-5 py-2 bg-slate-700 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl cursor-pointer shadow-sm transition-all"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create or Edit User */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Form Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                <Users size={20} className="text-blue-600" />
                {selectedUser ? 'Edit B2B User Account' : 'Register New B2B User'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-4" noValidate>
              {/* Validation error message box */}
              {error && (
                <div className="p-3 bg-rose-50 text-rose-700 text-xs font-semibold rounded-xl border border-rose-100 flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* Full Name & Company Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="user-full-name"
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => {
                      setFormData({ ...formData, full_name: e.target.value });
                      if (e.target.value.trim()) hideError(document.getElementById('user-full-name'));
                    }}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="user-company-name"
                    type="text"
                    value={formData.company_name}
                    onChange={(e) => {
                      setFormData({ ...formData, company_name: e.target.value });
                      if (e.target.value.trim()) hideError(document.getElementById('user-company-name'));
                    }}
                    placeholder="e.g. Adani Solar Ltd"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                  />
                </div>
              </div>

              {/* Email & GST */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Corporate Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="user-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                      if (emailRegex.test(e.target.value)) hideError(document.getElementById('user-email'));
                    }}
                    placeholder="e.g. j.doe@company.com"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    GST Number (GSTIN) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="user-gst"
                    type="text"
                    value={formData.gst}
                    onChange={(e) => {
                      setFormData({ ...formData, gst: e.target.value });
                      const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
                      if (gstRegex.test(e.target.value.toUpperCase())) hideError(document.getElementById('user-gst'));
                    }}
                    placeholder="e.g. 24AAACA1234A1Z5"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono tracking-wider uppercase font-bold text-slate-800"
                  />
                </div>
              </div>

              {/* Mobile Number & Country Code */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Country Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="user-country-code"
                    type="text"
                    value={formData.country_code}
                    onChange={(e) => {
                      setFormData({ ...formData, country_code: e.target.value });
                      if (e.target.value.trim()) hideError(document.getElementById('user-country-code'));
                    }}
                    placeholder="+91"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="user-mobile-number"
                    type="number"
                    value={formData.mobile_number}
                    onChange={(e) => {
                      setFormData({ ...formData, mobile_number: e.target.value });
                      const phoneRegex = /^[6-9]\d{9}$/;
                      if (phoneRegex.test(e.target.value)) hideError(document.getElementById('user-mobile-number'));
                    }}
                    placeholder="9876543210"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                  />
                </div>
              </div>

              {/* Password (Only on create) */}
              {!selectedUser && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Temporary Login Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="user-password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
                      if (passwordRegex.test(e.target.value)) hideError(document.getElementById('user-password'));
                    }}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.
                  </p>
                </div>
              )}

              {/* Address */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Registered Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="user-address"
                  value={formData.registered_address}
                  onChange={(e) => {
                    setFormData({ ...formData, registered_address: e.target.value });
                    if (e.target.value.trim()) hideError(document.getElementById('user-address'));
                  }}
                  placeholder="Complete registered corporate address..."
                  rows={2}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                />
              </div>

              {/* Company Logo File upload */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Company Logo</label>
                <div className="flex items-center gap-3 border border-slate-200 p-3 rounded-xl bg-slate-50">
                  <div className="w-12 h-12 border border-slate-200 bg-white rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                    {logoFile ? (
                      <img src={URL.createObjectURL(logoFile)} alt="Logo preview" className="w-full h-full object-cover" />
                    ) : selectedUser?.company_logo ? (
                      <img src={selectedUser.company_logo} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Image size={20} className="text-slate-400" />
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files[0])}
                    className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-200 file:bg-white file:text-xs file:font-bold file:cursor-pointer"
                  />
                </div>
              </div>

              {/* Status checkboxes (SUPER_ADMIN and Edit mode only) */}
              <div className="flex flex-wrap gap-4 pt-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-800 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                  />
                  Account Active and Allowed Login
                </label>

                {isSuperAdmin && (
                  <>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={formData.is_email_verified}
                        onChange={(e) => setFormData({ ...formData, is_email_verified: e.target.checked })}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                      />
                      Mark Email Address Verified
                    </label>

                    <label className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={formData.is_mobile_verified}
                        onChange={(e) => setFormData({ ...formData, is_mobile_verified: e.target.checked })}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                      />
                      Mark Mobile Number Verified
                    </label>
                  </>
                )}
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-sm rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : (selectedUser ? 'Save Changes' : 'Register User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reset Password Override */}
      {isResetOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                <KeyRound size={18} className="text-blue-600" />
                Override User Password
              </h3>
              <button
                onClick={handleCloseReset}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="p-6 space-y-4" noValidate>
              <div>
                <span className="text-xs font-bold text-slate-400 block mb-1">TARGET COMPANY / USER</span>
                <span className="text-sm font-semibold text-slate-800 block">{selectedUser.company_name} / {selectedUser.full_name}</span>
                <span className="text-xs text-slate-400 block font-mono mt-0.5">{selectedUser.email}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  New Secure Password <span className="text-red-500">*</span>
                </label>
                <input
                  id="user-reset-password"
                  type="password"
                  value={resetPasswordVal}
                  onChange={(e) => {
                    setResetPasswordVal(e.target.value);
                    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
                    if (passwordRegex.test(e.target.value)) hideError(document.getElementById('user-reset-password'));
                  }}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                  autoFocus
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseReset}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : 'Override Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
