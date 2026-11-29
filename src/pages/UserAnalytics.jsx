import { useState, useEffect } from 'react';
import {
  BarChart3,
  Search,
  Users,
  Eye,
  ShoppingCart,
  Heart,
  FileSpreadsheet,
  RefreshCw,
  SlidersHorizontal,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  User,
  Building,
  KeyRound,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Monitor,
  Globe,
  Tag,
  Clock,
  LogOut,
  LogIn,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function UserAnalyticsPage({ viewTab, currentUser }) {
  const [tab, setTab] = useState(viewTab || 'dashboard'); // 'dashboard', 'logs', 'search', 'product', 'login'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Dropdown filter resources
  const [availableUsers, setAvailableUsers] = useState([]);
  const [availableProducts, setAvailableProducts] = useState([]);

  // 1. Dashboard summary stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLogins: 0,
    totalSearches: 0,
    totalProductViews: 0,
    totalCartActions: 0,
    totalWishlistActions: 0,
    totalOrders: 0
  });

  // 2. Paginated logs list
  const [logs, setLogs] = useState([]);
  const [logSearch, setLogSearch] = useState('');
  const [logAction, setLogAction] = useState('All');
  const [logUser, setLogUser] = useState('');
  const [logProduct, setLogProduct] = useState('');
  const [logStartDate, setLogStartDate] = useState('');
  const [logEndDate, setLogEndDate] = useState('');
  const [logSort, setLogSort] = useState('newest');
  const [logPage, setLogPage] = useState(1);
  const [logTotalPages, setLogTotalPages] = useState(1);
  const [logTotalCount, setLogTotalCount] = useState(0);

  // 3. Search keywords analytics
  const [searchedKeywords, setSearchedKeywords] = useState([]);

  // 4. Product analytics lists
  const [viewedProducts, setViewedProducts] = useState([]);
  const [topCartProducts, setTopCartProducts] = useState([]);
  const [topWishlistProducts, setTopWishlistProducts] = useState([]);

  // 5. Login leaderboard
  const [loginAnalytics, setLoginAnalytics] = useState([]);

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  // Sync tab state with prop changes
  useEffect(() => {
    if (viewTab) setTab(viewTab);
  }, [viewTab]);

  // Fetch filter dropdown resources
  const fetchFilterResources = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      // Fetch users
      const usersRes = await fetch('/api/users?limit=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const data = await usersRes.json();
        setAvailableUsers(data.users || []);
      }
      
      // Fetch products
      const productsRes = await fetch('/api/products?limit=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (productsRes.ok) {
        const data = await productsRes.json();
        setAvailableProducts(data.products || []);
      }
    } catch (err) {
      console.error('Failed to load filter dropdown resources:', err.message);
    }
  };

  // Fetch analytics based on active tab
  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Dashboard Overview metrics
      if (tab === 'dashboard') {
        const res = await fetch('/api/user-activity/dashboard-analytics', { headers });
        const data = await res.json();
        if (res.ok) setStats(data);
      }

      // Detailed Activity logs
      if (tab === 'logs') {
        const params = new URLSearchParams({
          page: logPage,
          limit: 10,
          sort: logSort
        });
        if (logSearch.trim()) params.append('search', logSearch);
        if (logAction !== 'All') params.append('action', logAction);
        if (logUser) params.append('userId', logUser);
        if (logProduct) params.append('productId', logProduct);
        if (logStartDate) params.append('startDate', logStartDate);
        if (logEndDate) params.append('endDate', logEndDate);

        const res = await fetch(`/api/user-activity?${params.toString()}`, { headers });
        const data = await res.json();
        if (res.ok) {
          setLogs(data.logs || []);
          setLogTotalPages(data.totalPages || 1);
          setLogTotalCount(data.totalLogs || 0);
        }
      }

      // Keyword Searches Leaderboard
      if (tab === 'search') {
        const res = await fetch('/api/user-activity/most-searched-keywords', { headers });
        const data = await res.json();
        if (res.ok) setSearchedKeywords(data || []);
      }

      // Products popular views / carts / wishlist
      if (tab === 'product') {
        const [viewedRes, cartRes, wishlistRes] = await Promise.all([
          fetch('/api/user-activity/most-viewed-products', { headers }),
          fetch('/api/user-activity/top-cart-products', { headers }),
          fetch('/api/user-activity/top-wishlist-products', { headers })
        ]);

        if (viewedRes.ok) setViewedProducts(await viewedRes.json());
        if (cartRes.ok) setTopCartProducts(await cartRes.json());
        if (wishlistRes.ok) setTopWishlistProducts(await wishlistRes.json());
      }

      // User log-in frequency
      if (tab === 'login') {
        const res = await fetch('/api/user-activity/login-analytics', { headers });
        const data = await res.json();
        if (res.ok) setLoginAnalytics(data || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilterResources();
  }, []);

  useEffect(() => {
    fetchAnalyticsData();
  }, [tab, logPage, logSearch, logAction, logUser, logProduct, logStartDate, logEndDate, logSort]);

  // Handle CSV Report Export
  const handleExportCSV = async () => {
    if (!isSuperAdmin) {
      alert('Access Denied. Only Super Administrators can export activity logs reports.');
      return;
    }
    
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (logSearch.trim()) params.append('search', logSearch);
      if (logAction !== 'All') params.append('action', logAction);
      if (logStartDate) params.append('startDate', logStartDate);
      if (logEndDate) params.append('endDate', logEndDate);
      params.append('token', token);

      // Trigger standard browser download by navigating to endpoint with authorization query token
      window.location.href = `/api/user-activity/export?${params.toString()}`;
      setSuccess('Exporting activity logs CSV report started.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Export failed: ' + err.message);
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'LOGIN': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'LOGOUT': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'SEARCH': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'PRODUCT_VIEW': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'ADD_TO_CART': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'REMOVE_FROM_CART': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'ADD_TO_WISHLIST': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'REMOVE_FROM_WISHLIST': return 'bg-red-50 text-red-600 border-red-100';
      case 'ORDER_PLACED': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'ORDER_CANCELLED': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Widget */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm animate-in fade-in duration-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <BarChart3 className="text-blue-600" size={24} />
            User Activity & Platform Analytics
          </h1>
          <p className="text-sm text-gray-500 mt-1">Audit customer behaviour, search statistics, checkout funnels, and browser logistics details.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Export Report Trigger (SUPER_ADMIN only) */}
          {tab === 'logs' && isSuperAdmin && (
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-emerald-100 cursor-pointer shrink-0"
            >
              <FileSpreadsheet size={16} />
              Export CSV
            </button>
          )}

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600">
            <ShieldAlert size={14} className={isSuperAdmin ? 'text-purple-600 animate-pulse' : 'text-blue-600'} />
            System Privileges: <span className={isSuperAdmin ? 'text-purple-700' : 'text-blue-700'}>{currentUser?.role}</span>
          </div>
        </div>
      </div>

      {/* Success/Error Notices */}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-sm font-semibold border border-emerald-100 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 size={16} className="text-emerald-600" /> {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 text-rose-800 text-sm font-semibold border border-rose-100 flex items-center gap-2 animate-in fade-in">
          <AlertCircle size={16} className="text-rose-600" /> {error}
        </div>
      )}

      {/* Tabs Sub Navigation bar */}
      <div className="flex border-b border-gray-200 overflow-x-auto gap-2 scrollbar-none whitespace-nowrap">
        <button
          onClick={() => { setTab('dashboard'); setLogPage(1); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer shrink-0 ${
            tab === 'dashboard' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <BarChart3 size={16} /> Overview
        </button>
        <button
          onClick={() => { setTab('logs'); setLogPage(1); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer shrink-0 ${
            tab === 'logs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Clock size={16} /> Activity Logs
        </button>
        <button
          onClick={() => { setTab('search'); setLogPage(1); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer shrink-0 ${
            tab === 'search' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Search size={16} /> Search Analytics
        </button>
        <button
          onClick={() => { setTab('product'); setLogPage(1); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer shrink-0 ${
            tab === 'product' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Tag size={16} /> Product Engagement
        </button>
        <button
          onClick={() => { setTab('login'); setLogPage(1); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer shrink-0 ${
            tab === 'login' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users size={16} /> Login Statistics
        </button>
      </div>

      {/* RENDER ACTIVE SUB PANEL */}
      {loading && tab !== 'logs' ? (
        <div className="bg-white p-16 text-center text-slate-500 border border-gray-200 rounded-2xl flex flex-col items-center justify-center shadow-xs">
          <RefreshCw className="animate-spin text-blue-600 mb-3" size={32} />
          <p className="text-sm font-semibold">Analyzing aggregated data arrays...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-6">
              {/* Summary Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Active Users</span>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalUsers}</h3>
                    <p className="text-xs text-slate-500 mt-1">B2B Registrations</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <Users size={22} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">User Logins</span>
                    <h3 className="text-2xl font-bold text-emerald-600 mt-1">{stats.totalLogins}</h3>
                    <p className="text-xs text-slate-500 mt-1">Session entry events</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                    <LogIn size={20} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Product Views</span>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalProductViews}</h3>
                    <p className="text-xs text-slate-500 mt-1">Catalog click events</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <Eye size={22} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Product Searches</span>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalSearches}</h3>
                    <p className="text-xs text-slate-500 mt-1">Search queries executed</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                    <Search size={20} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cart Additions</span>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalCartActions}</h3>
                    <p className="text-xs text-slate-500 mt-1">Procurement cart clicks</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                    <ShoppingCart size={20} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Wishlisted Items</span>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalWishlistActions}</h3>
                    <p className="text-xs text-slate-500 mt-1">Saved items for later</p>
                  </div>
                  <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
                    <Heart size={20} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Orders Placed</span>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalOrders}</h3>
                    <p className="text-xs text-slate-500 mt-1">Successful checkout locks</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
                    <TrendingUp size={22} />
                  </div>
                </div>
              </div>

              {/* Graphical Overview Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-2 space-y-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <TrendingUp size={18} className="text-blue-600" />
                    Interaction Engagement Ratios
                  </h3>
                  
                  {/* Premium CSS Bar Graph */}
                  <div className="space-y-4 pt-2">
                    {[
                      { name: 'Product Views', count: stats.totalProductViews, max: Math.max(stats.totalProductViews, 1), color: 'bg-indigo-500 shadow-indigo-100' },
                      { name: 'Logins', count: stats.totalLogins, max: Math.max(stats.totalProductViews, 1), color: 'bg-emerald-500 shadow-emerald-100' },
                      { name: 'Searches', count: stats.totalSearches, max: Math.max(stats.totalProductViews, 1), color: 'bg-blue-500 shadow-blue-100' },
                      { name: 'Cart Actions', count: stats.totalCartActions, max: Math.max(stats.totalProductViews, 1), color: 'bg-purple-500 shadow-purple-100' },
                      { name: 'Wishlist Clicks', count: stats.totalWishlistActions, max: Math.max(stats.totalProductViews, 1), color: 'bg-rose-500 shadow-rose-100' },
                      { name: 'Orders Placed', count: stats.totalOrders, max: Math.max(stats.totalProductViews, 1), color: 'bg-orange-500 shadow-orange-100' }
                    ].map((item, idx) => {
                      const percentage = Math.round((item.count / item.max) * 100) || 0;
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                            <span>{item.name}</span>
                            <span className="font-mono text-slate-900 font-bold">{item.count} ({percentage}%)</span>
                          </div>
                          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                            <div
                              style={{ width: `${percentage}%` }}
                              className={`h-full rounded-full transition-all duration-500 ${item.color} shadow-inner`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <ShieldAlert size={18} className="text-blue-600" />
                    Quick Actions / Operations
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      onClick={() => setTab('logs')}
                      className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl text-left transition-colors cursor-pointer group"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Inspect Raw Activity Logs</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Filter by browser, timestamp, and user.</p>
                      </div>
                      <ArrowRight size={14} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </button>

                    <button
                      onClick={() => setTab('search')}
                      className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl text-left transition-colors cursor-pointer group"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Review Most Popular Keywords</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Understand catalog demand statistics.</p>
                      </div>
                      <ArrowRight size={14} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </button>

                    <button
                      onClick={() => setTab('product')}
                      className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl text-left transition-colors cursor-pointer group"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Compare Product Engagement</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Wishlist funnel and cart metrics analysis.</p>
                      </div>
                      <ArrowRight size={14} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DETAILED ACTIVITY LOGS TABLE */}
          {tab === 'logs' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Filter controls panel */}
              <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {/* Realtime Search input */}
                  <div className="relative col-span-2 lg:col-span-1">
                    <Search className="absolute left-3 top-3 text-gray-400" size={16} />
                    <input
                      type="text"
                      placeholder="Search order ID, keywords..."
                      value={logSearch}
                      onChange={(e) => { setLogSearch(e.target.value); setLogPage(1); }}
                      className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs w-full font-medium"
                    />
                  </div>

                  {/* Action dropdown selector */}
                  <select
                    value={logAction}
                    onChange={(e) => { setLogAction(e.target.value); setLogPage(1); }}
                    className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer w-full"
                  >
                    <option value="All">All Activity Actions</option>
                    <option value="LOGIN">LOGIN</option>
                    <option value="LOGOUT">LOGOUT</option>
                    <option value="SEARCH">SEARCH</option>
                    <option value="PRODUCT_VIEW">PRODUCT_VIEW</option>
                    <option value="ADD_TO_CART">ADD_TO_CART</option>
                    <option value="REMOVE_FROM_CART">REMOVE_FROM_CART</option>
                    <option value="ADD_TO_WISHLIST">ADD_TO_WISHLIST</option>
                    <option value="REMOVE_FROM_WISHLIST">REMOVE_FROM_WISHLIST</option>
                    <option value="ORDER_PLACED">ORDER_PLACED</option>
                    <option value="ORDER_CANCELLED">ORDER_CANCELLED</option>
                    <option value="PROFILE_UPDATED">PROFILE_UPDATED</option>
                    <option value="PASSWORD_CHANGED">PASSWORD_CHANGED</option>
                  </select>

                  {/* User filter selector */}
                  <select
                    value={logUser}
                    onChange={(e) => { setLogUser(e.target.value); setLogPage(1); }}
                    className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer w-full"
                  >
                    <option value="">Filter: All Users</option>
                    {availableUsers.map(u => (
                      <option key={u._id} value={u._id}>{u.full_name} ({u.company_name})</option>
                    ))}
                  </select>

                  {/* Product filter selector */}
                  <select
                    value={logProduct}
                    onChange={(e) => { setLogProduct(e.target.value); setLogPage(1); }}
                    className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer col-span-2 lg:col-span-1 w-full"
                  >
                    <option value="">Filter: All Products</option>
                    {availableProducts.map(p => (
                      <option key={p._id} value={p._id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 border-t border-slate-100 pt-3.5">
                  {/* Start Date */}
                  <div className="flex items-center gap-2 col-span-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide shrink-0">From:</span>
                    <input
                      type="date"
                      value={logStartDate}
                      onChange={(e) => { setLogStartDate(e.target.value); setLogPage(1); }}
                      className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 text-xs font-medium text-slate-600 w-full"
                    />
                  </div>

                  {/* End Date */}
                  <div className="flex items-center gap-2 col-span-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide shrink-0">To:</span>
                    <input
                      type="date"
                      value={logEndDate}
                      onChange={(e) => { setLogEndDate(e.target.value); setLogPage(1); }}
                      className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 text-xs font-medium text-slate-600 w-full"
                    />
                  </div>

                  {/* Sort */}
                  <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide shrink-0">Sort:</span>
                    <select
                      value={logSort}
                      onChange={(e) => { setLogSort(e.target.value); setLogPage(1); }}
                      className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer w-full"
                    >
                      <option value="newest">Created: Newest</option>
                      <option value="oldest">Created: Oldest</option>
                      <option value="actionAsc">Action: A-Z</option>
                      <option value="actionDesc">Action: Z-A</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Logs Table */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden relative">
                {loading && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex flex-col items-center justify-center z-10 min-h-[200px]">
                    <RefreshCw className="animate-spin text-blue-600 mb-2" size={24} />
                    <span className="text-xs font-bold text-slate-600">Retrieving logs...</span>
                  </div>
                )}
                {logs.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-xs font-bold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                          <th className="p-4">User Name</th>
                          <th className="p-4">Company Name</th>
                          <th className="p-4">Action Type</th>
                          <th className="p-4">Linked Product</th>
                          <th className="p-4">Order ID / Keyword</th>
                          <th className="p-4">Device</th>
                          <th className="p-4">Browser</th>
                          <th className="p-4">IP Address</th>
                          <th className="p-4">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {logs.map((log) => {
                          const dateStr = new Date(log.createdAt).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          });

                          return (
                            <tr key={log._id} className="hover:bg-slate-50/50 group transition-colors">
                              <td className="p-4 font-semibold text-slate-900">
                                {log.userId?.full_name || <span className="text-slate-400 italic">Guest</span>}
                              </td>
                              <td className="p-4 font-medium text-slate-600">
                                {log.userId?.company_name || <span className="text-slate-400 italic">N/A</span>}
                              </td>
                              <td className="p-4">
                                <span className={`inline-flex items-center border px-2.5 py-0.5 rounded-full font-bold uppercase ${getActionColor(log.action)}`}>
                                  {log.action}
                                </span>
                              </td>
                              <td className="p-4 font-semibold text-slate-700">
                                {log.productId ? log.productId.name : <span className="text-slate-300">-</span>}
                              </td>
                              <td className="p-4">
                                {log.orderId ? (
                                  <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-800 font-bold border border-slate-200">
                                    {log.orderId}
                                  </span>
                                ) : log.searchKeyword ? (
                                  <span className="italic font-medium text-blue-600">
                                    "{log.searchKeyword}"
                                  </span>
                                ) : (
                                  <span className="text-slate-300">-</span>
                                )}
                              </td>
                              <td className="p-4 font-semibold text-slate-600">{log.deviceInfo}</td>
                              <td className="p-4 font-semibold text-slate-600">{log.browserInfo}</td>
                              <td className="p-4 font-mono text-slate-500 font-semibold">{log.ipAddress}</td>
                              <td className="p-4 font-mono text-slate-500 font-semibold">{dateStr}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-500">
                    <Clock className="mx-auto mb-3 text-slate-300 animate-pulse" size={32} />
                    <p className="font-semibold text-sm">No activity logs matched your queries.</p>
                    <p className="text-xs text-gray-400 mt-1">Try broadening your query filters or date range.</p>
                  </div>
                )}

                {/* Table pagination control */}
                {logTotalPages > 1 && (
                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
                    <span className="text-xs text-slate-500 font-semibold">
                      Showing page <span className="font-bold text-slate-700">{logPage}</span> of{' '}
                      <span className="font-bold text-slate-700">{logTotalPages}</span> pages ({logTotalCount} total logs)
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setLogPage(prev => Math.max(prev - 1, 1))}
                        disabled={logPage === 1}
                        className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${
                          logPage === 1
                            ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                            : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                        }`}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      {(() => {
                        const pages = [];
                        const maxVisiblePages = 5;
                        if (logTotalPages <= maxVisiblePages) {
                          for (let i = 1; i <= logTotalPages; i++) pages.push(i);
                        } else {
                          pages.push(1);
                          let start = Math.max(2, logPage - 1);
                          let end = Math.min(logTotalPages - 1, logPage + 1);
                          if (logPage <= 2) {
                            end = 3;
                          } else if (logPage >= logTotalPages - 1) {
                            start = logTotalPages - 2;
                          }
                          if (start > 2) pages.push('...');
                          for (let i = start; i <= end; i++) pages.push(i);
                          if (end < logTotalPages - 1) pages.push('...');
                          pages.push(logTotalPages);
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
                              onClick={() => setLogPage(pageNum)}
                              className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border shrink-0 cursor-pointer ${logPage === pageNum ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                              {pageNum}
                            </button>
                          );
                        });
                      })()}
                      <button
                        onClick={() => setLogPage(prev => Math.min(prev + 1, logTotalPages))}
                        disabled={logPage === logTotalPages}
                        className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${
                          logPage === logTotalPages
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
            </div>
          )}

          {/* TAB 3: SEARCH KEYWORDS LEADERBOARD */}
          {tab === 'search' && (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 animate-in fade-in duration-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Search size={18} className="text-blue-600" />
                Most Popular Search Keywords Leaderboard
              </h3>

              {searchedKeywords.length > 0 ? (
                <div className="space-y-4">
                  {searchedKeywords.map((item, idx) => {
                    const maxVal = searchedKeywords[0]?.totalSearches || 1;
                    const percentage = Math.round((item.totalSearches / maxVal) * 100) || 0;
                    return (
                      <div key={idx} className="flex items-center gap-4">
                        <span className="w-8 text-xs font-bold text-slate-400 font-mono">#{idx + 1}</span>
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                            <span className="font-bold">"{item.keyword}"</span>
                            <span className="font-mono text-slate-900">{item.totalSearches} queries</span>
                          </div>
                          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${percentage}%` }}
                              className="h-full bg-blue-500 rounded-full transition-all duration-300"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 font-semibold text-xs border border-dashed border-slate-200 rounded-2xl">
                  No catalog search queries logged in the analytics engine.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PRODUCT ENGAGEMENT LISTS */}
          {tab === 'product' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
              {/* Viewed Leaderboard */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <Eye className="text-indigo-600" size={16} /> Most Viewed Products
                </h3>
                {viewedProducts.length > 0 ? (
                  <div className="space-y-3">
                    {viewedProducts.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs p-2.5 bg-slate-50 border border-slate-200/50 rounded-xl">
                        <div>
                          <h4 className="font-bold text-slate-800">{p.productName}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">{p.productSKU}</span>
                        </div>
                        <span className="font-mono text-indigo-700 font-bold bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full">
                          {p.totalViews} views
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 text-center italic py-6">No product view analytics logged.</p>
                )}
              </div>

              {/* Add to Cart Leaderboard */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <ShoppingCart className="text-purple-600" size={16} /> Top Cart Additions
                </h3>
                {topCartProducts.length > 0 ? (
                  <div className="space-y-3">
                    {topCartProducts.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs p-2.5 bg-slate-50 border border-slate-200/50 rounded-xl">
                        <div>
                          <h4 className="font-bold text-slate-800">{p.productName}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">{p.productSKU}</span>
                        </div>
                        <span className="font-mono text-purple-700 font-bold bg-purple-50 border border-purple-100 px-2.5 py-0.5 rounded-full">
                          {p.totalAddToCartCount} carts
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 text-center italic py-6">No product cart additions logged.</p>
                )}
              </div>

              {/* Wishlist Leaderboard */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <Heart className="text-rose-600" size={16} /> Top Wishlist Additions
                </h3>
                {topWishlistProducts.length > 0 ? (
                  <div className="space-y-3">
                    {topWishlistProducts.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs p-2.5 bg-slate-50 border border-slate-200/50 rounded-xl">
                        <div>
                          <h4 className="font-bold text-slate-800">{p.productName}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">{p.productSKU}</span>
                        </div>
                        <span className="font-mono text-rose-700 font-bold bg-rose-50 border border-rose-100 px-2.5 py-0.5 rounded-full">
                          {p.totalWishlistCount} list
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 text-center italic py-6">No wishlist entries logged.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: LOGIN LEADBOARD STATISTICS */}
          {tab === 'login' && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/60">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users size={18} className="text-blue-600" />
                  B2B Users Login Leaderboard Statistics
                </h3>
              </div>
              {loginAnalytics.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                        <th className="p-4">User Name</th>
                        <th className="p-4">Company Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Total Logins</th>
                        <th className="p-4">Last Login Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                      {loginAnalytics.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/40 transition-colors">
                          <td className="p-4 font-bold text-slate-900">{item.userName}</td>
                          <td className="p-4 font-semibold text-slate-600">{item.companyName}</td>
                          <td className="p-4 font-mono text-slate-500 font-semibold">{item.userEmail}</td>
                          <td className="p-4">
                            <span className="font-mono bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-2.5 py-0.5 rounded-full">
                              {item.totalLoginCount} times
                            </span>
                          </td>
                          <td className="p-4 font-mono text-slate-500 font-semibold">
                            {new Date(item.lastLoginDate).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 font-semibold text-xs">
                  No login activities logged for any registered users.
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
