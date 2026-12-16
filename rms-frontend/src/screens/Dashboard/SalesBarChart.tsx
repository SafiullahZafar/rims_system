import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useOrderStore } from '../../store/useOrderStore';

interface BarData { label: string; revenue: number; orders: number; }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const data: BarData = payload[0].payload;
  return (
    <div style={{ background: 'rgba(10,10,10,0.90)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)' }} className="rounded-xl p-3 shadow-xl text-xs">
      <p className="font-bold text-white mb-1">{label}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="text-white/60">Revenue:</span>
        <span className="font-extrabold text-[#FF7A10]">${data.revenue.toLocaleString()}</span>
      </div>
      <div className="flex items-center justify-between gap-4 mt-0.5">
        <span className="text-white/60">Orders:</span>
        <span className="font-bold text-white">{data.orders}</span>
      </div>
    </div>
  );
};

export const SalesBarChart: React.FC = () => {
  const [period, setPeriod] = useState<'today' | '7days' | '30days'>('7days');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const orders = useOrderStore((state) => state.orders);
  const now = new Date();
  const start = new Date(now);
  if (period === 'today') start.setHours(0, 0, 0, 0);
  else if (period === '7days') start.setDate(now.getDate() - 6);
  else start.setDate(now.getDate() - 29);
  const periodOrders = orders.filter((o) => {
    const t = Date.parse(o.createdAt ?? '');
    return !Number.isNaN(t) && t >= start.getTime() && t <= now.getTime();
  });
  const buckets = period === 'today' ? 8 : period === '7days' ? 7 : 4;
  const chartData: BarData[] = Array.from({ length: buckets }, (_, i) => ({
    label: period === 'today'
      ? `${String(i * 3).padStart(2, '0')}:00`
      : period === '7days'
        ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + i).toLocaleDateString(undefined, { weekday: 'short' })
        : `Week ${i + 1}`,
    revenue: 0, orders: 0,
  }));
  periodOrders.forEach((o) => {
    const d = new Date(Date.parse(o.createdAt ?? ''));
    const idx = period === 'today'
      ? Math.min(Math.floor(d.getHours() / 3), 7)
      : period === '7days'
        ? Math.min(Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime()) / 86400000), 6)
        : Math.min(Math.floor((Date.parse(o.createdAt ?? '') - start.getTime()) / (7 * 86400000)), 3);
    if (idx >= 0) { chartData[idx].revenue += o.amount; chartData[idx].orders += 1; }
  });

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-5 shadow-[0_8px_32px_rgba(0,0,0,0.35)] flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white">Sales Report</h3>
          <p className="text-xs text-white/50">Revenue and order frequency comparison</p>
        </div>
        <div className="flex items-center p-1 rounded-xl gap-1" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
          {(['today', '7days', '30days'] as const).map((p) => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                period === p ? 'bg-white/20 text-[#FF7A10]' : 'text-white/50 hover:text-white'
              }`}>
              {p === 'today' ? 'Today' : p === '7days' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>
      {orders.length === 0 && <p className="text-xs text-white/50">No sales data yet for this workspace.</p>}
      <div className="flex-1 w-full min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            onMouseMove={(s) => setActiveIndex(s.isTooltipActive ? (s.activeTooltipIndex ?? null) : null)}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="label" stroke="rgba(255,255,255,0.3)" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'rgba(255,255,255,0.5)', fontWeight: 500 }} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: 'rgba(255,255,255,0.5)' }} tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,122,16,0.08)' }} />
            <Bar dataKey="revenue" radius={[6, 6, 0, 0]} barSize={26}>
              {chartData.map((_, i) => (
                <Cell key={`cell-${i}`} fill={activeIndex === i ? '#E86000' : '#FF7A10'} className="transition-all duration-150 cursor-pointer" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesBarChart;
