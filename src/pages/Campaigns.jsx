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
  Clock,
  Percent,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';

export default function Campaigns({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';

  const [campaigns, setCampaigns] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentCampaign, setCurrentCampaign] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form inputs state
  const [formData, setFormData] = useState({
    title: 'Deals of the week!',
    product: '',
    originalPrice: '',
    dealPrice: '',
    endDate: '',
    totalStock: 100,
    availableStock: 100,
    status: 'Active'
  });

  const fetchCampaigns = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/campaigns', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve campaigns.');
      }
      setCampaigns(data.campaigns || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/products?limit=1000', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error('Failed to load products list:', err);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    fetchProducts();
  }, []);

  const handleOpenCreate = () => {
    setCurrentCampaign(null);
    setFormData({
      title: 'Deals of the week!',
      product: '',
      originalPrice: '',
      dealPrice: '',
      endDate: '',
      totalStock: 100,
      availableStock: 100,
      status: 'Active'
    });
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (campaign) => {
    setCurrentCampaign(campaign);
    // Format endDate string for datetime-local input (YYYY-MM-DDThh:mm)
    const rawDate = new Date(campaign.endDate);
    const tzOffset = rawDate.getTimezoneOffset() * 60000;
    const localDate = new Date(rawDate.getTime() - tzOffset);
    const formattedDate = localDate.toISOString().slice(0, 16);

    setFormData({
      title: campaign.title || 'Deals of the week!',
      product: campaign.product?._id || campaign.product || '',
      originalPrice: campaign.originalPrice || '',
      dealPrice: campaign.dealPrice || '',
      endDate: formattedDate,
      totalStock: campaign.totalStock || 100,
      availableStock: campaign.availableStock || 100,
      status: campaign.status || 'Active'
    });
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setCurrentCampaign(null);
  };

  const handleProductSelect = (productId) => {
    const selectedProd = products.find(p => p._id === productId);
    setFormData(prev => ({
      ...prev,
      product: productId,
      originalPrice: selectedProd ? selectedProd.price : ''
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.product) {
      setError('Please select a featured product.');
      return;
    }
    if (!formData.originalPrice || !formData.dealPrice) {
      setError('Original and Deal prices are required.');
      return;
    }
    if (!formData.endDate) {
      setError('Expiration end date is required.');
      return;
    }

    setFormLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const url = currentCampaign ? `/api/campaigns/${currentCampaign._id}` : '/api/campaigns';
      const method = currentCampaign ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save campaign.');
      }

      setSuccess(currentCampaign ? 'Campaign updated successfully.' : 'Campaign created successfully.');
      setIsFormOpen(false);
      fetchCampaigns();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) {
      setError('Access denied: Only Super Admin users can delete campaign entries.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this campaign?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/campaigns/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete campaign.');
      }

      setSuccess('Campaign deleted successfully.');
      fetchCampaigns();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 select-none">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
            Deals Sidebar Campaigns
          </h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Configure sidebar featured product deals with active countdown timers & progress counters.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-100 cursor-pointer active:scale-95"
        >
          <Plus size={14} />
          Create New Campaign
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in duration-200">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto hover:text-red-900 cursor-pointer"><X size={14} /></button>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in duration-200">
          <CheckCircle2 size={16} />
          <span>{success}</span>
          <button onClick={() => setSuccess('')} className="ml-auto hover:text-emerald-900 cursor-pointer"><X size={14} /></button>
        </div>
      )}

      {/* Campaigns Grid */}
      <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="animate-spin text-blue-600" size={24} />
            <p className="text-xs font-semibold text-slate-400">Loading deals database...</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
            <ShieldAlert size={36} className="text-slate-300" />
            <h3 className="font-bold text-sm text-slate-700">No campaigns found</h3>
            <p className="text-xs text-slate-400 max-w-sm">No sidebar deals have been created yet. Click "Create New Campaign" to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-extrabold uppercase select-none">
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Featured Product</th>
                  <th className="px-6 py-4">Deal Pricing</th>
                  <th className="px-6 py-4">Countdown Timer Ends</th>
                  <th className="px-6 py-4 text-center">Stock Info</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {campaigns.map((camp) => (
                  <tr key={camp._id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">{camp.title}</td>
                    <td className="px-6 py-4 max-w-xs truncate">
                      {camp.product ? (
                        <div className="flex items-center gap-2">
                          <img 
                            src={camp.product.image} 
                            className="w-7 h-7 object-contain rounded border border-slate-100 bg-slate-50" 
                            alt={camp.product.name} 
                          />
                          <div className="min-w-0">
                            <p className="font-bold truncate text-slate-800">{camp.product.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">SKU: {camp.product.sku}</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-red-500">Linked Product Missing</span>
                      )}
                    </td>
                    <td className="px-6 py-4 leading-normal">
                      <p className="text-red-600 font-bold">₹{camp.dealPrice.toLocaleString()}</p>
                      <p className="text-[10px] text-slate-400 line-through">₹{camp.originalPrice.toLocaleString()}</p>
                      <span className="inline-block bg-red-50 text-red-700 text-[9px] font-black rounded-full px-1.5 py-0.5 mt-0.5 border border-red-100 leading-none">
                        -{camp.discountPercentage}% OFF
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-500">
                      <div className="flex items-center gap-1">
                        <Clock size={13} className="text-slate-400" />
                        <span>{new Date(camp.endDate).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="font-bold">{camp.availableStock} / {camp.totalStock}</p>
                      <div className="w-24 bg-slate-100 rounded-full h-1.5 mt-1 mx-auto overflow-hidden">
                        <div 
                          className="bg-amber-500 h-full rounded-full" 
                          style={{ width: `${Math.min(100, Math.max(0, (camp.availableStock / camp.totalStock) * 100))}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                        camp.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-150'
                          : 'bg-slate-50 text-slate-450 border-slate-205'
                      }`}>
                        {camp.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(camp)}
                          className="p-1.5 bg-blue-50 text-blue-650 hover:bg-blue-100 hover:text-blue-755 rounded-lg transition-colors cursor-pointer"
                          title="Edit Campaign"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(camp._id)}
                          className="p-1.5 bg-red-50 text-red-650 hover:bg-red-100 hover:text-red-755 rounded-lg transition-colors cursor-pointer"
                          title="Delete Campaign"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-slate-100 w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 select-none">
              <h2 className="text-base font-black text-slate-800 uppercase tracking-wide">
                {currentCampaign ? 'Edit Deals Campaign' : 'Create Deals Campaign'}
              </h2>
              <button onClick={handleCloseForm} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Campaign Heading
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g. Deals of the week!"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Featured Product <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="product"
                    value={formData.product}
                    onChange={(e) => handleProductSelect(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                    required
                  >
                    <option value="">Select a Product...</option>
                    {products.map(p => (
                      <option key={p._id} value={p._id}>{p.name} (₹{p.price})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Original Price (MRP)
                  </label>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    placeholder="e.g. 51883"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Promo Deal Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="dealPrice"
                    value={formData.dealPrice}
                    onChange={handleInputChange}
                    placeholder="e.g. 33588"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Total Campaign Stock Target
                  </label>
                  <input
                    type="number"
                    name="totalStock"
                    value={formData.totalStock}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Available Stock Remaining
                  </label>
                  <input
                    type="number"
                    name="availableStock"
                    value={formData.availableStock}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Campaign Expiration Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none focus:ring-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="flex-grow bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200 font-bold text-xs py-3 rounded-xl transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-grow bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-md shadow-blue-100 flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {formLoading && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                  {currentCampaign ? 'Save Changes' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
