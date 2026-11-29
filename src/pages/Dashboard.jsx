import { useState, useEffect, useRef } from 'react';
import StatCard from '../components/statcard';
import AnalyticsChart from '../components/AnalyticsChart';
import BestSellingProducts from '../components/BestSellingProducts';
import { jsPDF } from 'jspdf';
import {
  IndianRupee,
  ShoppingCart,
  Users,
  MessageSquare,
  FileCheck,
  Eye,
  Boxes,
  AlertTriangle,
  RefreshCw,
  Calendar,
  FileText,
  Download,
  PlusCircle,
  Clock,
  CheckCircle,
  XCircle,
  Bell,
  Activity,
  Plus,
  Play,
  FileSpreadsheet
} from 'lucide-react';
import { formatCurrency } from '../utils/pricing';

export default function Dashboard() {
  // Global States
  const [range, setRange] = useState('30days');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showCustomDates, setShowCustomDates] = useState(false);

  // Active Category Tab for the 23 metrics
  const [activeTab, setActiveTab] = useState('overview');

  // Chart state
  const [chartResolution, setChartResolution] = useState('monthly');
  const [chartData, setChartData] = useState([]);
  const [chartCategoryData, setChartCategoryData] = useState([]);
  const [chartsLoading, setChartsLoading] = useState(false);

  // Dashboard Summary State
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Auto Refresh Countdown (30 seconds)
  const [countdown, setCountdown] = useState(30);
  const countdownTimerRef = useRef(null);

  // Toast notifications for real-time alerts
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('adminToken');

      let queryStr = `?range=${range}`;
      if (range === 'custom') {
        if (startDate) queryStr += `&startDate=${startDate}`;
        if (endDate) queryStr += `&endDate=${endDate}`;
      }

      const res = await fetch(`/api/admin/dashboard${queryStr}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to load dashboard statistics.');
      }

      setDashboardData(data);
      setLastUpdated(new Date());
      setCountdown(30); // reset countdown
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchChartData = async () => {
    try {
      setChartsLoading(true);
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/admin/dashboard/charts?resolution=${chartResolution}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setChartData(data.salesPerformance);
        setChartCategoryData(data.categorySales);
      }
    } catch (err) {
      console.error('Failed to fetch chart data:', err.message);
    } finally {
      setChartsLoading(false);
    }
  };

  // Set up date filter changes
  useEffect(() => {
    fetchDashboardData();
  }, [range, startDate, endDate]);

  // Set up chart updates
  useEffect(() => {
    fetchChartData();
  }, [chartResolution]);

  // Countdown timer for auto refresh
  useEffect(() => {
    // Clear any existing timer
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchDashboardData();
          fetchChartData();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownTimerRef.current);
  }, [range, startDate, endDate, chartResolution]);

  // Quick helper to render date filter title
  const getDateLabel = () => {
    if (range === 'custom') {
      return `${startDate || 'Start'} to ${endDate || 'End'}`;
    }
    const mappings = {
      today: 'Today',
      yesterday: 'Yesterday',
      '7days': 'Last 7 Days',
      '30days': 'Last 30 Days',
      '90days': 'Last 3 Months',
      '180days': 'Last 6 Months',
      '365days': 'Last Year'
    };
    return mappings[range] || 'Date Range';
  };

  // Handle manual data refresh
  const triggerManualRefresh = () => {
    fetchDashboardData();
    fetchChartData();
    addToast('Reloading live database statistics...', 'success');
  };

  // Export handlers
  const handleExportCSV = () => {
    if (!dashboardData) return;
    const header = ['Metric', 'Current Value', 'Previous Value', 'Change (%)', 'Status'];
    const rows = [
      ['Revenue (INR)', dashboardData.metrics.revenue.current, dashboardData.metrics.revenue.previous, dashboardData.metrics.revenue.change, dashboardData.metrics.revenue.up ? 'Up' : 'Down'],
      ['Orders', dashboardData.metrics.orders.current, dashboardData.metrics.orders.previous, dashboardData.metrics.orders.change, dashboardData.metrics.orders.up ? 'Up' : 'Down'],
      ['Customers', dashboardData.metrics.customers.current, dashboardData.metrics.customers.previous, dashboardData.metrics.customers.change, dashboardData.metrics.customers.up ? 'Up' : 'Down'],
      ['Product Views', dashboardData.metrics.productViews.current, dashboardData.metrics.productViews.previous, dashboardData.metrics.productViews.change, dashboardData.metrics.productViews.up ? 'Up' : 'Down'],
      ['Website Visitors', dashboardData.metrics.websiteVisitors.current, dashboardData.metrics.websiteVisitors.previous, dashboardData.metrics.websiteVisitors.change, dashboardData.metrics.websiteVisitors.up ? 'Up' : 'Down'],
      ['Average Order Value (INR)', dashboardData.metrics.averageOrderValue.current, dashboardData.metrics.averageOrderValue.previous, dashboardData.metrics.averageOrderValue.change, dashboardData.metrics.averageOrderValue.up ? 'Up' : 'Down'],
      ['Conversion Rate (%)', dashboardData.metrics.conversionRate.current, dashboardData.metrics.conversionRate.previous, dashboardData.metrics.conversionRate.change, dashboardData.metrics.conversionRate.up ? 'Up' : 'Down']
    ];

    const csvContent = 'data:text/csv;charset=utf-8,'
      + [header.join(','), ...rows.map(r => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `dashboard_metrics_report_${range}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('CSV spreadsheet downloaded successfully.', 'success');
  };

  const handleExportPDF = () => {
    if (!dashboardData) return;
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.text('Solyug Energy Admin Panel - Dashboard Analytics', 15, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Report Period: ${getDateLabel()}`, 15, 28);
    doc.text(`Export Date: ${new Date().toLocaleString()}`, 15, 34);

    let y = 50;
    doc.setFont('helvetica', 'bold');
    doc.text('Metric Summary Cards', 15, y);
    doc.line(15, y + 2, 195, y + 2);
    y += 12;

    doc.setFont('helvetica', 'normal');
    const writeLine = (label, current, prev, change) => {
      doc.text(`${label}:`, 15, y);
      doc.text(`${current} (Previous Period: ${prev}, Change: ${change}%)`, 70, y);
      y += 8;
    };

    writeLine('Total Revenue', `₹${dashboardData.metrics.revenue.current.toLocaleString('en-IN')}`, `₹${dashboardData.metrics.revenue.previous.toLocaleString('en-IN')}`, dashboardData.metrics.revenue.change);
    writeLine('Total Orders', dashboardData.metrics.orders.current, dashboardData.metrics.orders.previous, dashboardData.metrics.orders.change);
    writeLine('Total Customers', dashboardData.metrics.customers.current, dashboardData.metrics.customers.previous, dashboardData.metrics.customers.change);
    writeLine('Website Visitors', dashboardData.metrics.websiteVisitors.current, dashboardData.metrics.websiteVisitors.previous, dashboardData.metrics.websiteVisitors.change);
    writeLine('Average Order Value', `₹${dashboardData.metrics.averageOrderValue.current.toFixed(2)}`, `₹${dashboardData.metrics.averageOrderValue.previous.toFixed(2)}`, dashboardData.metrics.averageOrderValue.change);
    writeLine('Conversion Rate', `${dashboardData.metrics.conversionRate.current.toFixed(2)}%`, `${dashboardData.metrics.conversionRate.previous.toFixed(2)}%`, dashboardData.metrics.conversionRate.change);

    y += 12;
    doc.setFont('helvetica', 'bold');
    doc.text('Inventory Health Overview', 15, y);
    doc.line(15, y + 2, 195, y + 2);
    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Stock Available: ${dashboardData.metrics.inventory.total} units`, 15, y); y += 8;
    doc.text(`Low Stock Warnings: ${dashboardData.metrics.inventory.lowStock} products`, 15, y); y += 8;
    doc.text(`Out of Stock Warnings: ${dashboardData.metrics.inventory.outOfStock} products`, 15, y); y += 12;

    doc.save(`solyug_energy_dashboard_report_${range}.pdf`);
    addToast('PDF report generated and downloaded.', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  // Metric Categories list
  const metricsTabs = [
    { id: 'overview', name: 'General KPI Summary' },
    { id: 'orders', name: 'Fulfillment & Inquiries' },
    { id: 'inventory', name: 'Inventory & Catalog' }
  ];

  return (
    <div className="space-y-6">
      {/* Toast Alert Canvas */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-xl border shadow-lg flex items-start gap-3 pointer-events-auto transform transition-all duration-300 animate-slide-in ${toast.type === 'error'
                ? 'bg-rose-50 border-rose-100 text-rose-800'
                : toast.type === 'warning'
                  ? 'bg-amber-50 border-amber-100 text-amber-800'
                  : toast.type === 'success'
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-700'
              }`}
          >
            {toast.type === 'error' && <XCircle size={18} className="shrink-0 mt-0.5 text-rose-500" />}
            {toast.type === 'warning' && <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-500" />}
            {toast.type === 'success' && <CheckCircle size={18} className="shrink-0 mt-0.5 text-emerald-500" />}
            {toast.type === 'info' && <Bell size={18} className="shrink-0 mt-0.5 text-blue-500" />}
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Main Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Enterprise Dashboard</h1>
          <p className="text-sm text-gray-550 mt-0.5">Real-time solar asset analytics, catalog controls, and sales charts.</p>
        </div>

        {/* Real-time stats reload block */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-450 border-r border-slate-200 pr-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span>Refreshes in {countdown}s</span>
          </div>

          <button
            onClick={triggerManualRefresh}
            className="p-2 rounded-xl text-slate-500 bg-slate-50 border border-slate-200 hover:text-slate-950 hover:bg-slate-100 hover:border-slate-300 transition-all flex items-center gap-2 cursor-pointer text-xs font-semibold"
            title="Force recalculate charts and counters"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin text-blue-500' : ''} />
            <span>Reload DB</span>
          </button>

          {/* Date Selector Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowCustomDates(!showCustomDates)}
              className="p-2.5 rounded-xl bg-blue-600 text-white border border-blue-700 hover:bg-blue-700 transition-all flex items-center gap-2 cursor-pointer text-xs font-semibold shadow-sm shadow-blue-500/25"
            >
              <Calendar size={14} />
              <span>Range: {getDateLabel()}</span>
            </button>

            {showCustomDates && (
              <div className="absolute right-0 mt-2 z-30 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 w-72 space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-455 uppercase block mb-1.5">Preset Filters</label>
                  <select
                    value={range}
                    onChange={(e) => {
                      setRange(e.target.value);
                      if (e.target.value !== 'custom') setShowCustomDates(false);
                    }}
                    className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:bg-white outline-none cursor-pointer"
                  >
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="7days">Last 7 Days</option>
                    <option value="30days">Last 30 Days</option>
                    <option value="90days">Last 3 Months</option>
                    <option value="180days">Last 6 Months</option>
                    <option value="365days">Last Year</option>
                    <option value="custom">Custom Date Range</option>
                  </select>
                </div>

                {range === 'custom' && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-3 py-2 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-3 py-2 outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Export Options toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <FileText size={14} className="text-slate-450" />
          <span>Export Options:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportCSV}
            disabled={!dashboardData}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-xl text-xs font-bold text-slate-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet size={13} className="text-emerald-600" />
            <span>CSV Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            disabled={!dashboardData}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-xl text-xs font-bold text-slate-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <FileText size={13} className="text-rose-500" />
            <span>PDF Document</span>
          </button>
          <button
            onClick={handlePrint}
            disabled={!dashboardData}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-xl text-xs font-bold text-slate-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download size={13} className="text-blue-500" />
            <span>Print Layout</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton block */}
      {loading && !dashboardData ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm animate-pulse space-y-4">
                <div className="h-4 bg-slate-100 rounded w-1/3"></div>
                <div className="h-8 bg-slate-100 rounded w-2/3"></div>
                <div className="h-3 bg-slate-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        /* Error visual block */
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
          <AlertTriangle size={36} className="text-rose-500 animate-bounce" />
          <h3 className="text-base font-bold text-rose-800">Connection Failed</h3>
          <p className="text-xs text-rose-600 max-w-md">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 transition-all cursor-pointer shadow-sm shadow-rose-500/20"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        /* Dynamic Stats Cards sections grouping */
        <div className="space-y-6">
          <div className="flex border-b border-slate-200 overflow-x-auto scrollbar-none gap-2">
            {metricsTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-4 border-b-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
              >
                {tab.name}
              </button>
            ))}
          </div>

          {/* Cards rendering */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
              <StatCard
                title="Total Revenue"
                value={formatCurrency(dashboardData?.metrics?.revenue?.current || 0)}
                change={`${(dashboardData?.metrics?.revenue?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.revenue?.change || 0}%`}
                up={dashboardData?.metrics?.revenue?.up}
                subtitle="Exclusive of cancelled invoices"
                icon={IndianRupee}
              />
              <StatCard
                title="Average Order Value"
                value={formatCurrency(dashboardData?.metrics?.averageOrderValue?.current || 0)}
                change={`${(dashboardData?.metrics?.averageOrderValue?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.averageOrderValue?.change || 0}%`}
                up={dashboardData?.metrics?.averageOrderValue?.up}
                subtitle="Calculated this cycle"
                icon={FileText}
              />
              <StatCard
                title="Conversion Rate"
                value={`${(dashboardData?.metrics?.conversionRate?.current || 0).toFixed(2)}%`}
                change={`${(dashboardData?.metrics?.conversionRate?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.conversionRate?.change || 0}%`}
                up={dashboardData?.metrics?.conversionRate?.up}
                subtitle="Orders relative to visitors"
                icon={ShoppingCart}
              />
              <StatCard
                title="Total Orders"
                value={dashboardData?.metrics?.orders?.current?.toLocaleString()}
                change={`${(dashboardData?.metrics?.orders?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.orders?.change || 0}%`}
                up={dashboardData?.metrics?.orders?.up}
                subtitle="Aggregate placements"
                icon={ShoppingCart}
              />
              <StatCard
                title="Website Visitors"
                value={dashboardData?.metrics?.websiteVisitors?.current?.toLocaleString()}
                change={`${(dashboardData?.metrics?.websiteVisitors?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.websiteVisitors?.change || 0}%`}
                up={dashboardData?.metrics?.websiteVisitors?.up}
                subtitle="Unique IP connections"
                icon={Eye}
              />
              <StatCard
                title="Total Customers"
                value={dashboardData?.metrics?.customers?.current?.toLocaleString()}
                change={`${(dashboardData?.metrics?.customers?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.customers?.change || 0}%`}
                up={dashboardData?.metrics?.customers?.up}
                subtitle="Registered dealer profiles"
                icon={Users}
              />
              <StatCard
                title="Product Views"
                value={dashboardData?.metrics?.productViews?.current?.toLocaleString()}
                change={`${(dashboardData?.metrics?.productViews?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.productViews?.change || 0}%`}
                up={dashboardData?.metrics?.productViews?.up}
                subtitle="Total item click-throughs"
                icon={Eye}
              />
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
              <StatCard
                title="Pending Orders"
                value={dashboardData?.metrics?.pendingOrders?.total?.toLocaleString()}
                change="Processing needed"
                up={false}
                subtitle="Awaiting dispatch verification"
                icon={Clock}
              />
              <StatCard
                title="Completed Orders"
                value={dashboardData?.metrics?.completedOrders?.total?.toLocaleString()}
                change="Fulfillment done"
                up={true}
                subtitle="Delivered to customer"
                icon={CheckCircle}
              />
              <StatCard
                title="Cancelled Orders"
                value={dashboardData?.metrics?.cancelledOrders?.total?.toLocaleString()}
                change="Inoperative"
                up={false}
                subtitle="Refunded/Void transactionsed"
                icon={XCircle}
              />
              <StatCard
                title="Total Bulk Inquiries"
                value={dashboardData?.metrics?.bulkOrders?.current?.toLocaleString()}
                change={`${(dashboardData?.metrics?.bulkOrders?.change || 0) >= 0 ? '+' : ''}${dashboardData?.metrics?.bulkOrders?.change || 0}%`}
                up={dashboardData?.metrics?.bulkOrders?.up}
                subtitle="Wholesale quotes total"
                icon={MessageSquare}
              />
              <StatCard
                title="Pending Bulk Quotes"
                value={dashboardData?.metrics?.pendingBulkInquiries?.total?.toLocaleString()}
                change="Requires attention"
                up={false}
                subtitle="Negotiation pending"
                icon={Clock}
              />
              <StatCard
                title="Approved Bulk Orders"
                value={dashboardData?.metrics?.approvedBulkOrders?.total?.toLocaleString()}
                change="Finalized"
                up={true}
                subtitle="Agreement processed"
                icon={CheckCircle}
              />
              <StatCard
                title="Rejected Bulk Quotes"
                value={dashboardData?.metrics?.rejectedBulkOrders?.total?.toLocaleString()}
                change="Declined"
                up={false}
                subtitle="No conversion"
                icon={XCircle}
              />
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
              <StatCard
                title="Total Products"
                value={dashboardData?.metrics?.products?.total?.toLocaleString()}
                change="Active items"
                up={true}
                subtitle="In catalog database"
                icon={Boxes}
              />
              <StatCard
                title="Total Categories"
                value={dashboardData?.metrics?.categories?.total?.toLocaleString()}
                change="Dynamic groups"
                up={true}
                subtitle="Root level mappings"
                icon={Boxes}
              />
              <StatCard
                title="Total Subcategories"
                value={dashboardData?.metrics?.subcategories?.total?.toLocaleString()}
                change="Classifications"
                up={true}
                subtitle="Sub-level categories"
                icon={Boxes}
              />
              <StatCard
                title="Total Stock Units"
                value={dashboardData?.metrics?.inventory?.total?.toLocaleString()}
                change="In warehouses"
                up={true}
                subtitle="Sum of catalog inventory"
                icon={Boxes}
              />
              <StatCard
                title="Low Stock Alerts"
                value={dashboardData?.metrics?.inventory?.lowStock?.toLocaleString()}
                change="Warning critical"
                up={false}
                subtitle="Items below safety limits (<10)"
                icon={AlertTriangle}
              />
              <StatCard
                title="Out of Stock Alerts"
                value={dashboardData?.metrics?.inventory?.outOfStock?.toLocaleString()}
                change="Requires replenishment"
                up={false}
                subtitle="Products with zero quantity"
                icon={XCircle}
              />
              <StatCard
                title="Wishlist Count"
                value={dashboardData?.metrics?.wishlistCount?.total?.toLocaleString()}
                change="Dealer favorites"
                up={true}
                subtitle="Total items saved"
                icon={MessageSquare}
              />
              <StatCard
                title="Active Shopping Carts"
                value={dashboardData?.metrics?.cartCount?.total?.toLocaleString()}
                change="In cart checkouts"
                up={true}
                subtitle="Unchecked dealer carts"
                icon={ShoppingCart}
              />
            </div>
          )}

          {/* Quick Actions Panel */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Activity size={14} className="text-blue-500" />
              <span>Admin Quick Actions</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              <button onClick={() => window.location.hash = 'products'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <PlusCircle size={16} />
                <span className="text-[10px] font-bold">New Product</span>
              </button>
              <button onClick={() => window.location.hash = 'categories'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <PlusCircle size={16} />
                <span className="text-[10px] font-bold">New Category</span>
              </button>
              <button onClick={() => window.location.hash = 'banners'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <PlusCircle size={16} />
                <span className="text-[10px] font-bold">New Banner</span>
              </button>
              <button onClick={() => window.location.hash = 'orders'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <ShoppingCart size={16} />
                <span className="text-[10px] font-bold">View Orders</span>
              </button>
              <button onClick={() => window.location.hash = 'users'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <Users size={16} />
                <span className="text-[10px] font-bold">Manage Users</span>
              </button>
              <button onClick={() => window.location.hash = 'inventory'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <Boxes size={16} />
                <span className="text-[10px] font-bold">Warehouse Stocks</span>
              </button>
              <button onClick={() => window.location.hash = 'bulk-orders'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <MessageSquare size={16} />
                <span className="text-[10px] font-bold">Bulk Inquiries</span>
              </button>
              <button onClick={() => window.location.hash = 'analytics'} className="p-3 bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 rounded-xl flex flex-col items-center justify-center text-center gap-2 text-slate-700 hover:text-blue-600 transition-all cursor-pointer">
                <Activity size={16} />
                <span className="text-[10px] font-bold">System Reports</span>
              </button>
            </div>
          </div>

          {/* Interactive Chart and Top Sellers Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            <div className="lg:col-span-2">
              <AnalyticsChart
                data={chartData}
                resolution={chartResolution}
                setResolution={setChartResolution}
                loading={chartsLoading}
              />
            </div>
            <div className="flex">
              <div className="w-full">
                <BestSellingProducts products={dashboardData?.bestSellingProducts} />
              </div>
            </div>
          </div>

          {/* Tables Section: Recent Invoices & Low Stock Items */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders List */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Recent Orders</h3>
                  <p className="text-xs text-gray-500">Latest incoming invoices on the platform.</p>
                </div>
                <button
                  onClick={() => window.location.hash = 'orders'}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                >
                  View All Orders
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-450 border-b border-slate-100">
                    <tr>
                      <th className="p-3">Order Number</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3 text-right">Items</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Grand Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {dashboardData?.latestOrders?.length > 0 ? (
                      dashboardData.latestOrders.map((ord, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3 font-semibold text-slate-900">{ord.orderNumber}</td>
                          <td className="p-3">
                            <span className="font-semibold block text-slate-800">{ord.customer}</span>
                            <span className="text-[10px] text-slate-400">{ord.email}</span>
                          </td>
                          <td className="p-3 text-right">{ord.quantity}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ord.status === 'Delivered'
                                ? 'bg-emerald-50 text-emerald-700'
                                : ord.status === 'Cancelled'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}>
                              {ord.status}
                            </span>
                          </td>
                          <td className="p-3 text-right font-bold text-slate-900">{formatCurrency(ord.amount)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-slate-400">No recent orders registered in this range.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low Stock Warning Alarm Table */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Critical Stock Alerts</h3>
                  <p className="text-xs text-gray-500">Products with stock under critical safety thresholds.</p>
                </div>
                <button
                  onClick={() => window.location.hash = 'inventory'}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                >
                  Manage Stocks
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-450 border-b border-slate-100">
                    <tr>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Product Name</th>
                      <th className="p-3 text-right">Available Stock</th>
                      <th className="p-3 text-right">Unit Price</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {dashboardData?.lowStockProducts?.length > 0 ? (
                      dashboardData.lowStockProducts.map((p, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3 font-semibold text-slate-900">{p.SKU}</td>
                          <td className="p-3 font-semibold text-slate-800 line-clamp-1">{p.name}</td>
                          <td className="p-3 text-right">
                            <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold">
                              {p.stock} left
                            </span>
                          </td>
                          <td className="p-3 text-right font-bold text-slate-900">{formatCurrency(p.price)}</td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => {
                                window.location.hash = 'inventory';
                              }}
                              className="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg font-semibold hover:bg-blue-100 hover:text-blue-700 transition-all cursor-pointer"
                            >
                              Restock
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-slate-400">All product stock counts are safe.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}