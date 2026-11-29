import { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Tag,
  Percent,
  Calendar,
  RotateCcw,
  Trash
} from 'lucide-react';

export default function Coupons({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';

  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Active view tab state: 'active' | 'deleted'
  const [activeTab, setActiveTab] = useState('active');

  // Filtering states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentCoupon, setCurrentCoupon] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'Percentage',
    discountValue: '',
    minCartAmount: '0',
    maxDiscountAmount: '',
    startDate: '',
    endDate: '',
    isActive: true
  });

  const fetchCoupons = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const endpoint = activeTab === 'active' ? '/api/coupons' : '/api/coupons/deleted';
      
      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve coupons.');
      }

      setCoupons(data.coupons || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [activeTab]);

  const handleOpenCreate = () => {
    setCurrentCoupon(null);
    setFormData({
      code: '',
      discountType: 'Percentage',
      discountValue: '',
      minCartAmount: '0',
      maxDiscountAmount: '',
      startDate: '',
      endDate: '',
      isActive: true
    });
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (coupon) => {
    setCurrentCoupon(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType || 'Percentage',
      discountValue: String(coupon.discountValue),
      minCartAmount: String(coupon.minCartAmount || 0),
      maxDiscountAmount: coupon.maxDiscountAmount ? String(coupon.maxDiscountAmount) : '',
      startDate: coupon.startDate ? new Date(coupon.startDate).toISOString().substring(0, 16) : '',
      endDate: coupon.endDate ? new Date(coupon.endDate).toISOString().substring(0, 16) : '',
      isActive: coupon.isActive !== undefined ? coupon.isActive : true
    });
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setCurrentCoupon(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('adminToken');
      const method = currentCoupon ? 'PUT' : 'POST';
      const url = currentCoupon ? `/api/coupons/${currentCoupon._id}` : '/api/coupons';

      const payload = {
        code: formData.code.trim().toUpperCase(),
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        minCartAmount: parseFloat(formData.minCartAmount) || 0,
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
        isActive: formData.isActive
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save coupon.');
      }

      setSuccess(currentCoupon ? 'Coupon updated successfully!' : 'Coupon created successfully!');
      handleCloseForm();
      fetchCoupons();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleStatus = async (coupon) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/coupons/${coupon._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !coupon.isActive })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to toggle status.');
      }

      setCoupons(prev => prev.map(c => c._id === coupon._id ? { ...c, isActive: !c.isActive } : c));
      setSuccess(`Coupon ${coupon.code} ${!coupon.isActive ? 'activated' : 'deactivated'} successfully!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleSoftDelete = async (id) => {
    if (!window.confirm('Are you sure you want to move this coupon to Trash?')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/coupons/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete coupon.');
      }

      setSuccess('Coupon moved to Trash successfully.');
      fetchCoupons();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleRestore = async (id) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/coupons/${id}/restore`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to restore coupon.');
      }

      setSuccess('Coupon restored and activated successfully.');
      fetchCoupons();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  const handlePermanentDelete = async (id) => {
    if (!isSuperAdmin) {
      alert('Only Super Administrators can permanently delete database coupons.');
      return;
    }

    if (!window.confirm('WARNING: Are you absolutely sure you want to PERMANENTLY delete this coupon? This will delete it completely from database logs.')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/coupons/${id}/permanent`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete coupon.');
      }

      setSuccess('Coupon permanently deleted from database.');
      fetchCoupons();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.code.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && coupon.isActive) ||
      (statusFilter === 'Inactive' && !coupon.isActive);

    return matchesSearch && matchesStatus;
  });

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-150 pb-5 select-none">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
            Coupon Codes
          </h1>
          <p className="text-xs text-slate-400 font-semibold mt-2">
            Configure dynamic commercial discount coupon codes, date boundaries, and order thresholds.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-100 shrink-0 cursor-pointer"
        >
          <Plus size={16} />
          Create Coupon
        </button>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-200 gap-1.5 select-none overflow-x-auto scrollbar-none whitespace-nowrap">
        <button
          onClick={() => { setActiveTab('active'); setCoupons([]); }}
          className={`px-4 py-2.5 text-xs font-bold transition-all rounded-t-xl cursor-pointer shrink-0 ${
            activeTab === 'active'
              ? 'bg-white border-t border-x border-slate-200 text-blue-600 -mb-[1px]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Active Coupons
        </button>
        <button
          onClick={() => { setActiveTab('deleted'); setCoupons([]); }}
          className={`px-4 py-2.5 text-xs font-bold transition-all rounded-t-xl cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'deleted'
              ? 'bg-white border-t border-x border-slate-200 text-red-650 -mb-[1px]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Trash size={12} />
          Trash / Deleted
        </button>
      </div>

      {success && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200/50 rounded-2xl p-4 text-emerald-800 text-xs font-bold animate-in fade-in duration-200">
          <CheckCircle2 className="text-emerald-500 shrink-0" size={16} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 bg-rose-50 border border-rose-200/50 rounded-2xl p-4 text-rose-800 text-xs font-bold animate-in fade-in duration-200">
          <AlertCircle className="text-rose-500 shrink-0" size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white rounded-2xl p-4 border border-slate-100 shadow-sm select-none">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-405" size={15} />
          <input
            type="text"
            placeholder="Search by coupon code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
        
        {activeTab === 'active' && (
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-[10px] uppercase font-bold text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-750 focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <RefreshCw className="animate-spin text-blue-500 mb-3" size={24} />
            <span className="text-xs font-semibold">Retrieving coupons data...</span>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-450 text-center select-none">
            <Tag size={36} className="text-slate-300 mb-3" />
            <h4 className="text-sm font-bold text-slate-700">
              {activeTab === 'active' ? 'No Coupons Found' : 'Trash is Empty'}
            </h4>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              {search
                ? "No coupons match your filter criteria."
                : activeTab === 'active'
                ? "Get started by creating your first dynamic discount coupon code."
                : "Coupons you soft delete will show up here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-extrabold uppercase select-none">
                  <th className="px-6 py-4">Code</th>
                  <th className="px-6 py-4">Discount</th>
                  <th className="px-6 py-4">Min Spend</th>
                  <th className="px-6 py-4">Active Period</th>
                  {activeTab === 'active' && <th className="px-6 py-4 text-center">Status</th>}
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {filteredCoupons.map((coupon) => (
                  <tr key={coupon._id} className="hover:bg-slate-55/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-black text-slate-800 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                        {coupon.code}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-slate-800 font-black">
                        {coupon.discountType === 'Percentage' ? (
                          <>
                            <Percent size={13} className="text-blue-500" />
                            {coupon.discountValue}%
                          </>
                        ) : (
                          <>
                            ₹{coupon.discountValue.toLocaleString('en-IN')}
                          </>
                        )}
                      </span>
                      {coupon.discountType === 'Percentage' && coupon.maxDiscountAmount && (
                        <div className="text-[9px] text-slate-400 font-semibold mt-1">
                          Max: ₹{coupon.maxDiscountAmount.toLocaleString('en-IN')}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      ₹{coupon.minCartAmount ? coupon.minCartAmount.toLocaleString('en-IN') : '0'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-slate-500 font-medium">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] uppercase font-bold text-slate-400 w-8">Start:</span>
                          <span>{formatDateTime(coupon.startDate)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] uppercase font-bold text-slate-400 w-8">End:</span>
                          <span>{formatDateTime(coupon.endDate)}</span>
                        </div>
                      </div>
                    </td>
                    
                    {activeTab === 'active' && (
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(coupon)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${coupon.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}
                            title={coupon.isActive ? 'Click to deactivate' : 'Click to activate'}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${coupon.isActive ? 'translate-x-5' : 'translate-x-0'}`}
                            />
                          </button>
                          <span className={`text-xs font-bold ${coupon.isActive ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {coupon.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </td>
                    )}

                    <td className="px-6 py-4 text-right">
                      {activeTab === 'active' ? (
                        <div className="flex justify-end gap-2.5">
                          <button
                            onClick={() => handleOpenEdit(coupon)}
                            className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handleSoftDelete(coupon._id)}
                            className="p-1.5 bg-red-50 text-red-650 hover:bg-red-100 hover:text-red-755 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-2.5">
                          <button
                            onClick={() => handleRestore(coupon._id)}
                            className="p-1.5 bg-emerald-50 text-emerald-650 hover:bg-emerald-100 hover:text-emerald-755 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                          >
                            <RotateCcw size={13} />
                            Restore
                          </button>
                          <button
                            onClick={() => handlePermanentDelete(coupon._id)}
                            className="p-1.5 bg-rose-50 text-rose-650 hover:bg-rose-100 hover:text-rose-755 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                          >
                            <Trash size={13} />
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-slate-100 w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 select-none">
              <h2 className="text-base font-black text-slate-800 uppercase tracking-wide">
                {currentCoupon ? 'Edit Discount Coupon' : 'Create Discount Coupon'}
              </h2>
              <button
                onClick={handleCloseForm}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                  Coupon Code Name
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  placeholder="e.g. SOLAR10, FESTIVE500"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 uppercase focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Discount Type
                  </label>
                  <select
                    name="discountType"
                    value={formData.discountType}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Flat">Flat (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Discount Value
                  </label>
                  <input
                    type="number"
                    name="discountValue"
                    value={formData.discountValue}
                    onChange={handleInputChange}
                    placeholder={formData.discountType === 'Percentage' ? 'e.g. 10' : 'e.g. 500'}
                    min="0"
                    step="any"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Min Cart Subtotal (₹)
                  </label>
                  <input
                    type="number"
                    name="minCartAmount"
                    value={formData.minCartAmount}
                    onChange={handleInputChange}
                    placeholder="e.g. 1000"
                    min="0"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    name="maxDiscountAmount"
                    value={formData.maxDiscountAmount}
                    onChange={handleInputChange}
                    placeholder="Leave empty for unlimited"
                    min="0"
                    disabled={formData.discountType === 'Flat'}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Calendar size={11} className="text-slate-400" /> Start Date
                  </label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Calendar size={11} className="text-slate-400" /> End Date
                  </label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 select-none">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4.5 h-4.5 text-blue-600 bg-slate-50 border-slate-300 rounded-lg focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="isActive" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Activate this coupon code immediately
                </label>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 bg-rose-50 text-rose-800 text-[11px] font-bold rounded-xl p-3 border border-rose-250/20">
                  <ShieldAlert className="text-rose-500 shrink-0" size={14} />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 select-none">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-blue-100 cursor-pointer"
                >
                  {formLoading && <RefreshCw className="animate-spin" size={12} />}
                  {currentCoupon ? 'Save Changes' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
