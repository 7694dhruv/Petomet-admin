import { useState } from 'react';
import { useValidation } from '../components/common/ValidationProvider';
import { User, Mail, Shield, CheckCircle2, AlertCircle, RefreshCw, Lock, LogOut } from 'lucide-react';

export default function ProfilePage({ user, onProfileUpdated, onLogout }) {
  const { showError, hideError, clearAllErrors } = useValidation();
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (!name.trim()) {
      const el = document.getElementById('profile-name');
      showError(el, 'Please fill out this field.');
      return;
    }

    setProfileLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: name.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile.');
      }

      setProfileSuccess('Profile details successfully updated.');
      onProfileUpdated(data);
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (!currentPassword) {
      const el = document.getElementById('profile-current-password');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!newPassword) {
      const el = document.getElementById('profile-new-password');
      showError(el, 'Please fill out this field.');
      return;
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      const el = document.getElementById('profile-new-password');
      showError(el, 'Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      const el = document.getElementById('profile-confirm-password');
      showError(el, 'New passwords do not match.');
      return;
    }

    setPasswordLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update password.');
      }

      setPasswordSuccess('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase()
    : 'DM';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden font-sans">
      {/* Hero Banner Header */}
      <div className="h-40 bg-gradient-to-r from-blue-600 to-indigo-700 w-full"></div>

      <div className="px-6 pb-8 -mt-16">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Left Side: Avatar Card */}
          <div className="flex flex-col items-center text-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm w-full lg:w-80 shrink-0">
            {/* Initials Avatar */}
            <div className="w-24 h-24 bg-blue-50 rounded-full border-4 border-white shadow-md flex items-center justify-center text-3xl font-bold text-blue-600">
              {initials}
            </div>
            
            <h1 className="mt-4 text-xl font-bold text-slate-900">{user?.name}</h1>
            
            {/* Role Badge */}
            <p className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full mt-2 border border-blue-100">
              {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Standard Admin'}
            </p>
            
            {/* Metadata info */}
            <div className="w-full mt-6 space-y-3 text-left border-t border-slate-100 pt-6 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-slate-400 shrink-0" />
                <span className="truncate select-all">{user?.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield size={14} className="text-slate-400 shrink-0" />
                <span>Access: {user?.role}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span>Status: Active Session</span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 text-center text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 py-2.5 px-3 rounded-xl border border-rose-100/50 transition-colors cursor-pointer mt-6"
            >
              <LogOut size={14} />
              Log Out
            </button>
          </div>

          {/* Right Side: Configuration Forms */}
          <div className="flex-1 space-y-6 w-full pt-4 lg:pt-20">
            
            {/* Edit Profile details card */}
            <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User size={18} className="text-blue-600" />
                Profile Information
              </h2>

              {profileSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-100 flex items-center gap-2">
                  <CheckCircle2 size={14} /> {profileSuccess}
                </div>
              )}
              {profileError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-semibold border border-rose-100 flex items-center gap-2">
                  <AlertCircle size={14} /> {profileError}
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-lg" noValidate>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (e.target.value.trim()) hideError(document.getElementById('profile-name'));
                    }}
                    className="w-full px-4 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-slate-800 font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-50"
                >
                  {profileLoading ? <RefreshCw size={14} className="animate-spin" /> : 'Save Profile Changes'}
                </button>
              </form>
            </div>

            {/* Change Password card */}
            <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Lock size={18} className="text-blue-600" />
                Update Master Password
              </h2>

              {passwordSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-100 flex items-center gap-2">
                  <CheckCircle2 size={14} /> {passwordSuccess}
                </div>
              )}
              {passwordError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-semibold border border-rose-100 flex items-center gap-2">
                  <AlertCircle size={14} /> {passwordError}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg" noValidate>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Current Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="profile-current-password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (e.target.value) hideError(document.getElementById('profile-current-password'));
                    }}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    New Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="profile-new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
                      if (passwordRegex.test(e.target.value)) hideError(document.getElementById('profile-new-password'));
                    }}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Confirm New Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="profile-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (e.target.value === newPassword) hideError(document.getElementById('profile-confirm-password'));
                    }}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all disabled:opacity-50"
                >
                  {passwordLoading ? <RefreshCw size={14} className="animate-spin" /> : 'Update Password'}
                </button>
              </form>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}