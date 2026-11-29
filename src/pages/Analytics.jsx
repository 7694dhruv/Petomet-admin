import { useState, useEffect } from 'react';
import AnalyticsChart from '../components/AnalyticsChart';
import { RefreshCw } from 'lucide-react';

export default function Analytics() {
  const [chartResolution, setChartResolution] = useState('monthly');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchChartData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/admin/dashboard/charts?resolution=${chartResolution}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setChartData(data.salesPerformance);
      }
    } catch (err) {
      console.error('Failed to retrieve analytics reports:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartData();
  }, [chartResolution]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Deep Analytics Reports</h1>
          <p className="text-sm text-gray-550">Analyze optimization levels and historical energy conversions metrics.</p>
        </div>
        <button
          onClick={fetchChartData}
          className="p-2 rounded-xl text-slate-500 bg-slate-50 border border-slate-200 hover:text-slate-950 hover:bg-slate-100 transition-all flex items-center gap-2 cursor-pointer text-xs font-semibold"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      <AnalyticsChart
        data={chartData}
        resolution={chartResolution}
        setResolution={setChartResolution}
        loading={loading}
      />

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-slate-50 rounded-xl border border-gray-100 hover:bg-slate-100/50 hover:border-slate-200 transition-all duration-300">
          <h4 className="font-semibold text-xs text-slate-500 mb-2 uppercase tracking-wider">Estimated System Yield Rate</h4>
          <p className="text-3xl font-bold text-emerald-600">94.2%</p>
          <p className="text-xs text-gray-400 mt-1">Average energy optimization levels tracked from active solar arrays.</p>
        </div>
        <div className="p-4 bg-slate-50 rounded-xl border border-gray-100 hover:bg-slate-100/50 hover:border-slate-200 transition-all duration-300">
          <h4 className="font-semibold text-xs text-slate-500 mb-2 uppercase tracking-wider">System Peak Load</h4>
          <p className="text-3xl font-bold text-blue-600">4.8 kW/h</p>
          <p className="text-xs text-gray-400 mt-1">Average maximum load calculation across all grids today.</p>
        </div>
      </div>
    </div>
  );
}