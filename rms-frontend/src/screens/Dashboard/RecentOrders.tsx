import React from 'react';
import { useOrderStore } from '../../store/useOrderStore';
import { useTableStore } from '../../store/useTableStore';
import { Users, Clock, Grid, CheckCircle2, AlertCircle } from 'lucide-react';

const statusStyle: Record<string, { bg: string; text: string; label: string }> = {
  'waiting':     { bg: 'rgba(21,101,192,0.25)',  text: '#90CAF9', label: 'Waiting' },
  'in-progress': { bg: 'rgba(255,122,16,0.25)',  text: '#FFB74D', label: 'In Progress' },
  'ready':       { bg: 'rgba(46,125,50,0.25)',   text: '#81C784', label: 'Ready' },
  'completed':   { bg: 'rgba(255,255,255,0.12)', text: 'rgba(255,255,255,0.60)', label: 'Completed' },
};

export const RecentOrders: React.FC = () => {
  const storeOrders = useOrderStore((s) => s.orders);
  const tables = useTableStore((s) => s.tables);

  const displayOrders = storeOrders.map((o) => ({
    id: `#ORD-${o.id}`, tableId: o.tableId, items: o.items,
    status: o.status, amount: o.amount, time: o.time,
  }));
  const zones = [...new Set(tables.map((t) => t.section))].sort();

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-5 flex flex-col gap-5 shadow-[0_8px_32px_rgba(0,0,0,0.35)] h-full">
      {/* Recent Sales Table */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Recent Sales & Live Transactions</h3>
            <p className="text-xs text-white/50 font-semibold">Real-time transaction feed</p>
          </div>
          <span className="text-xs font-extrabold text-[#FF7A10] px-3 py-1 rounded-full" style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.35)' }}>
            {displayOrders.length} orders
          </span>
        </div>

        <div className="overflow-y-auto max-h-[415px] rounded-xl" style={{ border: '1px solid rgba(255,255,255,0.10)' }}>
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10" style={{ background: 'rgba(0,0,0,0.50)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.10)' }}>
              <tr>
                {['Order ID', 'Table', 'Items', 'Time', 'Status', 'Amount'].map((h, i) => (
                  <th key={h} className={`py-2.5 px-3.5 text-[10px] uppercase tracking-wider font-extrabold text-white/50 ${i === 5 ? 'text-right' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayOrders.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-sm text-white/40">No orders yet in this workspace.</td></tr>
              )}
              {displayOrders.map((order, idx) => {
                const s = statusStyle[order.status] ?? statusStyle['completed'];
                return (
                  <tr key={idx} className="transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                    <td className="py-3 px-3.5 font-bold text-white font-mono">{order.id}</td>
                    <td className="py-3 px-3.5 text-white/60 font-semibold">{order.tableId ? `Table ${tables.find((t) => t.id === order.tableId)?.number ?? order.tableId}` : '—'}</td>
                    <td className="py-3 px-3.5 text-white/60">{order.items} items</td>
                    <td className="py-3 px-3.5 text-white/60 font-medium">{order.time}</td>
                    <td className="py-3 px-3.5">
                      <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block" style={{ background: s.bg, color: s.text }}>{s.label}</span>
                    </td>
                    <td className="py-3 px-3.5 text-right font-extrabold text-[#FF7A10] text-sm">${order.amount.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Floor Status */}
      <div className="pt-3 flex flex-col gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.10)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Grid className="w-4 h-4 text-[#FF7A10]" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Live Floor & Table Status</h4>
          </div>
          <span className="text-[11px] font-semibold text-white/40">
            {tables.length ? `Zones ${zones.join(', ')} (${tables.length} tables)` : 'No tables configured'}
          </span>
        </div>

        <div className="overflow-y-auto max-h-[220px] pr-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {tables.length === 0 && <p className="col-span-full py-6 text-center text-sm text-white/40">No tables set up yet.</p>}
            {tables.map((tbl) => {
              const isOccupied = tbl.status === 'occupied';
              const isReserved = tbl.status === 'reserved';
              return (
                <div key={tbl.id} className="p-3 rounded-xl flex flex-col justify-between transition-all"
                  style={{
                    background: isOccupied ? 'rgba(255,122,16,0.12)' : isReserved ? 'rgba(255,255,255,0.06)' : 'rgba(46,125,50,0.10)',
                    border: `1px solid ${isOccupied ? 'rgba(255,122,16,0.30)' : isReserved ? 'rgba(255,255,255,0.12)' : 'rgba(46,125,50,0.25)'}`,
                  }}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-extrabold text-white/40 uppercase">Zone {tbl.section}</span>
                    <span className={`w-2 h-2 rounded-full ${isOccupied ? 'bg-[#FF7A10] animate-pulse' : isReserved ? 'bg-white/40' : 'bg-emerald-400'}`} />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-black text-white">Table {tbl.number ?? tbl.id}</span>
                    <span className="text-[10px] font-bold text-white/40 flex items-center gap-1"><Users className="w-3 h-3" /> {tbl.seats}</span>
                  </div>
                  <div className="mt-2 pt-1.5 flex items-center justify-between text-[11px]" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    {isOccupied ? (
                      <>
                        <span className="text-[#FF7A10] font-bold font-mono">{tbl.amount !== undefined ? `$${tbl.amount.toFixed(2)}` : 'Active'}</span>
                        <span className="text-[10px] text-white/40 font-medium flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {tbl.duration !== undefined ? `${tbl.duration}m` : '—'}</span>
                      </>
                    ) : isReserved ? (
                      <span className="text-[10px] font-bold text-white/50 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Reserved</span>
                    ) : (
                      <span className="text-[10px] font-extrabold text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Ready</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentOrders;
