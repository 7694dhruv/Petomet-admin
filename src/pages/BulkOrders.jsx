import { useState, useEffect } from 'react';
import {
  Search,
  Eye,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  User,
  Plus,
  RefreshCw,
  Calendar,
  AlertCircle,
  FileCheck,
  Building2,
  Mail,
  Phone,
  MapPin,
  ClipboardList,
  MessageSquare
} from 'lucide-react';

export default function BulkOrders({ defaultRole }) {
  const isSuperAdmin = defaultRole === 'Super Admin';

  const [inquiries, setInquiries] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 8;

  // Modals state
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [inquiryToDelete, setInquiryToDelete] = useState(null);

  // Form states
  const [noteText, setNoteText] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Fetch inquiries list
  const fetchInquiries = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);

      const response = await fetch(`/api/bulk-orders?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve bulk inquiries.');
      }

      setInquiries(data.inquiries || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch admins list for assignment
  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admins?isActive=true', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setAdmins(data || []);
      }
    } catch (err) {
      console.error('Failed to retrieve admins list:', err.message);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [search, statusFilter, currentPage]);

  useEffect(() => {
    fetchAdmins();
  }, []);

  // Update inquiry status
  const handleStatusChange = async (inquiryId, status) => {
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/bulk-orders/${inquiryId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status.');
      }

      setSuccess('Status updated successfully.');
      
      // Update locally
      setInquiries(prev => prev.map(inq => inq._id === inquiryId ? { ...inq, status } : inq));
      
      // Update selected modal details view if open
      if (selectedInquiry && selectedInquiry._id === inquiryId) {
        setSelectedInquiry(prev => ({ ...prev, status }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Assign admin
  const handleAssignAdminChange = async (inquiryId, adminId) => {
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/bulk-orders/${inquiryId}/assign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ adminId })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to assign admin.');
      }

      const assignedAdminObj = admins.find(a => a._id === adminId) || null;
      setSuccess(adminId ? 'Inquiry assigned successfully.' : 'Inquiry unassigned.');
      
      // Update locally
      setInquiries(prev => prev.map(inq => inq._id === inquiryId ? { ...inq, assignedTo: assignedAdminObj } : inq));
      
      // Update selected modal details view if open
      if (selectedInquiry && selectedInquiry._id === inquiryId) {
        setSelectedInquiry(prev => ({ ...prev, assignedTo: assignedAdminObj }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Open note modal
  const openNoteModal = (inquiry) => {
    setSelectedInquiry(inquiry);
    setNoteText('');
    setIsNoteModalOpen(true);
  };

  // Submit note
  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setFormLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/bulk-orders/${selectedInquiry._id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: noteText })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add note.');
      }

      setSuccess('Note added successfully.');
      setIsNoteModalOpen(false);

      // Refresh list to fetch updated notes array
      fetchInquiries();
      
      // Update selected modal details view if open
      if (isDetailsOpen && selectedInquiry) {
        setSelectedInquiry(prev => ({
          ...prev,
          notes: data.notes
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Open details modal
  const openDetailsModal = (inquiry) => {
    setSelectedInquiry(inquiry);
    setIsDetailsOpen(true);
  };

  // Trigger soft delete confirm dialog
  const triggerDeleteConfirm = (inquiry) => {
    setInquiryToDelete(inquiry);
    setIsDeleteConfirmOpen(true);
  };

  // Perform soft delete
  const handleDeleteSubmit = async () => {
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/bulk-orders/${inquiryToDelete._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete inquiry.');
      }

      setSuccess('Inquiry deleted successfully.');
      setIsDeleteConfirmOpen(false);
      
      // Refresh list
      fetchInquiries();
    } catch (err) {
      setError(err.message);
      setIsDeleteConfirmOpen(false);
    }
  };

  // Get color badges dependent on status
  const getStatusBadge = (status) => {
    const styles = {
      Pending: 'bg-amber-50 text-amber-700 border-amber-100',
      Contacted: 'bg-blue-50 text-blue-700 border-blue-100',
      Quoted: 'bg-purple-50 text-purple-700 border-purple-100',
      Approved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      Rejected: 'bg-rose-50 text-rose-700 border-rose-100',
      Completed: 'bg-slate-100 text-slate-700 border-slate-200'
    };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${styles[status] || styles.Pending}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bulk Inquiries</h1>
          <p className="text-sm text-gray-550">Track customer bulk order queries, manage statuses, and assign sales representatives.</p>
        </div>
      </div>

      {/* Alert toasts */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-sm rounded-xl flex items-center gap-3">
          <AlertCircle size={18} className="shrink-0" />
          <span className="font-semibold">{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm rounded-xl flex items-center gap-3">
          <FileCheck size={18} className="shrink-0" />
          <span className="font-semibold">{success}</span>
        </div>
      )}

      {/* Grid search and filters deck */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-3 text-slate-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search customer, company or product SKU..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-bold text-slate-550 uppercase tracking-wider">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white cursor-pointer"
          >
            <option value="All">All Inquiries</option>
            <option value="Pending">Pending</option>
            <option value="Contacted">Contacted</option>
            <option value="Quoted">Quoted</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Completed">Completed</option>
          </select>

          <button
            onClick={fetchInquiries}
            className="p-2 border border-slate-200 rounded-xl text-slate-550 hover:bg-slate-55 hover:text-slate-700 cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Table list */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-slate-550 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="animate-spin text-blue-600" size={32} />
            <p className="font-semibold text-sm">Loading inquiries...</p>
          </div>
        ) : inquiries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold text-slate-550 uppercase tracking-wider">
                  <th className="p-4 pl-6">ID</th>
                  <th className="p-4">Product Info</th>
                  <th className="p-4">Customer Details</th>
                  <th className="p-4">Quantity Requested</th>
                  <th className="p-4 text-center">Inquiry Status</th>
                  <th className="p-4">Assigned Admin</th>
                  <th className="p-4 text-right pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
                {inquiries.map((inq) => (
                  <tr key={inq._id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Inquiry ID */}
                    <td className="p-4 pl-6 font-mono text-xs font-bold text-slate-500">
                      #{inq._id.substring(inq._id.length - 6).toUpperCase()}
                    </td>
                    
                    {/* Product info */}
                    <td className="p-4">
                      {inq.productId ? (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                            <img src={inq.productId.featuredImage} alt="Product" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 line-clamp-1">{inq.productId.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono font-bold uppercase">SKU: {inq.productId.SKU}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-red-500 font-semibold text-xs">Unlinked Product</span>
                      )}
                    </td>

                    {/* Customer details */}
                    <td className="p-4">
                      <div>
                        <div className="font-bold text-slate-950">{inq.fullName}</div>
                        <div className="text-xs text-slate-500">{inq.companyName}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{inq.email} | {inq.mobileNumber}</div>
                      </div>
                    </td>

                    {/* Quantity */}
                    <td className="p-4">
                      <div className="font-extrabold text-slate-900">{inq.quantity.toLocaleString()} units</div>
                      {inq.productId?.sellingPrice && (
                        <div className="text-[10px] text-slate-400">
                          Est. Value: ₹{(inq.quantity * inq.productId.sellingPrice).toLocaleString('en-IN')}
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="p-4 text-center">
                      <div className="inline-flex flex-col items-center gap-1.5">
                        {getStatusBadge(inq.status)}
                        <select
                          value={inq.status}
                          onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                          className="mt-1 text-[10px] font-bold border border-slate-200 rounded-md p-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Quoted">Quoted</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </td>

                    {/* Assigned Representative */}
                    <td className="p-4">
                      <select
                        value={inq.assignedTo?._id || ''}
                        onChange={(e) => handleAssignAdminChange(inq._id, e.target.value)}
                        className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      >
                        <option value="">Unassigned</option>
                        {admins.map((admin) => (
                          <option key={admin._id} value={admin._id}>{admin.name} ({admin.role})</option>
                        ))}
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right pr-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDetailsModal(inq)}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer relative ${
                            inq.notes && inq.notes.length > 0
                              ? 'text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 shadow-sm'
                              : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50 border border-transparent'
                          }`}
                          title={
                            inq.notes && inq.notes.length > 0
                              ? `View Inquiry Details (${inq.notes.length} internal notes)`
                              : 'View Inquiry Details'
                          }
                        >
                          <Eye size={16} />
                          {inq.notes && inq.notes.length > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[8px] font-extrabold text-white shadow-sm ring-1 ring-white">
                              {inq.notes.length}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => openNoteModal(inq)}
                          className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all cursor-pointer"
                          title="Add Internal Note"
                        >
                          <MessageSquare size={16} />
                        </button>
                        <button
                          onClick={() => triggerDeleteConfirm(inq)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                          title="Delete Inquiry"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center text-slate-550 flex flex-col items-center justify-center gap-3">
            <ClipboardList className="text-slate-200" size={48} />
            <p className="font-semibold text-sm">No bulk order inquiries found matching the filters.</p>
          </div>
        )}

        {/* Pagination deck */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
            <span className="text-xs text-slate-550">
              Showing <span className="font-semibold text-slate-700">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
              <span className="font-semibold text-slate-700">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of <span className="font-semibold text-slate-700">{totalItems}</span> items
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${
                  currentPage === 1 ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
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
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border shrink-0 cursor-pointer ${
                        currentPage === pageNum ? 'bg-blue-600 border-blue-600 text-white shadow-xs' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                });
              })()}
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${
                  currentPage === totalPages ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: View Details */}
      {isDetailsOpen && selectedInquiry && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 text-left">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <ClipboardList className="text-blue-600" size={20} />
                <h3 className="text-base font-bold text-slate-900">
                  Bulk Inquiry Details: #{selectedInquiry._id.substring(selectedInquiry._id.length - 6).toUpperCase()}
                </h3>
              </div>
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Product and Status header cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                  {selectedInquiry.productId ? (
                    <>
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-white">
                        <img src={selectedInquiry.productId.featuredImage} alt="Product" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Target Product</span>
                        <div className="font-extrabold text-slate-900 text-sm line-clamp-1">{selectedInquiry.productId.name}</div>
                        <div className="text-xs text-slate-500 font-mono">SKU: {selectedInquiry.productId.SKU}</div>
                      </div>
                    </>
                  ) : (
                    <span className="text-red-500 font-semibold text-xs">Unlinked Product Reference</span>
                  )}
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Inquiry Action State</span>
                  <div className="flex items-center justify-between">
                    {getStatusBadge(selectedInquiry.status)}
                    <select
                      value={selectedInquiry.status}
                      onChange={(e) => handleStatusChange(selectedInquiry._id, e.target.value)}
                      className="text-xs font-bold border border-slate-200 rounded-lg p-1.5 bg-white cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Inquiry Specifications */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-1">Customer Requirements</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  <div className="flex items-start gap-2.5">
                    <User className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Contact Name</span>
                      <span className="font-bold text-slate-800">{selectedInquiry.fullName}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Building2 className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Company Name</span>
                      <span className="font-bold text-slate-800">{selectedInquiry.companyName}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Mail className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Email Address</span>
                      <a href={`mailto:${selectedInquiry.email}`} className="font-bold text-blue-600 hover:underline">{selectedInquiry.email}</a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Mobile Number</span>
                      <span className="font-bold text-slate-800">{selectedInquiry.mobileNumber}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <ClipboardList className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Quantity Requested</span>
                      <span className="font-extrabold text-slate-900">{selectedInquiry.quantity.toLocaleString()} Units</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Delivery Location</span>
                      <span className="font-semibold text-slate-800">{selectedInquiry.deliveryLocation}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Expected Delivery Date</span>
                      <span className="font-semibold text-slate-800">
                        {selectedInquiry.expectedDeliveryDate ? new Date(selectedInquiry.expectedDeliveryDate).toLocaleDateString() : 'Immediate / Not Specified'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Building2 className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">GST Number</span>
                      <span className="font-semibold text-slate-800 uppercase">{selectedInquiry.gstNumber || 'Not Provided'}</span>
                    </div>
                  </div>
                </div>

                {selectedInquiry.additionalRequirements && (
                  <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-200/40 space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Additional Requirements</span>
                    <p className="text-xs text-slate-655 leading-relaxed font-semibold">{selectedInquiry.additionalRequirements}</p>
                  </div>
                )}
              </div>

              {/* Assignment Selectors */}
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between gap-4">
                <div className="text-xs font-bold text-slate-600">Assign inquiry to sales representative:</div>
                <select
                  value={selectedInquiry.assignedTo?._id || ''}
                  onChange={(e) => handleAssignAdminChange(selectedInquiry._id, e.target.value)}
                  className="text-xs font-semibold border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="">Unassigned</option>
                  {admins.map((admin) => (
                    <option key={admin._id} value={admin._id}>{admin.name} ({admin.role})</option>
                  ))}
                </select>
              </div>

              {/* Internal Notes History timeline */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <span>Internal Activity Notes</span>
                    {selectedInquiry.notes && selectedInquiry.notes.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-[10px] font-bold text-purple-600 border border-purple-100 animate-in fade-in zoom-in-75 duration-200">
                        {selectedInquiry.notes.length}
                      </span>
                    )}
                  </h4>
                  <button
                    onClick={() => { setIsNoteModalOpen(true); setNoteText(''); }}
                    className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Add Note
                  </button>
                </div>

                {selectedInquiry.notes && selectedInquiry.notes.length > 0 ? (
                  <div className="space-y-3 pl-2">
                    {selectedInquiry.notes.map((note, nIdx) => (
                      <div key={nIdx} className="relative pl-6 border-l-2 border-slate-150 py-1 space-y-1">
                        <div className="absolute -left-[5.5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-600" />
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-slate-850">{note.adminName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(note.createdAt || note.updatedAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-200/30">
                          {note.text}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No activity logs recorded. Assign an admin or log a customer interaction check.</p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Close View
              </button>
              <button
                onClick={() => { setIsDetailsOpen(false); triggerDeleteConfirm(selectedInquiry); }}
                className="px-4 py-2 bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={14} /> Delete Inquiry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Note */}
      {isNoteModalOpen && selectedInquiry && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <form onSubmit={handleNoteSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <MessageSquare className="text-blue-600" size={18} />
                <h3 className="text-base font-bold text-slate-900">Add Internal Note</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Log internal status changes or note conversations with customer <span className="font-bold text-slate-800">{selectedInquiry.fullName}</span> from <span className="font-bold text-slate-800">{selectedInquiry.companyName}</span>.
              </p>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Note Content</label>
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="e.g. Quoted discounted price of ₹420 per unit due to bulk commitment..."
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                  required
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formLoading || !noteText.trim()}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-100 transition-all cursor-pointer disabled:opacity-50"
              >
                {formLoading ? 'Saving note...' : 'Save Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Delete Soft Confirm */}
      {isDeleteConfirmOpen && inquiryToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="p-6 text-center space-y-4">
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-full w-fit mx-auto text-rose-600">
                <Trash2 size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">Delete Inquiry?</h3>
                <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                  Are you sure you want to delete the bulk inquiry from <span className="font-bold text-slate-800">{inquiryToDelete.fullName}</span>? This item will be soft-deleted from the database list.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Keep Inquiry
              </button>
              <button
                onClick={handleDeleteSubmit}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md shadow-rose-100 transition-all cursor-pointer animate-pulse"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
