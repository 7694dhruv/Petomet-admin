import { useState, useEffect } from 'react';
import { useValidation } from '../components/common/ValidationProvider';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  KeyRound,
  Shield,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  UserCheck,
  UserX,
  SlidersHorizontal,
  Calendar
} from 'lucide-react';

export default function AdminManagement({ currentUser }) {
  const { showError, hideError, clearAllErrors } = useValidation();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal forms states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  // Active item details for edit/resets
  const [selectedAdmin, setSelectedAdmin] = useState(null);

  // Forms inputs
  const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'ADMIN', status: 'Active' });
  const [editForm, setEditForm] = useState({ name: '', role: 'ADMIN', isActive: true });
  const [newPassword, setNewPassword] = useState('');

  const [formLoading, setFormLoading] = useState(false);

  const fetchAdmins = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      // Build query string
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search);
      if (roleFilter !== 'All') params.append('role', roleFilter);
      if (statusFilter !== 'All') params.append('isActive', statusFilter === 'Active' ? 'true' : 'false');

      const response = await fetch(`/api/admins?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve admin list.');
      }

      setAdmins(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, [search, roleFilter, statusFilter]);

  // Handle Admin creation
  const openCreateModal = () => {
    setIsCreateOpen(true);
    setCreateForm({ name: '', email: '', password: '', confirmPassword: '', role: 'ADMIN', status: 'Active' });
    clearAllErrors();
    setError('');
    setSuccess('');
  };

  const closeCreateModal = () => {
    setIsCreateOpen(false);
    clearAllErrors();
  };

  // Handle Admin creation
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!createForm.name.trim()) {
      const el = document.getElementById('create-name');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!createForm.email.trim()) {
      const el = document.getElementById('create-email');
      showError(el, 'Please fill out this field.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(createForm.email)) {
      const el = document.getElementById('create-email');
      showError(el, 'Please enter a valid email address.');
      return;
    }
    if (!createForm.password) {
      const el = document.getElementById('create-password');
      showError(el, 'Please fill out this field.');
      return;
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(createForm.password)) {
      const el = document.getElementById('create-password');
      showError(el, 'Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.');
      return;
    }
    if (createForm.password !== createForm.confirmPassword) {
      const el = document.getElementById('create-confirmPassword');
      showError(el, 'Passwords do not match.');
      return;
    }

    setFormLoading(true);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(createForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create admin.');
      }

      setSuccess(`Admin account ${data.email} successfully created.`);
      closeCreateModal();
      fetchAdmins();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Open Edit form
  const openEditModal = (admin) => {
    setSelectedAdmin(admin);
    setEditForm({ name: admin.name, role: admin.role, isActive: admin.isActive });
    clearAllErrors();
    setIsEditOpen(true);
    setError('');
    setSuccess('');
  };

  const closeEditModal = () => {
    setIsEditOpen(false);
    clearAllErrors();
  };

  // Handle Edit submission
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!editForm.name.trim()) {
      const el = document.getElementById('edit-name');
      showError(el, 'Please fill out this field.');
      return;
    }

    setFormLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admins/${selectedAdmin._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update admin details.');
      }

      setSuccess(`Admin details for ${data.email} updated.`);
      closeEditModal();
      fetchAdmins();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Handle simple status toggling
  const handleToggleStatus = async (admin) => {
    setError('');
    setSuccess('');
    // Safeguard self deactivation
    if (admin._id === currentUser.id) {
      setError('You cannot deactivate your own active session account.');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admins/${admin._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !admin.isActive })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to change admin status.');
      }

      setSuccess(`Status changed for ${data.email} to ${data.isActive ? 'Active' : 'Inactive'}.`);
      fetchAdmins();
    } catch (err) {
      setError(err.message);
    }
  };

  // Open Reset modal
  const openResetModal = (admin) => {
    setSelectedAdmin(admin);
    setNewPassword('');
    clearAllErrors();
    setIsResetOpen(true);
    setError('');
    setSuccess('');
  };

  const closeResetModal = () => {
    setIsResetOpen(false);
    clearAllErrors();
  };

  // Handle Manual Password Reset
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!newPassword) {
      const el = document.getElementById('reset-password');
      showError(el, 'Please fill out this field.');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      const el = document.getElementById('reset-password');
      showError(el, 'Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.');
      return;
    }

    setFormLoading(true);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admins/${selectedAdmin._id}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ password: newPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to reset password.');
      }

      setSuccess(`Password override successful for ${selectedAdmin.email}.`);
      closeResetModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Handle deletion
  const handleDeleteAdmin = async (admin) => {
    setError('');
    setSuccess('');

    if (admin._id === currentUser.id) {
      setError('You cannot delete your own active session account.');
      return;
    }

    if (!window.confirm(`Are you sure you want to permanently delete admin "${admin.name}" (${admin.email})?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admins/${admin._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete admin.');
      }

      setSuccess('Admin account successfully deleted.');
      fetchAdmins();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="text-blue-600" size={24} />
            Admin Account Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">Super Admin control panel: manage login authorization credentials, edit roles, and suspend sessions.</p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-100 hover:shadow-lg cursor-pointer"
        >
          <Plus size={16} />
          Create New Admin
        </button>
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

      {/* Filters & Control bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search admins by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-3 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 shrink-0 col-span-2 sm:col-span-1">
                <SlidersHorizontal size={14} /> Filters:
              </span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto"
              >
                <option value="All">All Roles</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer w-full sm:w-auto"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active Accounts</option>
                <option value="Inactive">Suspended Accounts</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
            <RefreshCw className="animate-spin text-blue-600 mb-3" size={24} />
            <p className="text-sm">Fetching administrator list...</p>
          </div>
        ) : admins.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                  <th className="p-4">Name / Email</th>
                  <th className="p-4">System Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Last Activity</th>
                  <th className="p-4">Registration</th>
                  <th className="p-4">Created By</th>
                  <th className="p-4 text-right w-40">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {admins.map((admin) => {
                  const isSelf = admin._id === currentUser.id;
                  const creationDate = new Date(admin.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  });
                  const lastLogin = admin.lastLoginAt
                    ? new Date(admin.lastLoginAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                    : 'Never';

                  return (
                    <tr key={admin._id} className="hover:bg-slate-50/50 group transition-colors">
                      {/* Name & Email */}
                      <td className="p-4">
                        <div>
                          <span className="font-semibold text-slate-900 block">{admin.name}</span>
                          <span className="text-xs text-slate-400 block font-mono">{admin.email}</span>
                        </div>
                      </td>

                      {/* System Role */}
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${admin.role === 'SUPER_ADMIN'
                            ? 'bg-purple-50 text-purple-700 border border-purple-100'
                            : 'bg-blue-50 text-blue-700 border border-blue-100'
                          }`}>
                          <Shield size={12} />
                          {admin.role}
                        </span>
                      </td>

                      {/* Status Toggle Switch */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(admin)}
                            disabled={isSelf}
                            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${admin.isActive ? 'bg-emerald-500' : 'bg-slate-300'
                              } ${isSelf ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                            title={isSelf ? 'Self deactivation disabled' : 'Toggle account status'}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${admin.isActive ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                          <span className={`text-xs font-bold ${admin.isActive ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {admin.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </div>
                      </td>

                      {/* Last Login */}
                      <td className="p-4 text-xs font-medium text-slate-600">
                        {lastLogin}
                      </td>

                      {/* Registration */}
                      <td className="p-4 text-xs">
                        <span className="flex items-center gap-1.5 text-slate-500">
                          <Calendar size={12} className="text-slate-400" />
                          {creationDate}
                        </span>
                      </td>

                      {/* Created By */}
                      <td className="p-4 text-xs">
                        {admin.createdBy ? (
                          <div>
                            <span className="font-semibold text-slate-700 block">{admin.createdBy.name}</span>
                            <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">{admin.createdBy.email}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">System Seed</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openResetModal(admin)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer"
                            title="Reset Password"
                          >
                            <KeyRound size={16} />
                          </button>
                          <button
                            onClick={() => openEditModal(admin)}
                            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                            title="Edit Details"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteAdmin(admin)}
                            disabled={isSelf}
                            className={`p-1.5 rounded-lg transition-all ${isSelf
                                ? 'text-slate-200 cursor-not-allowed'
                                : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                              }`}
                            title={isSelf ? 'Self deletion disabled' : 'Delete Account'}
                          >
                            <Trash2 size={16} />
                          </button>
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
            <Users className="mx-auto mb-3 text-slate-300 animate-pulse" size={36} />
            <p className="font-semibold text-sm">No administrators matched your filters.</p>
            <p className="text-xs text-gray-400 mt-1">Try broadening your search query string or filter sets.</p>
          </div>
        )}
      </div>

      {/* Modal: Create Admin */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                <Users size={18} className="text-blue-600" />
                Register New Administrator
              </h3>
              <button
                onClick={closeCreateModal}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4" noValidate>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="create-name"
                  type="text"
                  value={createForm.name}
                  onChange={(e) => {
                    setCreateForm({ ...createForm, name: e.target.value });
                    if (e.target.value.trim()) hideError(document.getElementById('create-name'));
                  }}
                  placeholder="Dhruv Mojila"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Corporate Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="create-email"
                  type="email"
                  value={createForm.email}
                  onChange={(e) => {
                    setCreateForm({ ...createForm, email: e.target.value });
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (emailRegex.test(e.target.value)) hideError(document.getElementById('create-email'));
                  }}
                  placeholder="dhruv@solyug.com"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Temporary Password <span className="text-red-500">*</span>
                </label>
                <input
                  id="create-password"
                  type="password"
                  value={createForm.password}
                  onChange={(e) => {
                    setCreateForm({ ...createForm, password: e.target.value });
                    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
                    if (passwordRegex.test(e.target.value)) hideError(document.getElementById('create-password'));
                  }}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  id="create-confirmPassword"
                  type="password"
                  value={createForm.confirmPassword || ''}
                  onChange={(e) => {
                    setCreateForm({ ...createForm, confirmPassword: e.target.value });
                    if (e.target.value === createForm.password) hideError(document.getElementById('create-confirmPassword'));
                  }}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">System Role Privilege</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                >
                  <option value="ADMIN">ADMIN (Standard Admin)</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN (Full privileges)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Account Status</label>
                <select
                  value={createForm.status || 'Active'}
                  onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : 'Register Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Admin */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">
                Modify Admin Details
              </h3>
              <button
                onClick={closeEditModal}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4" noValidate>
              <div>
                <span className="text-xs font-bold text-slate-400 block mb-1">TARGET EMAIL</span>
                <span className="text-sm font-semibold text-slate-800 font-mono block">{selectedAdmin?.email}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={editForm.name}
                  onChange={(e) => {
                    setEditForm({ ...editForm, name: e.target.value });
                    if (e.target.value.trim()) hideError(document.getElementById('edit-name'));
                  }}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Role Privilege</label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  disabled={selectedAdmin?._id === currentUser.id}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer disabled:opacity-60"
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.isActive}
                    disabled={selectedAdmin?._id === currentUser.id}
                    onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4 disabled:opacity-60"
                  />
                  Active and Allowed to Login
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reset Password */}
      {isResetOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                <KeyRound size={18} className="text-blue-600" />
                Override Admin Password
              </h3>
              <button
                onClick={closeResetModal}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="p-6 space-y-4" noValidate>
              <div>
                <span className="text-xs font-bold text-slate-400 block mb-1">TARGET EMAIL</span>
                <span className="text-sm font-semibold text-slate-800 font-mono block">{selectedAdmin?.email}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  New Secure Password <span className="text-red-500">*</span>
                </label>
                <input
                  id="reset-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
                    if (passwordRegex.test(e.target.value)) hideError(document.getElementById('reset-password'));
                  }}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  autoFocus
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeResetModal}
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
