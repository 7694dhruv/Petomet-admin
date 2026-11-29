import { useState, useEffect, useRef } from 'react';
import { Menu, Search, Bell, User, Mail, Shield, LogOut } from 'lucide-react';

export default function Navbar({ onToggleSidebar, user, onLogout }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase()
    : 'DM';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10 font-sans">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar} 
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer"
        >
          <Menu size={20} />
        </button>
        <div className="relative max-w-xs hidden sm:block">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search analytics..." 
            className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-64"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <hr className="w-px h-6 bg-gray-200" />

        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-50 transition-all duration-200 text-left cursor-pointer focus:outline-none"
          >
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-sm shadow-inner shrink-0">
              {initials}
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-semibold leading-none text-slate-800">{user?.name || 'Dhruv Mojila'}</p>
              <p className="text-xs text-gray-400 mt-1">{user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}</p>
            </div>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 sm:w-72 bg-white rounded-2xl border border-gray-200 shadow-xl py-4 z-50 transition-all">
              <div className="px-5 pb-3 border-b border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-lg shadow-inner shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 text-sm leading-tight truncate">{user?.name || 'Dhruv Mojila'}</h4>
                  <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1 truncate">
                    <Mail size={12} className="shrink-0 text-gray-400" />
                    {user?.email || 'dhruv@solyug.com'}
                  </p>
                  <p className="text-[10px] text-blue-700 font-semibold mt-1 bg-blue-50 px-2 py-0.5 rounded-full inline-block">
                    {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
                  </p>
                </div>
              </div>

              <div className="py-2.5">
                <div className="px-5 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Quick Details
                </div>
                <div className="px-5 py-1.5 flex justify-between text-xs text-slate-600 hover:bg-slate-50 transition-colors">
                  <span className="font-medium text-slate-400">Account status:</span>
                  <span className="font-medium text-emerald-600 flex items-center gap-1">
                    {user?.isActive ? 'Active' : 'Deactivated'}
                  </span>
                </div>
                <div className="px-5 py-1.5 flex justify-between text-xs text-slate-600 hover:bg-slate-50 transition-colors">
                  <span className="font-medium text-slate-400">Access Level:</span>
                  <span className="font-medium text-blue-600 flex items-center gap-1">
                    <Shield size={12} /> {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Standard Admin'}
                  </span>
                </div>
              </div>

              <div className="px-4 pt-2 border-t border-gray-100 space-y-2">
                <a
                  href="#ourprofile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center justify-center gap-2 w-full text-center text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 py-2.5 px-4 rounded-xl border border-blue-200/50 shadow-sm transition-all cursor-pointer"
                >
                  <User size={14} />
                  View Profile
                </a>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    onLogout();
                  }}
                  className="flex items-center justify-center gap-2 w-full text-center text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 py-2.5 px-4 rounded-xl border border-rose-100/50 shadow-sm transition-all cursor-pointer"
                >
                  <LogOut size={14} />
                  Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}