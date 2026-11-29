    import { useState, useEffect } from 'react';
import {
  Package,
  History,
  FileSpreadsheet,
  TrendingUp,
  SlidersHorizontal,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  AlertCircle,
  Calendar,
  RefreshCw,
  Search,
  Plus,
  Minus,
  Edit3,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Download,
  AlertTriangle,
  User,
  Clock,
  Layers
} from 'lucide-react';

export default function InventoryPage({ viewTab, currentUser }) {
  const [tab, setTab] = useState(viewTab || 'dashboard'); // 'dashboard', 'history', 'reports'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Catalog categories
  const [categories, setCategories] = useState([]);

  // Stock Dashboard States
  const [items, setItems] = useState([]);
  const [dbSearch, setDbSearch] = useState('');
  const [dbCategory, setDbCategory] = useState('All');
  const [dbStockStatus, setDbStockStatus] = useState('All');
  const [dbPage, setDbPage] = useState(1);
  const [dbTotalPages, setDbTotalPages] = useState(1);
  const [dbTotalItems, setDbTotalItems] = useState(0);

  // Inventory History States
  const [historyLogs, setHistoryLogs] = useState([]);
  const [histSearch, setHistSearch] = useState('');
  const [histCategory, setHistCategory] = useState('All');
  const [histMovementType, setHistMovementType] = useState('All');
  const [histStockStatus, setHistStockStatus] = useState('All');
  const [histStartDate, setHistStartDate] = useState('');
  const [histEndDate, setHistEndDate] = useState('');
  const [histPage, setHistPage] = useState(1);
  const [histTotalPages, setHistTotalPages] = useState(1);
  const [histTotalItems, setHistTotalItems] = useState(0);

  // Modal Control States
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState('STOCK_IN'); // 'STOCK_IN', 'STOCK_OUT', 'ADJUST'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [qtyInput, setQtyInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  // Sync tab with prop change
  useEffect(() => {
    if (viewTab) setTab(viewTab);
  }, [viewTab]);

  // Load Categories list
  const loadCategories = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/categories?limit=100&status=Active', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error('Failed to pre-load categories:', err.message);
    }
  };

  // Fetch Inventory Dashboard items
  const fetchInventoryItems = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: dbPage,
        limit: 10
      });
      if (dbSearch.trim()) params.append('search', dbSearch);
      if (dbCategory !== 'All') params.append('category', dbCategory);
      if (dbStockStatus !== 'All') params.append('stockStatus', dbStockStatus);

      const response = await fetch(`/api/inventory?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch inventory dashboard list.');
      }

      setItems(data.items || []);
      setDbTotalPages(data.pages || 1);
      setDbTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Inventory Movement History logs
  const fetchInventoryHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: histPage,
        limit: 10
      });
      if (histSearch.trim()) params.append('search', histSearch);
      if (histCategory !== 'All') params.append('category', histCategory);
      if (histMovementType !== 'All') params.append('movementType', histMovementType);
      if (histStockStatus !== 'All') params.append('stockStatus', histStockStatus);
      if (histStartDate) params.append('startDate', histStartDate);
      if (histEndDate) params.append('endDate', histEndDate);

      const response = await fetch(`/api/inventory/history?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch inventory history logs.');
      }

      setHistoryLogs(data.logs || []);
      setHistTotalPages(data.pages || 1);
      setHistTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (tab === 'dashboard') {
      fetchInventoryItems();
    } else if (tab === 'history') {
      fetchInventoryHistory();
    }
  }, [tab, dbPage, dbCategory, dbStockStatus, dbSearch, histPage, histCategory, histMovementType, histStockStatus, histSearch, histStartDate, histEndDate]);

  // Open adjustment modal helper
  const openAdjustmentModal = (prod, type) => {
    if ((type === 'STOCK_IN' || type === 'STOCK_OUT') && !isSuperAdmin) {
      setError('Access Denied: Only Super Administrators can perform relative Stock In / Stock Out operations.');
      setTimeout(() => setError(''), 4000);
      return;
    }
    setSelectedProduct(prod);
    setAdjustmentType(type);
    setQtyInput(type === 'ADJUST' ? String(prod.stock) : '');
    setReasonInput('');
    setIsAdjustmentModalOpen(true);
    setError('');
    setSuccess('');
  };

  // Submit stock adjustments
  const handleAdjustmentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const value = parseInt(qtyInput);
    if (isNaN(value) || value < 0) {
      setError('Please provide a valid stock quantity (0 or above).');
      return;
    }

    if (adjustmentType !== 'ADJUST' && value === 0) {
      setError('Quantity to change must be greater than 0.');
      return;
    }

    setModalLoading(true);

    try {
      const token = localStorage.getItem('adminToken');
      let url = '';
      let payload = { productId: selectedProduct._id, reason: reasonInput };

      if (adjustmentType === 'STOCK_IN') {
        url = '/api/inventory/stock-in';
        payload.quantity = value;
      } else if (adjustmentType === 'STOCK_OUT') {
        url = '/api/inventory/stock-out';
        payload.quantity = value;
      } else {
        url = '/api/inventory/adjust-stock';
        payload.newStock = value;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Stock adjustment failed.');
      }

      setSuccess(data.message || 'Stock adjustment completed successfully.');
      setIsAdjustmentModalOpen(false);
      fetchInventoryItems();
    } catch (err) {
      setError(err.message);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle CSV Download triggers (Restricted to SUPER_ADMIN)
  const handleReportDownload = (reportType) => {
    if (!isSuperAdmin) {
      alert('Access Denied. Only Super Administrators can export reports.');
      return;
    }
    const token = localStorage.getItem('adminToken');
    const params = new URLSearchParams({
      reportType,
      token
    });
    if (reportType === 'movement') {
      if (histMovementType !== 'All') params.append('movementType', histMovementType);
      if (histStartDate) params.append('startDate', histStartDate);
      if (histEndDate) params.append('endDate', histEndDate);
    }

    // Trigger file download
    window.location.href = `/api/inventory/reports/export?${params.toString()}`;
    setSuccess(`Downloading ${reportType.replace('_', ' ')} report CSV file.`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const getStatusBadge = (stock) => {
    if (stock === 0) {
      return 'bg-rose-50 text-rose-700 border-rose-100';
    }
    if (stock >= 1 && stock <= 10) {
      return 'bg-amber-50 text-amber-700 border-amber-100';
    }
    return 'bg-emerald-50 text-emerald-700 border-emerald-100';
  };

  const getStockStatusLabel = (stock) => {
    if (stock === 0) return 'Out Of Stock';
    if (stock >= 1 && stock <= 10) return 'Low Stock';
    return 'In Stock';
  };

  const getMovementColor = (type) => {
    switch (type) {
      case 'STOCK_IN':
      case 'PRODUCT_CREATED':
      case 'RETURN_RECEIVED':
      case 'ORDER_CANCELLED':
        return 'text-emerald-600 bg-emerald-50 border-emerald-100 font-bold';
      case 'STOCK_OUT':
      case 'ORDER_PLACED':
      case 'DAMAGED_STOCK':
        return 'text-rose-600 bg-rose-50 border-rose-100 font-bold';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-100 font-bold';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Widget */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm animate-in fade-in duration-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Package className="text-blue-600 animate-pulse" size={24} />
            Inventory & Stock Control
          </h1>
          <p className="text-sm text-gray-500 mt-1">Audit platform stock levels, trace inventory movements, and export low-stock reports.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600">
            <ShieldAlert size={14} className={isSuperAdmin ? 'text-purple-600' : 'text-blue-600'} />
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

      {/* Tabs navigation */}
      <div className="flex border-b border-gray-200 overflow-x-auto gap-2 scrollbar-none">
        <button
          id="tab-dashboard"
          onClick={() => { setTab('dashboard'); setDbPage(1); setError(''); setSuccess(''); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${tab === 'dashboard' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
        >
          <Package size={16} /> Stock Dashboard
        </button>
        <button
          id="tab-history"
          onClick={() => { setTab('history'); setHistPage(1); setError(''); setSuccess(''); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${tab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
        >
          <History size={16} /> Stock Movement History
        </button>
        <button
          id="tab-reports"
          onClick={() => { setTab('reports'); setError(''); setSuccess(''); }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${tab === 'reports' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
        >
          <FileSpreadsheet size={16} /> Export Reports
        </button>
      </div>

      {/* RENDER VIEW TAB */}
      {loading && !isAdjustmentModalOpen && tab !== 'dashboard' && tab !== 'history' ? (
        <div className="bg-white p-16 text-center text-slate-500 border border-gray-200 rounded-2xl flex flex-col items-center justify-center shadow-xs">
          <RefreshCw className="animate-spin text-blue-600 mb-3" size={32} />
          <p className="text-sm font-semibold">Fetching stock records...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: STOCK DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Filters Panel */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 text-gray-400" size={16} />
                  <input
                    id="db-search"
                    type="text"
                    placeholder="Search by product, SKU..."
                    value={dbSearch}
                    onChange={(e) => { setDbSearch(e.target.value); setDbPage(1); }}
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs w-full font-medium"
                  />
                </div>

                <select
                  id="db-category"
                  value={dbCategory}
                  onChange={(e) => { setDbCategory(e.target.value); setDbPage(1); }}
                  className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>

                <select
                  id="db-status"
                  value={dbStockStatus}
                  onChange={(e) => { setDbStockStatus(e.target.value); setDbPage(1); }}
                  className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  <option value="All">All Stock Levels</option>
                  <option value="In Stock">In Stock (&gt;10 units)</option>
                  <option value="Low Stock">Low Stock (1-10 units)</option>
                  <option value="Out Of Stock">Out Of Stock (0 units)</option>
                </select>
              </div>

              {/* Products Table */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden relative">
                {loading && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex flex-col items-center justify-center z-10 min-h-[200px]">
                    <RefreshCw className="animate-spin text-blue-600 mb-2" size={24} />
                    <span className="text-xs font-bold text-slate-600">Retrieving items...</span>
                  </div>
                )}
                {items.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-xs font-bold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                          <th className="p-4">SKU</th>
                          <th className="p-4">Product Name</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Current Stock</th>
                          <th className="p-4">Stock Status</th>
                          <th className="p-4">Last Updated</th>
                          <th className="p-4 text-right">Stock Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {items.map((item) => (
                          <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-4 font-mono font-bold text-slate-800">{item.SKU}</td>
                            <td className="p-4 font-semibold text-slate-900">{item.name}</td>
                            <td className="p-4 text-slate-500">{item.category?.name || 'Unlinked'}</td>
                            <td className="p-4">
                              <span className="font-mono bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-bold text-slate-800">
                                {item.stock.toLocaleString()}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${getStatusBadge(item.stock)}`}>
                                {getStockStatusLabel(item.stock)}
                              </span>
                            </td>
                            <td className="p-4 font-mono text-slate-500 font-semibold">
                              {new Date(item.lastUpdated).toLocaleString('en-IN', {
                                day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                              })}
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {isSuperAdmin && (
                                  <>
                                    <button
                                      id={`stock-in-btn-${item.SKU}`}
                                      onClick={() => openAdjustmentModal(item, 'STOCK_IN')}
                                      className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 hover:border-emerald-300 font-bold rounded-lg text-[10px] transition-colors cursor-pointer shrink-0"
                                      title="Add relative stock"
                                    >
                                      <Plus size={10} strokeWidth={3} /> In
                                    </button>
                                    <button
                                      id={`stock-out-btn-${item.SKU}`}
                                      onClick={() => openAdjustmentModal(item, 'STOCK_OUT')}
                                      className="flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 hover:border-rose-300 font-bold rounded-lg text-[10px] transition-colors cursor-pointer shrink-0"
                                      title="Reduce relative stock"
                                    >
                                      <Minus size={10} strokeWidth={3} /> Out
                                    </button>
                                  </>
                                )}
                                <button
                                  id={`adjust-btn-${item.SKU}`}
                                  onClick={() => openAdjustmentModal(item, 'ADJUST')}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 hover:border-blue-300 font-bold rounded-lg text-[10px] transition-colors cursor-pointer shrink-0"
                                  title="Adjust absolute stock"
                                >
                                  <Edit3 size={10} /> Adjust
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-500">
                    <Package className="mx-auto mb-3 text-slate-300 animate-pulse" size={32} />
                    <p className="font-semibold text-sm">No products found in stock record catalogs.</p>
                  </div>
                )}

                {/* Pagination Controls */}
                {dbTotalPages > 1 && (
                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">
                      Page <span className="font-bold text-slate-700">{dbPage}</span> of{' '}
                      <span className="font-bold text-slate-700">{dbTotalPages}</span> ({dbTotalItems} total items)
                    </span>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setDbPage(prev => Math.max(prev - 1, 1))}
                        disabled={dbPage === 1}
                        className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${dbPage === 1
                            ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                            : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                          }`}
                      >
                        <ChevronLeft size={16} />
                      </button>

                      {Array.from({ length: dbTotalPages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setDbPage(i + 1)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border shrink-0 cursor-pointer ${dbPage === i + 1
                              ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                          {i + 1}
                        </button>
                      ))}

                      <button
                        onClick={() => setDbPage(prev => Math.min(prev + 1, dbTotalPages))}
                        disabled={dbPage === dbTotalPages}
                        className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${dbPage === dbTotalPages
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

          {/* TAB 2: MOVEMENT HISTORY */}
          {tab === 'history' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Filters Panel */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 text-gray-400" size={16} />
                    <input
                      id="hist-search"
                      type="text"
                      placeholder="Search by product, SKU..."
                      value={histSearch}
                      onChange={(e) => { setHistSearch(e.target.value); setHistPage(1); }}
                      className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs w-full font-medium"
                    />
                  </div>

                  <select
                    id="hist-category"
                    value={histCategory}
                    onChange={(e) => { setHistCategory(e.target.value); setHistPage(1); }}
                    className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>

                  <select
                    id="hist-movement"
                    value={histMovementType}
                    onChange={(e) => { setHistMovementType(e.target.value); setHistPage(1); }}
                    className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    <option value="All">All Movement Types</option>
                    <option value="STOCK_IN">STOCK_IN</option>
                    <option value="STOCK_OUT">STOCK_OUT</option>
                    <option value="PRODUCT_CREATED">PRODUCT_CREATED</option>
                    <option value="PRODUCT_UPDATED">PRODUCT_UPDATED</option>
                    <option value="ORDER_PLACED">ORDER_PLACED</option>
                    <option value="ORDER_CANCELLED">ORDER_CANCELLED</option>
                    <option value="MANUAL_ADJUSTMENT">MANUAL_ADJUSTMENT</option>
                    <option value="RETURN_RECEIVED">RETURN_RECEIVED</option>
                    <option value="DAMAGED_STOCK">DAMAGED_STOCK</option>
                  </select>

                  <select
                    id="hist-status"
                    value={histStockStatus}
                    onChange={(e) => { setHistStockStatus(e.target.value); setHistPage(1); }}
                    className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    <option value="All">All Current Stock Levels</option>
                    <option value="In Stock">In Stock (&gt;10 units)</option>
                    <option value="Low Stock">Low Stock (1-10 units)</option>
                    <option value="Out Of Stock">Out Of Stock (0 units)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide shrink-0">From Date:</span>
                    <input
                      id="hist-start-date"
                      type="date"
                      value={histStartDate}
                      onChange={(e) => { setHistStartDate(e.target.value); setHistPage(1); }}
                      className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 text-xs font-medium text-slate-600 w-full"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide shrink-0">To Date:</span>
                    <input
                      id="hist-end-date"
                      type="date"
                      value={histEndDate}
                      onChange={(e) => { setHistEndDate(e.target.value); setHistPage(1); }}
                      className="px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 text-xs font-medium text-slate-600 w-full"
                    />
                  </div>
                </div>
              </div>

              {/* History Table */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden relative">
                {loading && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex flex-col items-center justify-center z-10 min-h-[200px]">
                    <RefreshCw className="animate-spin text-blue-600 mb-2" size={24} />
                    <span className="text-xs font-bold text-slate-600">Retrieving logs...</span>
                  </div>
                )}
                {historyLogs.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-xs font-bold text-slate-500 border-b border-gray-200 uppercase tracking-wider">
                          <th className="p-4">Date &amp; Time</th>
                          <th className="p-4">SKU</th>
                          <th className="p-4">Product Name</th>
                          <th className="p-4 w-28">Movement Type</th>
                          <th className="p-4 text-center">Qty Changed</th>
                          <th className="p-4 text-center">Previous Stock</th>
                          <th className="p-4 text-center">New Stock</th>
                          <th className="p-4">Updated By</th>
                          <th className="p-4">Adjustment Reason</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {historyLogs.map((log) => {
                          const dateStr = new Date(log.createdAt).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          });

                          return (
                            <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-4 font-mono text-slate-500 font-semibold">{dateStr}</td>
                              <td className="p-4 font-mono font-bold text-slate-800">{log.productId?.SKU || log.sku}</td>
                              <td className="p-4 font-semibold text-slate-900">{log.productId?.name || 'Unknown Product'}</td>
                              <td className="p-4">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[9px] font-bold ${getMovementColor(log.movementType)}`}>
                                  {log.movementType}
                                </span>
                              </td>
                              <td className="p-4 text-center font-bold font-mono">
                                <span className={log.quantityChanged > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                  {log.quantityChanged > 0 ? `+${log.quantityChanged}` : log.quantityChanged}
                                </span>
                              </td>
                              <td className="p-4 text-center font-mono text-slate-500 font-semibold">{log.previousStock}</td>
                              <td className="p-4 text-center font-mono font-bold text-slate-800">{log.currentStock}</td>
                              <td className="p-4 font-medium text-slate-700">
                                {log.updatedBy ? (
                                  <div className="flex items-center gap-1.5">
                                    <User size={12} className="text-slate-400" />
                                    <span>{log.updatedBy.name}</span>
                                    <span className="text-[10px] text-slate-400 bg-slate-100 border px-1.5 py-0.5 rounded">
                                      {log.updatedBy?.role === 'SUPER_ADMIN' ? 'S. Admin' : (log.updatedBy?.role ? 'Admin' : 'N/A')}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-slate-400 italic">System Trigger</span>
                                )}
                              </td>
                              <td className="p-4 text-slate-500 max-w-xs truncate" title={log.reason}>{log.reason || '-'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-500">
                    <Clock className="mx-auto mb-3 text-slate-300 animate-pulse" size={32} />
                    <p className="font-semibold text-sm">No inventory history movement logs registered.</p>
                  </div>
                )}

                {/* Pagination Controls */}
                {histTotalPages > 1 && (
                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">
                      Page <span className="font-bold text-slate-700">{histPage}</span> of{' '}
                      <span className="font-bold text-slate-700">{histTotalPages}</span> ({histTotalItems} total logs)
                    </span>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setHistPage(prev => Math.max(prev - 1, 1))}
                        disabled={histPage === 1}
                        className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${histPage === 1
                            ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                            : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                          }`}
                      >
                        <ChevronLeft size={16} />
                      </button>

                      {Array.from({ length: histTotalPages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setHistPage(i + 1)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border shrink-0 cursor-pointer ${histPage === i + 1
                              ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                          {i + 1}
                        </button>
                      ))}

                      <button
                        onClick={() => setHistPage(prev => Math.min(prev + 1, histTotalPages))}
                        disabled={histPage === histTotalPages}
                        className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${histPage === histTotalPages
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

          {/* TAB 3: REPORTS OVERVIEW */}
          {tab === 'reports' && (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 animate-in fade-in duration-200">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FileSpreadsheet size={18} className="text-blue-600" />
                  Inventory Reports Center
                </h3>
                <p className="text-xs text-slate-400 mt-1">Export system records to raw CSV spreadsheets.</p>
              </div>

              {isSuperAdmin ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-2xl flex flex-col justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <AlertTriangle className="text-amber-500" size={16} /> Low Stock Report
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1">Lists all active products currently operating between 1 and 10 units of safety stock.</p>
                    </div>
                    <button
                      id="export-low-stock"
                      onClick={() => handleReportDownload('low_stock')}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer w-max shadow-md shadow-blue-100"
                    >
                      <Download size={14} /> Download Low Stock CSV
                    </button>
                  </div>

                  <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-2xl flex flex-col justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <AlertCircle className="text-rose-500" size={16} /> Out of Stock Report
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1">Lists all products with exactly 0 units in stock, requiring critical replenishment.</p>
                    </div>
                    <button
                      id="export-out-of-stock"
                      onClick={() => handleReportDownload('out_of_stock')}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer w-max shadow-md shadow-rose-100"
                    >
                      <Download size={14} /> Download Out of Stock CSV
                    </button>
                  </div>

                  <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-2xl flex flex-col justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <History className="text-blue-500" size={16} /> Stock Movement Report
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1">Downloads detailed history logs of all modifications. Uses current movement type and date filters.</p>
                    </div>
                    <button
                      id="export-movement"
                      onClick={() => handleReportDownload('movement')}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer w-max shadow-md"
                    >
                      <Download size={14} /> Download Movement History CSV
                    </button>
                  </div>

                  <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-2xl flex flex-col justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <Package className="text-purple-500" size={16} /> Product Stock Summary
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1">Outputs the complete inventory overview of all products, category linkages, stock counts, and prices.</p>
                    </div>
                    <button
                      id="export-summary"
                      onClick={() => handleReportDownload('summary')}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer w-max shadow-md shadow-purple-100"
                    >
                      <Download size={14} /> Download Summary CSV
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-8 border border-slate-100 bg-slate-50 rounded-2xl text-center flex flex-col items-center justify-center">
                  <ShieldAlert className="text-amber-500 mb-2" size={24} />
                  <h4 className="font-bold text-slate-800 text-xs">Access Restricted</h4>
                  <p className="text-[11px] text-slate-400 max-w-xs mt-1">Only Super Administrators have system privileges to view, export, and download stock audit CSV logs.</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ADJUSTMENT MODAL TRIGGER */}
      {isAdjustmentModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full border border-blue-100 uppercase tracking-widest font-mono">
                {selectedProduct.SKU}
              </span>
              <h4 className="text-sm font-bold text-slate-800">
                {adjustmentType === 'STOCK_IN' ? 'Stock In' : adjustmentType === 'STOCK_OUT' ? 'Stock Out' : 'Manual Adjust'}
              </h4>
            </div>

            <form onSubmit={handleAdjustmentSubmit} className="p-6 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Product</span>
                <p className="text-xs font-bold text-slate-800 leading-normal">{selectedProduct.name}</p>
                <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                  <span>Current Stock Level:</span>
                  <span className="font-bold font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                    {selectedProduct.stock}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  {adjustmentType === 'STOCK_IN' ? 'Quantity to Add' : adjustmentType === 'STOCK_OUT' ? 'Quantity to Reduce' : 'New Stock Total'}
                </label>
                <input
                  id="modal-qty-input"
                  type="number"
                  min="0"
                  max={adjustmentType === 'ADJUST' ? '100000' : undefined}
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  placeholder={adjustmentType === 'STOCK_IN' ? 'e.g. 50' : adjustmentType === 'STOCK_OUT' ? 'e.g. 20' : 'e.g. 150'}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Reason for Stock Modification</label>
                <textarea
                  id="modal-reason-input"
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="Provide operator comments..."
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-800"
                  required
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  id="modal-cancel-btn"
                  type="button"
                  onClick={() => setIsAdjustmentModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="modal-submit-btn"
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all flex items-center gap-1.5"
                >
                  {modalLoading ? <RefreshCw size={12} className="animate-spin" /> : 'Confirm Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
