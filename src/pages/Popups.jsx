import { useState, useEffect } from 'react';
import { useValidation } from '../components/common/ValidationProvider';
import {
  Search, Plus, Edit, Trash2, X, AlertCircle, RefreshCw, Eye, ToggleLeft, ToggleRight, CheckCircle2, LayoutTemplate
} from 'lucide-react';

export default function Popups({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';
  const { showError, hideError, clearAllErrors } = useValidation();

  const [popups, setPopups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentPopup, setCurrentPopup] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState(null);

  // File Upload states
  const [desktopFile, setDesktopFile] = useState(null);
  const [mobileFile, setMobileFile] = useState(null);
  const [desktopPreview, setDesktopPreview] = useState('');
  const [mobilePreview, setMobilePreview] = useState('');

  // Form fields
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ctaText: '',
    ctaUrl: '',
    displayPages: ['Home Page'],
    triggerType: 'On Page Load',
    delaySeconds: 0,
    repeatFrequency: 'Show Once',
    repeatCustomSeconds: 0,
    maxDisplaysPerSession: 1,
    priority: 1,
    animation: 'Fade',
    popupSize: 'Medium',
    showCloseButton: true,
    closeOnOverlayClick: true,
    closeOnEsc: true,
    disableBackgroundScroll: true,
    startDate: '',
    endDate: '',
    status: 'Draft'
  });

  const availablePages = [
    'Home Page', 'Shop Page', 'Product Details Page',
    'Blog', 'About'
  ];

  const fetchPopups = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/popups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve popups.');
      }

      let filtered = data.data || [];
      if (search.trim()) {
        const term = search.toLowerCase();
        filtered = filtered.filter(p => p.title.toLowerCase().includes(term));
      }

      setPopups(filtered);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPopups();
  }, []);

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('File size too large. Maximum size is 10MB.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    if (type === 'desktop') {
      setDesktopFile(file);
      setDesktopPreview(previewUrl);
      hideError(document.getElementById('popup-desktop-file'));
    } else if (type === 'mobile') {
      setMobileFile(file);
      setMobilePreview(previewUrl);
    }
  };

  const handleCheckboxChange = (page) => {
    setFormData(prev => {
      let pages = [...prev.displayPages];
      if (pages.includes(page)) {
        pages = pages.filter(p => p !== page);
      } else {
        pages.push(page);
      }
      return { ...prev, displayPages: pages };
    });
  };

  const resetForm = () => {
    setCurrentPopup(null);
    setDesktopFile(null);
    setMobileFile(null);
    setDesktopPreview('');
    setMobilePreview('');
    setFormData({
      title: '', description: '', ctaText: '', ctaUrl: '', displayPages: ['Home Page'],
      triggerType: 'On Page Load', delaySeconds: 0, repeatFrequency: 'Show Once',
      repeatCustomSeconds: 0, maxDisplaysPerSession: 1, priority: 1, animation: 'Fade',
      popupSize: 'Medium', showCloseButton: true, closeOnOverlayClick: true,
      closeOnEsc: true, disableBackgroundScroll: true, startDate: '', endDate: '', status: 'Draft'
    });
    setError('');
  };

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      setError('Access denied: Only Super Admin users can create popups.');
      return;
    }
    resetForm();
    clearAllErrors();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (popup) => {
    resetForm();
    setCurrentPopup(popup);
    setFormData({
      title: popup.title, description: popup.description, ctaText: popup.ctaText, ctaUrl: popup.ctaUrl,
      displayPages: popup.displayPages, triggerType: popup.triggerType, delaySeconds: popup.delaySeconds,
      repeatFrequency: popup.repeatFrequency, repeatCustomSeconds: popup.repeatCustomSeconds,
      maxDisplaysPerSession: popup.maxDisplaysPerSession, priority: popup.priority, animation: popup.animation,
      popupSize: popup.popupSize, showCloseButton: popup.showCloseButton, closeOnOverlayClick: popup.closeOnOverlayClick,
      closeOnEsc: popup.closeOnEsc, disableBackgroundScroll: popup.disableBackgroundScroll,
      startDate: popup.startDate ? popup.startDate.substring(0, 16) : '',
      endDate: popup.endDate ? popup.endDate.substring(0, 16) : '',
      status: popup.status
    });
    setDesktopPreview(popup.desktopImage || '');
    setMobilePreview(popup.mobileImage || '');
    clearAllErrors();
    setIsFormOpen(true);
  };

  const handleDuplicate = (popup) => {
    handleOpenEdit(popup);
    setCurrentPopup(null);
    setFormData(prev => ({ ...prev, title: `${prev.title} (Copy)`, status: 'Draft' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.title.trim()) {
      showError(document.getElementById('popup-title'), 'Please fill out this field.'); return;
    }
    if (!currentPopup && !desktopFile && !desktopPreview) {
      showError(document.getElementById('popup-desktop-file'), 'Please upload a desktop image.'); return;
    }

    setFormLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const data = new FormData();

      Object.keys(formData).forEach(key => {
        if (key === 'displayPages') {
          data.append(key, JSON.stringify(formData[key]));
        } else if (key === 'startDate' || key === 'endDate') {
          if (formData[key]) data.append(key, formData[key]);
        } else {
          data.append(key, formData[key]);
        }
      });

      if (desktopFile) {
        data.append('desktopImage', desktopFile);
      } else if (desktopPreview) {
        data.append('desktopImage', desktopPreview);
      }

      if (mobileFile) {
        data.append('mobileImage', mobileFile);
      } else if (mobilePreview) {
        data.append('mobileImage', mobilePreview);
      }

      const url = currentPopup ? `/api/popups/${currentPopup._id}` : '/api/popups';
      const method = currentPopup ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method, headers: { 'Authorization': `Bearer ${token}` }, body: data
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.message || 'Failed to save popup.');

      setSuccess(`Popup ${currentPopup ? 'updated' : 'created'} successfully!`);
      setIsFormOpen(false);
      fetchPopups();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleStatus = async (popup) => {
    try {
      const token = localStorage.getItem('adminToken');
      const newStatus = popup.status === 'Active' ? 'Inactive' : 'Active';
      const response = await fetch(`/api/popups/${popup._id}/status`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error('Failed to update status.');
      fetchPopups();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) return;
    if (!window.confirm('Delete this popup?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/popups/${id}`, {
        method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to delete popup.');
      setSuccess('Popup deleted successfully.');
      fetchPopups();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Dynamic Popup Management</h1>
          <p className="text-slate-500 text-xs mt-1">Manage promotional popups across your storefront.</p>
        </div>
        {isSuperAdmin && (
          <button onClick={handleOpenCreate} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md shadow-blue-100 transition-all hover:scale-[1.02]">
            <Plus size={16} /> Create Popup
          </button>
        )}
      </div>

      {success && <div className="flex items-center gap-3 p-4 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-semibold"><CheckCircle2 size={16} className="text-emerald-600" />{success}</div>}
      {error && <div className="flex items-center gap-3 p-4 bg-rose-50 text-rose-800 rounded-xl text-xs font-semibold"><AlertCircle size={16} className="text-rose-600" />{error}</div>}

      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden p-4">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-full md:max-w-md">
            <Search size={16} className="text-slate-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchPopups()} placeholder="Search popups..." className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none w-full" />
          </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center text-slate-400"><RefreshCw className="animate-spin text-blue-500 mb-2" size={32} /><p className="text-xs">Loading popups...</p></div>
        ) : popups.length === 0 ? (
          <div className="py-24 text-center"><p className="text-sm font-bold text-slate-700">No popups found</p></div>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-200 text-slate-500 font-bold uppercase text-[10px]">
                  <th className="px-4 py-3">Preview</th>
                  <th className="px-4 py-3">Title & Pages</th>
                  <th className="px-4 py-3">Trigger & Analytics</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-slate-700">
                {popups.map(popup => (
                  <tr key={popup._id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3"><img src={popup.desktopImage} className="h-10 w-16 object-cover rounded border" alt="preview" /></td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800 text-sm">{popup.title}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[200px]">{popup.displayPages.join(', ')}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[11px] font-semibold text-slate-600 bg-gray-100 inline-block px-2 py-0.5 rounded">{popup.triggerType}</div>
                      <div className="text-[10px] mt-1 text-slate-400">Views: {popup.views} | Clicks: {popup.clicks}</div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggleStatus(popup)} className={`flex items-center cursor-pointer ${popup.status === 'Active' ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {popup.status === 'Active' ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                        <span className="ml-1 font-bold text-[10px] uppercase">{popup.status}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setViewPopup(popup); setIsViewOpen(true); }} className="p-1.5 text-slate-400 bg-gray-50 border rounded-lg cursor-pointer"><Eye size={14} /></button>
                        <button onClick={() => handleOpenEdit(popup)} className="p-1.5 text-blue-500 bg-blue-50/50 border rounded-lg cursor-pointer"><Edit size={14} /></button>
                        {isSuperAdmin && (
                            <>
                                <button onClick={() => handleDuplicate(popup)} className="p-1.5 text-amber-500 bg-amber-50 border rounded-lg cursor-pointer"><LayoutTemplate size={14} /></button>
                                <button onClick={() => handleDelete(popup._id)} className="p-1.5 text-rose-500 bg-rose-50/50 border rounded-lg cursor-pointer"><Trash2 size={14} /></button>
                            </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">{currentPopup ? 'Edit Popup' : 'Create Popup'}</h2>
              <button onClick={() => setIsFormOpen(false)} className="p-2 bg-gray-100 rounded-full cursor-pointer"><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h3 className="font-bold border-b pb-2">Basic Info</h3>
                        <div>
                            <label className="block text-xs font-bold mb-1">Title *</label>
                            <input id="popup-title" type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border rounded-lg p-2" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1">Description *</label>
                            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border rounded-lg p-2" rows="3"></textarea>
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1">Desktop Image *</label>
                            <input id="popup-desktop-file" type="file" onChange={e => handleFileChange(e, 'desktop')} accept="image/*" className="w-full border p-1 rounded-lg text-xs" />
                            {desktopPreview && <img src={desktopPreview} className="mt-2 h-20 rounded border object-cover" alt="desktop preview" />}
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1">Mobile Image (Optional)</label>
                            <input type="file" onChange={e => handleFileChange(e, 'mobile')} accept="image/*" className="w-full border p-1 rounded-lg text-xs" />
                            {mobilePreview && <img src={mobilePreview} className="mt-2 h-20 rounded border object-cover" alt="mobile preview" />}
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1">CTA Text</label>
                            <input type="text" value={formData.ctaText} onChange={e => setFormData({...formData, ctaText: e.target.value})} className="w-full border rounded-lg p-2" placeholder="e.g. Shop Now" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1">CTA URL</label>
                            <input type="text" value={formData.ctaUrl} onChange={e => setFormData({...formData, ctaUrl: e.target.value})} className="w-full border rounded-lg p-2" placeholder="/shop" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-bold border-b pb-2">Trigger & Display Settings</h3>
                        
                        <div>
                            <label className="block text-xs font-bold mb-1">Display Pages *</label>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                {availablePages.map(page => (
                                    <label key={page} className="flex items-center gap-2 bg-gray-50 p-2 rounded border">
                                        <input type="checkbox" checked={formData.displayPages.includes(page)} onChange={() => handleCheckboxChange(page)} />
                                        {page}
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold mb-1">Trigger Type</label>
                                <select value={formData.triggerType} onChange={e => setFormData({...formData, triggerType: e.target.value})} className="w-full border rounded-lg p-2 bg-white">
                                    <option>On Page Load</option>
                                    <option>After X Seconds</option>
                                    <option>After User Scroll</option>
                                    <option>Exit Intent (Desktop)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1">Delay (Sec)</label>
                                <input type="number" value={formData.delaySeconds} onChange={e => setFormData({...formData, delaySeconds: e.target.value})} className="w-full border rounded-lg p-2" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold mb-1">Repeat Frequency</label>
                                <select value={formData.repeatFrequency} onChange={e => setFormData({...formData, repeatFrequency: e.target.value})} className="w-full border rounded-lg p-2 bg-white">
                                    <option>Show Once</option>
                                    <option>Every 30 Seconds</option>
                                    <option>Every 60 Seconds</option>
                                    <option>Custom</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1">Max Displays/Session</label>
                                <input type="number" value={formData.maxDisplaysPerSession} onChange={e => setFormData({...formData, maxDisplaysPerSession: e.target.value})} className="w-full border rounded-lg p-2" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold mb-1">Popup Size</label>
                                <select value={formData.popupSize} onChange={e => setFormData({...formData, popupSize: e.target.value})} className="w-full border rounded-lg p-2 bg-white">
                                    <option>Small</option><option>Medium</option><option>Large</option><option>Full Screen</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1">Animation</label>
                                <select value={formData.animation} onChange={e => setFormData({...formData, animation: e.target.value})} className="w-full border rounded-lg p-2 bg-white">
                                    <option>Fade</option><option>Scale</option><option>Slide Up</option><option>Bounce</option>
                                </select>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold mb-1">Status</label>
                                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border rounded-lg p-2 bg-white">
                                    <option>Active</option><option>Inactive</option><option>Draft</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1">Priority (1 is highest)</label>
                                <input type="number" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} className="w-full border rounded-lg p-2" />
                            </div>
                        </div>

                    </div>
                </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 border rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold cursor-pointer">{formLoading ? 'Saving...' : 'Save Popup'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {isViewOpen && viewPopup && (
        <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden relative shadow-2xl">
                <button onClick={() => setIsViewOpen(false)} className="absolute top-4 right-4 z-10 p-2 bg-white/50 hover:bg-white rounded-full cursor-pointer transition"><X size={20}/></button>
                <img src={viewPopup.desktopImage} className="w-full h-auto object-cover max-h-[60vh]" alt="View" />
                <div className="p-6">
                    <h3 className="text-xl font-black text-slate-800">{viewPopup.title}</h3>
                    <p className="text-sm text-slate-500 mt-2">{viewPopup.description}</p>
                    {viewPopup.ctaText && (
                        <div className="mt-4"><a href={viewPopup.ctaUrl || '#'} className="inline-block bg-slate-900 text-white font-bold py-2 px-6 rounded-lg">{viewPopup.ctaText}</a></div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
