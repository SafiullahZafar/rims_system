import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Grid, ChefHat, CalendarDays, MapPin } from 'lucide-react';
import { useOrderStore } from '../../store/useOrderStore';
import { useTableStore } from '../../store/useTableStore';

export const RightInsightPanel: React.FC = () => {
  const navigate = useNavigate();
  const orders = useOrderStore((state) => state.orders);
  const tables = useTableStore((state) => state.tables);

  const quickActions = [
    { label: 'New Order',   icon: PlusCircle,  path: '/order',        accent: '#FF7A10', primary: true },
    { label: 'Tables Map',  icon: Grid,        path: '/tables',       accent: '#90CAF9' },
    { label: 'Kitchen',     icon: ChefHat,     path: '/kitchen',      accent: '#81C784' },
    { label: 'Reserve',     icon: CalendarDays,path: '/reservations', accent: '#FFB74D' },
    { label: 'Geofence',    icon: MapPin,       path: '/geofencing',   accent: '#FF7A10' },
  ];

  const glassCard = {
    background: 'rgba(255,255,255,0.10)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 20,
    boxShadow: '0 8px 32px rgba(0,0,0,0.30)',
  } as React.CSSProperties;

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Top Performers */}
      <div style={glassCard} className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white">Top Performers</h3>
          <span className="text-[11px] font-bold text-white/60 px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)' }}>Workspace data</span>
        </div>
        <div className="py-7 text-center text-sm font-medium text-white/40">
          Performance metrics will appear when this workspace has employee activity.
        </div>
      </div>

      {/* Real Time Sales Feed */}
      <div style={glassCard} className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white">Real Time Sales</h3>
          <button onClick={() => navigate('/history')} className="text-xs font-semibold text-[#FF7A10] hover:underline cursor-pointer">View all</button>
        </div>
        <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[260px] no-scrollbar">
          {orders.length === 0 && <p className="py-8 text-center text-sm text-white/40">No sales yet in this workspace.</p>}
          {orders.slice(0, 8).map((order) => (
            <div key={order.id} className="flex items-center justify-between p-2.5 rounded-xl transition-colors cursor-default"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.10)' }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.14)')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.08)')}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-[#FF7A10] font-bold text-xs" style={{ background: 'rgba(255,122,16,0.18)' }}>
                  {order.tableId ? `T${tables.find((t) => t.id === order.tableId)?.number ?? order.tableId}` : 'OR'}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{order.tableId ? `Table ${tables.find((t) => t.id === order.tableId)?.number ?? order.tableId}` : 'Restaurant order'}</p>
                  <p className="text-[10px] text-white/40 font-medium">Order #{order.id}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-extrabold text-[#FF7A10]">${order.amount.toFixed(2)}</p>
                <p className="text-[10px] text-white/40 font-medium">{order.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={glassCard} className="p-4">
        <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2.5">Quick Actions</h4>
        <div className="grid grid-cols-2 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button key={action.path} onClick={() => navigate(action.path)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
                  action.primary ? 'col-span-2 justify-center text-white' : 'text-white/80 hover:text-white'
                }`}
                style={action.primary
                  ? { background: 'linear-gradient(135deg, #FF7A10, #E86000)', boxShadow: '0 4px 16px rgba(255,122,16,0.35)' }
                  : { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }
                }
                onMouseEnter={(e) => !action.primary && ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.14)')}
                onMouseLeave={(e) => !action.primary && ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)')}>
                <Icon className="w-4 h-4 flex-shrink-0" style={{ color: action.primary ? '#fff' : action.accent }} />
                <span className="truncate">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RightInsightPanel;
