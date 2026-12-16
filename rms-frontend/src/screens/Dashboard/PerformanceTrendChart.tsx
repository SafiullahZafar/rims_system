import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useOrderStore } from '../../store/useOrderStore';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(10,10,10,0.90)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)' }} className="rounded-xl p-3 shadow-xl text-xs">
      <p className="font-bold text-white">{label}</p>
      <p className="text-[#FF7A10] font-extrabold mt-1">Revenue: ${payload[0].value?.toLocaleString()}</p>
    </div>
  );
};

export const PerformanceTrendChart: React.FC = () => {
  const orders = useOrderStore((state) => state.orders);
  const dailyTotals = new Map<string, { revenue: number; orders: number }>();
  orders.forEach((o) => {
    if (!o.createdAt) return;
    const d = new Date(o.createdAt);
    if (Number.isNaN(d.getTime())) return;
    const key = d.toISOString().slice(0, 10);
    const cur = dailyTotals.get(key) ?? { revenue: 0, orders: 0 };
    cur.revenue += o.amount; cur.orders += 1;
    dailyTotals.set(key, cur);
  });
  const trendData = [...dailyTotals.entries()]
    .sort(([a], [b]) => a.localeCompare(b)).slice(-10)
    .map(([date, t]) => ({
      label: new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), ...t,
    }));

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-5 shadow-[0_8px_32px_rgba(0,0,0,0.35)] flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white">Sales Trend</h3>
          <p className="text-xs text-white/50">Revenue by order date in this workspace</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#FF7A10]" />
            <span className="font-medium text-white/70">Sale growth</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full border border-[#FF7A10]" style={{ background: 'rgba(255,122,16,0.15)' }} />
            <span className="font-medium text-white/50">Revenue</span>
          </div>
        </div>
      </div>
      {trendData.length === 0 && <p className="text-xs text-white/50">No dated sales data yet for this workspace.</p>}
      <div className="flex-1 w-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="performanceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF7A10" stopOpacity={0.40} />
                <stop offset="95%" stopColor="#FF7A10" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="label" stroke="rgba(255,255,255,0.3)" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'rgba(255,255,255,0.5)' }} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: 'rgba(255,255,255,0.5)' }} domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="revenue" stroke="#FF7A10" strokeWidth={3} fillOpacity={1} fill="url(#performanceGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PerformanceTrendChart;
