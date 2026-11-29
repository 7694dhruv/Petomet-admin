import { TrendingUp, Package } from 'lucide-react';

export default function BestSellingProducts({ products = [] }) {
  // Fallback defaults if no live products are provided
  const items = products.length > 0 ? products : [
    // { name: 'Lithium Storage Block 10kW', unitsSold: 31, revenue: 46469, growth: '+14.2%', stock: 85 },
    // { name: 'Grid Tie Smart Inverter', unitsSold: 82, revenue: 45018, growth: '+12.8%', stock: 78 },
    // { name: 'Solar Cell Module Alpha', unitsSold: 124, revenue: 37076, growth: '+8.4%', stock: 65 },
    // { name: 'Smart Energy Optimizer', unitsSold: 19, revenue: 9405, growth: '+5.1%', stock: 40 },
  ];

  // Find max units sold to scale progress bar properly
  const maxUnits = Math.max(...items.map(item => item.unitsSold), 1);

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Best Selling Products</h3>
            <p className="text-xs text-gray-550">Top 10 performing hardware assets in this cycle.</p>
          </div>
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <TrendingUp size={18} />
          </div>
        </div>

        <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
          {items.map((item, idx) => {
            const progress = Math.round((item.unitsSold / maxUnits) * 100);
            return (
              <div
                key={idx}
                onClick={() => {
                  if (item.id) {
                    window.location.hash = `products`;
                  }
                }}
                className="group flex flex-col gap-2 p-3 rounded-xl border border-slate-50 hover:border-slate-100 hover:bg-slate-50/50 hover:shadow-sm cursor-pointer transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex gap-3">
                    <div className="p-2 h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Package size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {item.unitsSold} units sold • Stock: <span className={item.stock <= 10 ? 'text-red-500 font-bold' : 'text-slate-500'}>{item.stock}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-slate-900 block">₹{item.revenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full mt-0.5 inline-block ${item.growth >= 0
                        ? 'text-emerald-600 bg-emerald-50'
                        : 'text-rose-600 bg-rose-50'
                      }`}>
                      {item.growth > 0 ? `+${item.growth}%` : `${item.growth}%`}
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
