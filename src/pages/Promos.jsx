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
  ArrowUp,
  ArrowDown,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

export default function Promos({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';

  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filtering states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentPromo, setCurrentPromo] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    text: '',
    link: '',
    status: 'Active',
    placement: 'Header Marquee',
    backgroundColor: '#fef3c7',
    textColor: '#78350f',
    displayOrder: 0
  });

  const fetchPromos = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/promos', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve promotions.');
      }

      setPromos(data.promos || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromos();
  }, []);

  const handleOpenCreate = () => {
    setCurrentPromo(null);
    setFormData({
      text: '',
      link: '',
      status: 'Active',
      placement: 'Header Marquee',
      backgroundColor: '#fef3c7',
      textColor: '#78350f',
      displayOrder: promos.length
    });
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (promo) => {
    setCurrentPromo(promo);
    setFormData({
      text: promo.text,
      link: promo.link || '',
      status: promo.status || 'Active',
      placement: promo.placement || 'Header Marquee',
      backgroundColor: promo.backgroundColor || '#fef3c7',
      textColor: promo.textColor || '#78350f',
      displayOrder: promo.displayOrder || 0
    });
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setCurrentPromo(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleToggleStatus = async (promo) => {
    try {
      const token = localStorage.getItem('adminToken');
      const newStatus = promo.status === 'Active' ? 'Inactive' : 'Active';

      const response = await fetch(`/api/promos/${promo._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to toggle status.');
      }

      setSuccess(`Promotion status updated to ${newStatus}.`);
      fetchPromos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.text.trim()) {
      setError('Promotion text content is required.');
      return;
    }

    setFormLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const url = currentPromo ? `/api/promos/${currentPromo._id}` : '/api/promos';
      const method = currentPromo ? 'PUT' : 'POST';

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
        throw new Error(data.message || 'Failed to save promotion text.');
      }

      setSuccess(currentPromo ? 'Promo text updated successfully.' : 'Promo text created successfully.');
      setIsFormOpen(false);
      fetchPromos();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) {
      setError('Access denied: Only Super Admin users can delete promotion entries.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this promo text?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/promos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete promotion.');
      }

      setSuccess('Promotion deleted successfully.');
      fetchPromos();
    } catch (err) {
      setError(err.message);
    }
  };

  // Filter list based on search and status
  const filteredPromos = promos.filter(p => {
    const matchesSearch = p.text.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
            Header Promo Texts
          </h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Manage the top bar scrolling/static discount text dynamically.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-100 cursor-pointer"
        >
          <Plus size={14} />
          Create Promo Text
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

      {/* Filters and search */}
      <div className="bg-white border border-slate-100 p-4 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-stretch">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search promo lines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive Only</option>
          </select>

          <button
            onClick={fetchPromos}
            className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-slate-700 cursor-pointer transition-colors"
            title="Refresh List"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Table List */}
      <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="animate-spin text-blue-600" size={24} />
            <p className="text-xs font-semibold text-slate-400">Loading promo texts database...</p>
          </div>
        ) : filteredPromos.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
            <ShieldAlert size={36} className="text-slate-300" />
            <h3 className="font-bold text-sm text-slate-700">No promo texts found</h3>
            <p className="text-xs text-slate-400 max-w-sm">No promotional texts match the selected filters. Click "Create Promo Text" to add your first campaign announcement.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-extrabold uppercase select-none">
                  <th className="px-6 py-4">Display Order</th>
                  <th className="px-6 py-4">Promotion Text</th>
                  <th className="px-6 py-4">Placement</th>
                  <th className="px-6 py-4">Redirect Link</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {filteredPromos.map((promo, idx) => (
                  <tr key={promo._id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4 text-slate-400 font-mono">#{promo.displayOrder}</td>
                    <td className="px-6 py-4 max-w-md font-bold text-slate-800 leading-normal">{promo.text}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase ${promo.placement === 'Home Middle Strip'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-805'
                        }`}>
                        {promo.placement || 'Header Marquee'}
                      </span>
                      {promo.placement === 'Home Middle Strip' && (
                        <div className="flex gap-1.5 items-center mt-1 text-[9px] text-slate-400 font-semibold font-mono">
                          <span className="w-2.5 h-2.5 rounded-full border border-slate-200" style={{ backgroundColor: promo.backgroundColor || '#fef3c7' }} title={`Bg: ${promo.backgroundColor}`} />
                          <span className="w-2.5 h-2.5 rounded-full border border-slate-200" style={{ backgroundColor: promo.textColor || '#78350f' }} title={`Text: ${promo.textColor}`} />
                          <span>Styles</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-[10px] text-blue-600">
                      {promo.link ? (
                        <a href={promo.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {promo.link}
                        </a>
                      ) : (
                        <span className="text-slate-350">None</span>
                      )}
                    </td>
                    
                    {/* Status Toggle Switch */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(promo)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${promo.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300'
                            }`}
                          title={promo.status === 'Active' ? 'Click to deactivate promo' : 'Click to activate promo'}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${promo.status === 'Active' ? 'translate-x-5' : 'translate-x-0'
                              }`}
                          />
                        </button>
                        <span className={`text-xs font-bold ${promo.status === 'Active' ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {promo.status === 'Active' ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2.5">
                        <button
                          onClick={() => handleOpenEdit(promo)}
                          className="p-1.5 bg-blue-50 text-blue-650 hover:bg-blue-100 hover:text-blue-755 rounded-lg transition-colors cursor-pointer"
                          title="Edit promotion text"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(promo._id)}
                          className="p-1.5 bg-red-50 text-red-650 hover:bg-red-100 hover:text-red-755 rounded-lg transition-colors cursor-pointer"
                          title="Delete promotion text"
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

      {/* Creation/Edit Modal form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-slate-100 w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 select-none">
              <h2 className="text-base font-black text-slate-800 uppercase tracking-wide">
                {currentPromo ? 'Edit Promotion Line' : 'Create Promotion Line'}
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
                  Promo Text Content
                </label>
                <textarea
                  name="text"
                  value={formData.text}
                  onChange={handleInputChange}
                  placeholder="e.g. Summer Deals: Save 20% on MPPT Panels!"
                  rows="3"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">
                  Redirect Redirect Link / Page URL
                </label>
                <input
                  type="text"
                  name="link"
                  value={formData.link}
                  onChange={handleInputChange}
                  placeholder="e.g. /shop or /product/solar-panel-slug"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-455 uppercase tracking-wider mb-1">
                    Placement Location
                  </label>
                  <select
                    name="placement"
                    value={formData.placement}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Header Marquee">Header Marquee</option>
                    <option value="Home Middle Strip">Home Middle Strip</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-455 uppercase tracking-wider mb-1">
                    Default Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {formData.placement === 'Home Middle Strip' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 uppercase tracking-wider mb-1">
                        Background Color
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          name="backgroundColor"
                          value={formData.backgroundColor}
                          onChange={handleInputChange}
                          className="w-8 h-8 border border-slate-200 bg-transparent rounded-lg cursor-pointer overflow-hidden p-0"
                        />
                        <input
                          type="text"
                          name="backgroundColor"
                          value={formData.backgroundColor}
                          onChange={handleInputChange}
                          placeholder="#fef3c7"
                          className="flex-grow bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-slate-700 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 uppercase tracking-wider mb-1">
                        Text Color
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          name="textColor"
                          value={formData.textColor}
                          onChange={handleInputChange}
                          className="w-8 h-8 border border-slate-200 bg-transparent rounded-lg cursor-pointer overflow-hidden p-0"
                        />
                        <input
                          type="text"
                          name="textColor"
                          value={formData.textColor}
                          onChange={handleInputChange}
                          placeholder="#78350f"
                          className="flex-grow bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-slate-700 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 text-center">Strip Preview</span>
                    <div
                      style={{ backgroundColor: formData.backgroundColor, color: formData.textColor }}
                      className="px-4 py-2.5 rounded-xl text-center font-bold text-[11px] tracking-wider uppercase shadow-xs w-full min-h-[34px] flex items-center justify-center leading-relaxed select-none break-all"
                    >
                      {formData.text || 'YOUR PROMOTION BAR TEXT'}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-455 uppercase tracking-wider mb-1">
                  Display Order Index
                </label>
                <input
                  type="number"
                  name="displayOrder"
                  value={formData.displayOrder}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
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
                  {currentPromo ? 'Save Changes' : 'Create Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
