import { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  ShoppingCart,
  Monitor,
  Smartphone,
  Laptop,
  Globe,
  Calendar,
  User,
  Phone,
  Mail,
  AlertCircle
} from 'lucide-react';

export default function ActiveCartsPage({ currentUser }) {
  const [activeCarts, setActiveCarts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchActiveCarts = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/user-activity/active-carts', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch active carts');
      }
      setActiveCarts(data.activeCarts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveCarts();
  }, []);

  const handleRefresh = () => {
    fetchActiveCarts();
  };

  // Filter carts by search query
  const filteredCarts = activeCarts.filter(cart => {
    const name = cart.userName?.toLowerCase() || '';
    const email = cart.contact?.email?.toLowerCase() || '';
    const phone = String(cart.contact?.mobileNumber || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return name.includes(query) || email.includes(query) || phone.includes(query);
  });

  const getDeviceIcon = (device) => {
    if (device?.toLowerCase() === 'mobile') return <Smartphone className="w-4 h-4 text-emerald-500" />;
    if (device?.toLowerCase() === 'tablet') return <Laptop className="w-4 h-4 text-indigo-500" />;
    return <Monitor className="w-4 h-4 text-blue-500" />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ShoppingCart className="text-blue-600 w-6 h-6" /> Cart Activity Tracker
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time list of users who currently have items saved in their shopping carts.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-all font-semibold shadow-sm text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Stats Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Carts</span>
            <span className="text-2xl font-bold text-slate-800">{activeCarts.length}</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Search Header */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by user or contact..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-slate-600 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="text-slate-500 text-xs font-medium">
            Showing {filteredCarts.length} of {activeCarts.length} items
          </div>
        </div>

        {error && (
          <div className="p-5 bg-rose-50 text-rose-600 flex items-center gap-3 border-b border-rose-100 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Table/List Area */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
              <p className="font-semibold text-sm">Loading active carts data...</p>
            </div>
          ) : filteredCarts.length === 0 ? (
            <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
              <ShoppingCart className="w-12 h-12 text-slate-300" />
              <p className="font-bold text-slate-700 text-lg">No active carts found</p>
              <p className="text-slate-400 text-sm">Carts will appear here when users add items to their carts.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">User Details</th>
                  <th className="py-4 px-6">Items in Cart</th>
                  <th className="py-4 px-6">Cart Total</th>
                  <th className="py-4 px-6">Device & Browser</th>
                  <th className="py-4 px-6">IP Address</th>
                  <th className="py-4 px-6">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600 text-sm">
                {filteredCarts.map((cart) => (
                  <tr key={cart._id} className="hover:bg-slate-50/50 transition-all">
                    {/* User Details */}
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-800 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" /> {cart.userName || 'Guest/Unknown'}
                        </span>
                        {cart.contact?.email && (
                          <span className="text-xs text-slate-400 flex items-center gap-1.5">
                            <Mail className="w-3 h-3" /> {cart.contact.email}
                          </span>
                        )}
                        {cart.contact?.mobileNumber && (
                          <span className="text-xs text-slate-400 flex items-center gap-1.5">
                            <Phone className="w-3 h-3" /> {cart.contact.countryCode || '+91'} {cart.contact.mobileNumber}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Cart Items with counts */}
                    <td className="py-4 px-6 max-w-xs">
                      <div className="flex flex-col gap-1.5">
                        {cart.items?.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-4 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs">
                            <span className="font-medium text-slate-700 truncate max-w-[180px]">
                              {item.productName}
                            </span>
                            <span className="bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-md text-[10px] shrink-0 border border-blue-100">
                              Qty: {item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                                          {/* Cart Total */}
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        {/* Total Price calculation */}
                        <span className="font-bold text-slate-800">
                          ₹{(cart.items?.reduce((sum, item) => sum + ((item.sellingPrice || 0) * (item.quantity || 1)), 0) || 0).toLocaleString('en-IN')}
                        </span>
                        {/* Total quantity calculation */}
                        <span className="text-xs text-slate-400">
                          {cart.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0} items
                        </span>
                      </div>
                    </td>

                    {/* Device & Browser */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md font-medium text-xs border border-slate-200">
                          {getDeviceIcon(cart.deviceInfo)}
                          {cart.deviceInfo}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md font-medium text-xs border border-slate-200">
                          <Globe className="w-3.5 h-3.5 text-slate-400" />
                          {cart.browserInfo}
                        </span>
                      </div>
                    </td>

                    {/* IP Address */}
                    <td className="py-4 px-6 font-mono text-xs">
                      {cart.ipAddress || 'N/A'}
                    </td>
                        
                    {/* Timestamp */}
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(cart.lastActivity)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
