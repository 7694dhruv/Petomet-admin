import React, { useEffect, useState } from 'react';
import { ShoppingCart, Eye, Download, Printer, Send, Search, Filter, Loader2, ArrowRight, Clock, CheckCircle2, XCircle, FileText, Calendar, IndianRupee, RefreshCw, User, Phone, Mail, Building, ChevronLeft, ChevronRight } from 'lucide-react';
import { generateInvoicePDF } from '../utils/invoice';
import { formatCurrency } from '../utils/pricing';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filtering
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const [stats, setStats] = useState({
    totalSales: 0,
    Pending: 0,
    Confirmed: 0,
    Processing: 0,
    Packed: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0
  });

  // Selected Order Drawer
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [submittingNote, setSubmittingNote] = useState(false);
  const [adminNoteText, setAdminNoteText] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [currentPage, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);

      // Send filters to the backend API
      if (search.trim()) {
        params.append('search', search.trim());
      }
      if (statusFilter !== 'All') {
        params.append('status', statusFilter);
      }

      const response = await fetch(`/api/orders/admin/all?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch orders.');
      }

      setOrders(data.orders || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0); // Correctly sets total orders from DB (e.g. 95)

      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchOrders();
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingStatusId(orderId);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/orders/admin/${orderId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orderStatus: newStatus })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update order status.');
      }

      // Refresh listing & update drawer if open
      fetchOrders();
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder(prev => ({ ...prev, orderStatus: newStatus }));
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleSendWhatsAppAgain = (order) => {
    const ship = order.shippingDetails || {};

    // Clean and normalize mobile number for WhatsApp redirect
    const rawPhone = ship.mobileNumber || '';
    const cleanPhone = rawPhone.replace(/\D/g, ''); // Keep only digits
    const targetPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    let prodListText = '';
    const items = order.invoiceSnapshot && order.invoiceSnapshot.length > 0 ? order.invoiceSnapshot : (order.items || []).map(item => ({
      name: item.productId?.name || 'Solar Energy Product',
      sku: item.productId?.SKU || 'N/A',
      quantity: item.quantity,
      price: item.price,
      gst: item.gst || 0,
      lineTotal: item.price * item.quantity
    }));

    items.forEach((item, index) => {
      prodListText += `\n${index + 1}. *${item.name}*\n   Qty: ${item.quantity}\n   Price: ₹${item.price.toLocaleString()}\n   SKU: ${item.sku}\n`;
    });

    const waMessage = `🛒 *New Order Received*

*Order No:* ${order.orderNumber}
*Invoice No:* ${order.invoiceNumber}

*Customer:* ${ship.fullName || 'N/A'}
*Company:* ${ship.companyName || 'N/A'}
*Mobile:* ${ship.mobileNumber || 'N/A'}
*Email:* ${ship.email || 'N/A'}
${ship.gstNumber ? `*GST:* ${ship.gstNumber.toUpperCase()}\n` : ''}
*Products:*
${prodListText}
*Subtotal:* ₹${Math.round(order.subtotal || 0).toLocaleString()}
*GST (Estimated):* ₹${Math.round(order.gstTotal || 0).toLocaleString()}
*Grand Total:* ₹${Math.round(order.grandTotal || 0).toLocaleString()}

*Shipping Address:*
${ship.fullAddress || ''}
${ship.city || ''}, ${ship.state || ''} - ${ship.pincode || ''}
${ship.country || 'India'}

Thank You.`;

    const encodedMsg = encodeURIComponent(waMessage);
    const waUrl = `https://wa.me/${targetPhone}?text=${encodedMsg}`;
    window.open(waUrl, '_blank');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-800 border border-rose-200';
      case 'Shipped':
        return 'bg-cyan-100 text-cyan-800 border border-cyan-200';
      case 'Packed':
        return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'Processing':
        return 'bg-indigo-100 text-indigo-800 border border-indigo-200';
      case 'Confirmed':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      default:
        return 'bg-amber-100 text-amber-800 border border-amber-200';
    }
  };

  const openOrderDrawer = async (order) => {
    setSelectedOrder(order);
    setAdminNoteText(order.adminNotes || '');
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Order Management</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">Review checkout requests, invoice generation, status transitions and restock operations.</p>
        </div>
      </div>

            {/* Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 select-none">
        {/* Total Sales */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Total Sales</span>
          <span className="text-sm font-extrabold text-slate-800 mt-1 block truncate" title={formatCurrency(stats.totalSales)}>
            {formatCurrency(stats.totalSales)}
          </span>
        </div>

        {/* Pending Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Pending</span>
          <span className="text-xl font-extrabold text-amber-600 mt-1 block">
            {stats.Pending || 0}
          </span>
        </div>

        {/* Confirmed Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Confirmed</span>
          <span className="text-xl font-extrabold text-indigo-600 mt-1 block">
            {stats.Confirmed || 0}
          </span>
        </div>

        {/* Processing Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Processing</span>
          <span className="text-xl font-extrabold text-purple-600 mt-1 block">
            {stats.Processing || 0}
          </span>
        </div>

        {/* Packed Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Packed</span>
          <span className="text-xl font-extrabold text-orange-500 mt-1 block">
            {stats.Packed || 0}
          </span>
        </div>

        {/* Shipped Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Shipped</span>
          <span className="text-xl font-extrabold text-sky-500 mt-1 block">
            {stats.Shipped || 0}
          </span>
        </div>

        {/* Delivered Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Delivered</span>
          <span className="text-xl font-extrabold text-emerald-600 mt-1 block">
            {stats.Delivered || 0}
          </span>
        </div>

        {/* Cancelled Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[90px]">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Cancelled</span>
          <span className="text-xl font-extrabold text-rose-600 mt-1 block">
            {stats.Cancelled || 0}
          </span>
        </div>
      </div>


      {/* Filter Options */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Order ID, Invoice ID, Customer or Company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={handleSearchKeyPress}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0 select-none">
          <Filter size={16} className="text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1); // ADD THIS LINE: Reset page to 1
            }}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer w-full md:w-auto"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Processing">Processing</option>
            <option value="Packed">Packed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            onClick={fetchOrders}
            className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
            title="Refresh List"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-150 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
            <p className="text-xs text-slate-400 font-bold animate-pulse">Loading orders list...</p>
          </div>
        ) : error ? (
          <div className="py-20 text-center text-rose-500 font-bold text-xs">
            ⚠️ {error}
          </div>
        ) : orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200 select-none">
                  <th className="p-4">Order Details</th>
                  <th className="p-4">Customer Details</th>
                  <th className="p-4 text-right">Grand Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                {orders.map((ord) => {
                  const ship = ord.shippingDetails || {};

                  return (
                    <tr key={ord._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <span className="font-mono text-slate-800 font-bold block">{ord.orderNumber}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">Inv: {ord.invoiceNumber}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-slate-850 block">{ship.fullName || 'N/A'}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{ship.companyName || 'Guest'}</span>
                      </td>
                      <td className="p-4 text-right text-slate-800 font-bold">
                        {formatCurrency(ord.grandTotal || ord.totalAmount || 0)}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-black uppercase ${getStatusColor(ord.orderStatus)}`}>
                          {ord.orderStatus || 'Pending'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 font-medium">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 select-none">
                          <button
                            onClick={() => openOrderDrawer(ord)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all active:scale-90 cursor-pointer"
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => generateInvoicePDF(ord)}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all active:scale-90 cursor-pointer"
                            title="Download Invoice PDF"
                          >
                            <Download size={14} />
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(ord._id, 'Delivered')}
                            disabled={['Delivered', 'Cancelled'].includes(ord.orderStatus)}
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-all active:scale-90 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                            title="Quick Complete (Deliver)"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(ord._id, 'Cancelled')}
                            disabled={['Delivered', 'Cancelled', 'Shipped'].includes(ord.orderStatus)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all active:scale-90 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                            title="Cancel Order"
                          >
                            <XCircle size={14} />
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
          <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
            <div className="h-16 w-16 bg-slate-100 text-slate-400 flex items-center justify-center rounded-full text-2xl">
              📦
            </div>
            <h3 className="text-sm font-bold text-slate-700">No orders found</h3>
            <p className="text-xs text-slate-400 max-w-xs font-semibold leading-relaxed">Adjust filters or search parameters to locate sales orders.</p>
          </div>
        )}
      </div>

      {/* ================= PAGINATION BAR ================= */}
      {totalPages > 1 && (
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-150 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
          <span className="text-xs text-slate-500 font-semibold">
            Showing <span className="font-bold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
            <span className="font-bold text-slate-700">
              {currentPage * itemsPerPage > totalItems ? totalItems : currentPage * itemsPerPage}
            </span>{' '}
            of <span className="font-bold text-slate-700">{totalItems}</span> orders
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === 1
                ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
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
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border shrink-0 cursor-pointer ${currentPage === pageNum ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              });
            })()}
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`p-1.5 rounded-lg border text-slate-500 transition-colors shrink-0 ${currentPage === totalPages
                ? 'bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed'
                : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                }`}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
      {/* ================================================== */}

      {/* Details Side Drawer Overlay */}
      {drawerOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300" onClick={() => setDrawerOpen(false)} />

          <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col transition-transform duration-300 animate-in slide-in-from-right select-text">
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50 select-none">
              <div>
                <h3 className="text-base font-black text-slate-800 uppercase tracking-wide">
                  Order Details: {selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Commercial Invoice No: {selectedOrder.invoiceNumber}</p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Drawer Body Scroll */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Top Banner Status Update */}
              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
                <div>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Current Status</span>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-black uppercase mt-1 ${getStatusColor(selectedOrder.orderStatus)}`}>
                    {selectedOrder.orderStatus}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">Update Status:</span>
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) => handleUpdateStatus(selectedOrder._id, e.target.value)}
                    disabled={['Delivered', 'Cancelled'].includes(selectedOrder.orderStatus)}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer disabled:opacity-50"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Packed">Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Customer & Company coordinates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 select-none">
                    <User size={14} className="text-blue-600" />
                    Customer Details
                  </h4>
                  <div className="text-xs space-y-2 leading-relaxed font-semibold">
                    <p><span className="text-slate-400 font-bold block uppercase text-[9px]">Full Name</span>{selectedOrder.shippingDetails?.fullName}</p>
                    <p><span className="text-slate-400 font-bold block uppercase text-[9px]">Company Name</span>{selectedOrder.shippingDetails?.companyName}</p>
                    <p><span className="text-slate-400 font-bold block uppercase text-[9px]">Contact info</span>{selectedOrder.shippingDetails?.mobileNumber} • {selectedOrder.shippingDetails?.email}</p>
                    {selectedOrder.shippingDetails?.gstNumber && (
                      <p><span className="text-slate-400 font-bold block uppercase text-[9px]">GSTIN</span>{selectedOrder.shippingDetails.gstNumber.toUpperCase()}</p>
                    )}
                  </div>
                </div>

                <div className="border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 select-none">
                    <Building size={14} className="text-blue-600" />
                    Shipping Destination
                  </h4>
                  <div className="text-xs space-y-2 leading-relaxed font-semibold">
                    <p><span className="text-slate-400 font-bold block uppercase text-[9px]">State / Region</span>{selectedOrder.shippingDetails?.state}</p>
                    <p><span className="text-slate-400 font-bold block uppercase text-[9px]">City & Pincode</span>{selectedOrder.shippingDetails?.city} - {selectedOrder.shippingDetails?.pincode}</p>
                    <p><span className="text-slate-400 font-bold block uppercase text-[9px]">Delivery Street Address</span>{selectedOrder.shippingDetails?.fullAddress}</p>
                    <p><span className="text-slate-400 font-bold block uppercase text-[9px]">Country</span>{selectedOrder.shippingDetails?.country}</p>
                  </div>
                </div>
              </div>

              {/* Items details table */}
              <div className="border border-slate-150 rounded-2xl overflow-hidden shadow-xs">
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-150 select-none">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Line Items Details</h4>
                </div>
                <div className="divide-y divide-slate-100 bg-white">
                  {selectedOrder.invoiceSnapshot && selectedOrder.invoiceSnapshot.length > 0 ? (
                    selectedOrder.invoiceSnapshot.map((item, idx) => (
                      <div key={idx} className="p-4 flex justify-between items-center gap-4 text-xs font-semibold">
                        <div className="text-left pr-4">
                          <h5 className="font-bold text-slate-800 leading-snug flex items-center gap-1.5 flex-wrap">
                            {item.name}
                            {(item.isOfferOfWeek || item.offerPriceUsed) && (
                              <span className="bg-blue-100 text-blue-800 text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider select-none shrink-0">
                                Offer of the Week
                              </span>
                            )}
                          </h5>
                          <span className="text-[9px] font-mono text-slate-400 block mt-0.5">{item.sku}</span>
                        </div>
                        <div className="flex gap-6 text-right shrink-0">
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase font-bold select-none">Price</span>
                            <span>₹{item.price.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase font-bold select-none">Qty</span>
                            <span>{item.quantity}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase font-bold select-none">GST</span>
                            <span>{item.gst}%</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase font-bold select-none">Total</span>
                            <span className="font-extrabold text-slate-900">{formatCurrency(item.lineTotal)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="p-4 flex justify-between items-center gap-4 text-xs font-semibold">
                        <div className="text-left pr-4">
                          <h5 className="font-bold text-slate-800 leading-snug flex items-center gap-1.5 flex-wrap">
                            {item.productId?.name || 'Solar Energy Item'}
                            {(item.isOfferOfWeek || item.offerPriceUsed) && (
                              <span className="bg-blue-100 text-blue-800 text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider select-none shrink-0">
                                Offer of the Week
                              </span>
                            )}
                          </h5>
                          <span className="text-[9px] font-mono text-slate-400 block mt-0.5">{item.productId?.SKU || 'N/A'}</span>
                        </div>
                        <div className="flex gap-6 text-right shrink-0">
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase font-bold select-none">Price</span>
                            <span>{formatCurrency(item.price)}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase font-bold select-none">Qty</span>
                            <span>{item.quantity}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase font-bold select-none">Total</span>
                            <span className="font-extrabold text-slate-900">{formatCurrency(item.price * item.quantity)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Totals Breakdown */}
              <div className="flex justify-end pt-2">
                <div className="w-full max-w-xs space-y-2 border-t border-slate-200 pt-4 text-xs font-semibold text-right select-none">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subtotal (Base MRP):</span>
                    <span className="text-slate-800">{formatCurrency(selectedOrder.subtotal || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">GST Taxes (Included):</span>
                    <span className="text-slate-800">{formatCurrency(selectedOrder.gstTotal || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{selectedOrder.shippingLabel || 'Shipping'}:</span>
                    <span className="text-slate-800">
                      {selectedOrder.totalShipping === 0 ? (
                        <span className="text-emerald-600 font-bold">FREE</span>
                      ) : (
                        formatCurrency(selectedOrder.shippingCharge || 0)
                      )}
                    </span>
                  </div>
                  {selectedOrder.shippingGST > 0 && (
                    <div className="flex justify-between text-[11px] text-gray-400 pl-3">
                      <span>GST on Shipping ({selectedOrder.shippingType === 'percentage' ? 'Rate' : 'Amount'}):</span>
                      <span>{formatCurrency(selectedOrder.shippingGST)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-black text-slate-950">
                    <span>Grand Total:</span>
                    <span>{formatCurrency(selectedOrder.grandTotal || 0)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50 select-none">
              <button
                onClick={() => handleSendWhatsAppAgain(selectedOrder)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-emerald-100 flex items-center gap-1.5 active:scale-95 cursor-pointer"
                title="Resend WhatsApp Details"
              >
                <Send size={14} />
                Send WhatsApp Again
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => generateInvoicePDF(selectedOrder)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-blue-150 flex items-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Download size={14} />
                  Download Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
