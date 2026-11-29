import { useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { TrendingUp, RefreshCw } from 'lucide-react';

export default function AnalyticsChart({ data, resolution, setResolution, loading }) {
  const [primaryMetric, setPrimaryMetric] = useState('revenue');
  const [compareMetric, setCompareMetric] = useState('orders');

  const metricColors = {
    revenue: { stroke: '#2563eb', fill: '#2563eb', label: 'Revenue (INR)' },
    orders: { stroke: '#10b981', fill: '#10b981', label: 'Orders' },
    profit: { stroke: '#8b5cf6', fill: '#8b5cf6', label: 'Profit (INR)' },
    customers: { stroke: '#f59e0b', fill: '#f59e0b', label: 'Customers' }
  };

  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              Sales & Performance Chart
              {loading && <RefreshCw size={14} className="animate-spin text-blue-500" />}
            </h3>
            <p className="text-xs text-gray-500">Analyze real-time revenue, orders, profits, and customer growth trends.</p>
          </div>

          {/* Time Resolution Filters */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {['daily', 'weekly', 'monthly', 'yearly'].map((res) => (
              <button
                key={res}
                onClick={() => setResolution(res)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  resolution === res
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {capitalize(res)}
              </button>
            ))}
          </div>
        </div>

        {/* Metric Selector Controls */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block mb-1.5">Primary Metric</label>
            <select
              value={primaryMetric}
              onChange={(e) => setPrimaryMetric(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-blue-500 focus:bg-white transition-all cursor-pointer"
            >
              <option value="revenue">Revenue</option>
              <option value="orders">Orders</option>
              <option value="profit">Profit</option>
              <option value="customers">Customers</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block mb-1.5">Comparison Metric</label>
            <select
              value={compareMetric}
              onChange={(e) => setCompareMetric(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-blue-500 focus:bg-white transition-all cursor-pointer"
            >
              <option value="none">None (Single Metric)</option>
              <option value="revenue">Revenue</option>
              <option value="orders">Orders</option>
              <option value="profit">Profit</option>
              <option value="customers">Customers</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-80 w-full relative">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="primaryGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={metricColors[primaryMetric].fill} stopOpacity={0.2}/>
                  <stop offset="95%" stopColor={metricColors[primaryMetric].fill} stopOpacity={0}/>
                </linearGradient>
                {compareMetric !== 'none' && compareMetric !== primaryMetric && (
                  <linearGradient id="compareGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metricColors[compareMetric].fill} stopOpacity={0.1}/>
                    <stop offset="95%" stopColor={metricColors[compareMetric].fill} stopOpacity={0}/>
                  </linearGradient>
                )}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }} 
                labelStyle={{ fontWeight: 'bold', color: '#0f172a' }}
              />
              <Area 
                type="monotone" 
                dataKey={primaryMetric} 
                stroke={metricColors[primaryMetric].stroke} 
                strokeWidth={2.5} 
                fillOpacity={1} 
                fill="url(#primaryGrad)" 
                name={metricColors[primaryMetric].label}
              />
              {compareMetric !== 'none' && compareMetric !== primaryMetric && (
                <Area 
                  type="monotone" 
                  dataKey={compareMetric} 
                  stroke={metricColors[compareMetric].stroke} 
                  strokeWidth={2} 
                  fillOpacity={1}
                  fill="url(#compareGrad)" 
                  name={metricColors[compareMetric].label}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <TrendingUp size={24} className="mb-2 text-slate-350" />
            <span className="text-xs font-medium">No performance data matches this range.</span>
          </div>
        )}
      </div>
    </div>
  );
}