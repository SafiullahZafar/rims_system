import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart2, ShoppingBag, Users,
  RefreshCw, ChevronDown,
  Calendar, TrendingUp, Receipt,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { useAppStore } from '../../store/useAppStore';
import { api } from '../../services/api';
import { RecentOrder, Customer } from '../../types';
import { useTableStore } from '../../store/useTableStore';

// ─── Design tokens ────────────────────────────────────────────────────────────

const glass: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 20,
};

const darkPanel: React.CSSProperties = {
  background: 'rgba(0,0,0,0.35)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 14,
};

const inputSt: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 10,
  color: '#fff',
  padding: '9px 14px',
  fontSize: 12,
  fontWeight: 500,
  outline: 'none',
};

const selectSt: React.CSSProperties = {
  ...inputSt,
  appearance: 'none',
  paddingRight: 32,
  cursor: 'pointer',
};

const ghostBtn: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  color: 'rgba(255,255,255,0.65)',
  borderRadius: 10,
  padding: '8px 12px',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
};

const activeTabSt: React.CSSProperties = {
  background: 'linear-gradient(135deg,#FF7A10,#E86000)',
  color: '#fff',
  borderRadius: 12,
  padding: '9px 18px',
  fontWeight: 700,
  fontSize: 12,
  border: 'none',
  cursor: 'pointer',
};

const inactiveTabSt: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.12)',
  color: 'rgba(255,255,255,0.55)',
  borderRadius: 12,
  padding: '9px 18px',
  fontWeight: 700,
  fontSize: 12,
  cursor: 'pointer',
};

// ─── Shared utils ─────────────────────────────────────────────────────────────

const formatPKR = (val: number) =>
  'PKR ' + val.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const toDateStr = (d: Date) => d.toISOString().slice(0, 10);

const defaultFrom = () => {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return toDateStr(d);
};

const defaultTo = () => toDateStr(new Date());

type TabId = 'orders' | 'customers';

// ─── Status badge ─────────────────────────────────────────────────────────────

const statusBadge = (status: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    borderRadius: 999,
    padding: '2px 10px',
    fontSize: 10,
    fontWeight: 700,
    display: 'inline-block',
  };
  switch (status) {
    case 'completed':
    case 'ready':
      return { ...base, background: 'rgba(46,125,50,0.22)', color: '#81C784', border: '1px solid rgba(46,125,50,0.35)' };
    case 'in-progress':
      return { ...base, background: 'rgba(255,122,16,0.22)', color: '#FFB74D', border: '1px solid rgba(255,122,16,0.35)' };
    case 'waiting':
      return { ...base, background: 'rgba(21,101,192,0.22)', color: '#90CAF9', border: '1px solid rgba(21,101,192,0.35)' };
    default:
      return { ...base, background: 'rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.14)' };
  }
};

// ─── FocusInput helper ────────────────────────────────────────────────────────

interface FocusInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  style?: React.CSSProperties;
}

const FocusInput: React.FC<FocusInputProps> = ({ style, onFocus, onBlur, ...rest }) => {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...rest}
      style={{
        ...inputSt,
        ...style,
        ...(focused ? { borderColor: 'rgba(255,122,16,0.75)', background: 'rgba(255,255,255,0.12)' } : {}),
      }}
      onFocus={(e) => { setFocused(true); onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); onBlur?.(e); }}
    />
  );
};

interface FocusSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  style?: React.CSSProperties;
}

const FocusSelect: React.FC<FocusSelectProps> = ({ style, onFocus, onBlur, children, ...rest }) => {
  const [focused, setFocused] = useState(false);
  return (
    <select
      {...rest}
      style={{
        ...selectSt,
        ...style,
        ...(focused ? { borderColor: 'rgba(255,122,16,0.75)', background: 'rgba(255,255,255,0.12)' } : {}),
      }}
      onFocus={(e) => { setFocused(true); onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); onBlur?.(e); }}
    >
      {children}
    </select>
  );
};

// ─── Order History Tab ────────────────────────────────────────────────────────

const OrderHistoryTab: React.FC = () => {
  const addNotification = useAppStore((s) => s.addNotification);
  const tables = useTableStore((s) => s.tables);
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const [status, setStatus] = useState('');
  const [hoveredRow, setHoveredRow] = useState<string | number | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getOrderHistory({
        from: from || undefined,
        to: to || undefined,
        status: status || undefined,
      });
      setOrders(data);
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Failed to load orders.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [from, to, status, addNotification]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const totalRevenue = orders.reduce((sum, o) => sum + o.amount, 0);

  return (
    <div>
      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24, alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Section label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ShoppingBag style={{ width: 15, height: 15, color: '#FF7A10' }} />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: 0 }}>Order History</p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)', margin: 0 }}>
              {orders.length} order{orders.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {/* From date */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Calendar style={{ position: 'absolute', left: 10, width: 13, height: 13, color: 'rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
            <FocusInput
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              style={{ paddingLeft: 32, colorScheme: 'dark' } as React.CSSProperties}
            />
          </div>

          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>to</span>

          {/* To date */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Calendar style={{ position: 'absolute', left: 10, width: 13, height: 13, color: 'rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
            <FocusInput
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              style={{ paddingLeft: 32, colorScheme: 'dark' } as React.CSSProperties}
            />
          </div>

          {/* Status filter */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <FocusSelect
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ minWidth: 135 }}
            >
              <option value="">All Statuses</option>
              <option value="waiting">Waiting</option>
              <option value="in-progress">In Progress</option>
              <option value="ready">Ready</option>
              <option value="completed">Completed</option>
            </FocusSelect>
            <ChevronDown style={{ position: 'absolute', right: 10, width: 13, height: 13, color: 'rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
          </div>

          {/* Refresh */}
          <button
            onClick={fetchOrders}
            disabled={isLoading}
            style={{ ...ghostBtn, display: 'flex', alignItems: 'center', gap: 5, opacity: isLoading ? 0.5 : 1 }}
          >
            <RefreshCw style={{ width: 13, height: 13, animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div style={{ ...glass, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <RefreshCw style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.25)', animation: 'spin 1s linear infinite' }} />
          <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.45)', margin: 0 }}>Loading orders…</p>
        </div>
      ) : orders.length === 0 ? (
        <div style={{ ...glass, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
            <ShoppingBag style={{ width: 26, height: 26, color: 'rgba(255,255,255,0.20)' }} />
          </div>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.45)', margin: 0 }}>No orders found</p>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)', margin: 0 }}>Adjust your date range or status filter.</p>
        </div>
      ) : (
        <div style={{ ...glass, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.30)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40">Order ID</th>
                  <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40">Table</th>
                  <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40">Items</th>
                  <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40">Status</th>
                  <th className="px-4 py-3 text-right text-[10px] font-extrabold uppercase tracking-wider text-white/40">Amount</th>
                  <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40">Time</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    style={{
                      borderTop: '1px solid rgba(255,255,255,0.06)',
                      background: hoveredRow === order.id ? 'rgba(255,255,255,0.05)' : 'transparent',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={() => setHoveredRow(order.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                  >
                    <td className="px-4 py-3">
                      <span style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: '#fff' }}>{order.id}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
                        {order.tableId
                          ? `Table #${tables.find((table) => table.id === order.tableId)?.number ?? order.tableId}`
                          : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>{order.items}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span style={statusBadge(order.status)}>{order.status}</span>
                    </td>
                    <td className="px-4 py-3" style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{formatPKR(order.amount)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>{order.time}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary footer */}
          <div style={{ background: 'rgba(0,0,0,0.25)', borderTop: '1px solid rgba(255,255,255,0.08)', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp style={{ width: 15, height: 15, color: '#FF7A10' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.50)' }}>
                Total Orders: <span style={{ color: '#fff' }}>{orders.length}</span>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.50)' }}>Total Revenue:</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#81C784' }}>{formatPKR(totalRevenue)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Customer Purchases Tab ───────────────────────────────────────────────────

const CustomerPurchasesTab: React.FC = () => {
  const addNotification = useAppStore((s) => s.addNotification);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [custs, ords] = await Promise.all([api.getCustomers(), api.getOrders()]);
      setCustomers(custs);
      setOrders(ords);
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Failed to load data.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [addNotification]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(21,101,192,0.18)', border: '1px solid rgba(21,101,192,0.30)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Users style={{ width: 15, height: 15, color: '#90CAF9' }} />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: 0 }}>Customer Purchases</p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)', margin: 0 }}>
              {customers.length} customer{customers.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <button
          onClick={load}
          disabled={isLoading}
          style={{ ...ghostBtn, display: 'flex', alignItems: 'center', gap: 6, opacity: isLoading ? 0.5 : 1 }}
        >
          <RefreshCw style={{ width: 13, height: 13, animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
          <span>Refresh</span>
        </button>
      </div>

      {isLoading ? (
        <div style={{ ...glass, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <RefreshCw style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.25)', animation: 'spin 1s linear infinite' }} />
          <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.45)', margin: 0 }}>Loading…</p>
        </div>
      ) : customers.length === 0 ? (
        <div style={{ ...glass, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
            <Users style={{ width: 26, height: 26, color: 'rgba(255,255,255,0.20)' }} />
          </div>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.45)', margin: 0 }}>No customers yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {customers.map((cust) => {
            const isExpanded = expandedId === cust.id;
            const orderCount = orders.length;
            return (
              <div key={cust.id} style={{ ...glass, overflow: 'hidden' }}>
                {/* Card header / toggle */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : cust.id)}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                  {/* Avatar */}
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(21,101,192,0.22)', border: '1px solid rgba(21,101,192,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: '#90CAF9' }}>{cust.name.slice(0, 2).toUpperCase()}</span>
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cust.name}</p>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cust.phone ?? cust.email ?? 'No contact info'}
                    </p>
                  </div>

                  {/* Right side */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)', margin: 0 }}>{orderCount} orders tracked</p>
                    <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.28)', margin: '2px 0 0 0' }}>Click to view details</p>
                  </div>

                  <ChevronDown style={{ width: 15, height: 15, color: 'rgba(255,255,255,0.35)', flexShrink: 0, transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                </button>

                {/* Expanded panel */}
                {isExpanded && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '14px 16px', background: 'rgba(0,0,0,0.18)' }}>
                    {/* Customer info */}
                    <div style={{ ...darkPanel, padding: 14, marginBottom: 10 }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.40)', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        Customer Info
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
                          <span style={{ fontWeight: 600, color: '#fff' }}>Name:</span> {cust.name}
                        </div>
                        {cust.phone && (
                          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
                            <span style={{ fontWeight: 600, color: '#fff' }}>Phone:</span> {cust.phone}
                          </div>
                        )}
                        {cust.email && (
                          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
                            <span style={{ fontWeight: 600, color: '#fff' }}>Email:</span> {cust.email}
                          </div>
                        )}
                        {cust.notes && (
                          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', gridColumn: '1 / -1' }}>
                            <span style={{ fontWeight: 600, color: '#fff' }}>Notes:</span> {cust.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Purchase tracking note */}
                    <div style={{ background: 'rgba(255,122,16,0.10)', border: '1px solid rgba(255,122,16,0.22)', borderRadius: 12, padding: 14 }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: '#FFB74D', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Receipt style={{ width: 13, height: 13 }} /> Purchase Tracking
                      </p>
                      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)', margin: 0, lineHeight: 1.6 }}>
                        Direct order-to-customer linking requires orders to be associated by customer ID at the time of order placement.
                        Purchase history will appear here once orders are linked to customer accounts.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── HistoryScreen ────────────────────────────────────────────────────────────

export const HistoryScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('orders');

  const tabs: { id: TabId; label: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { id: 'orders',    label: 'Order History',     icon: ShoppingBag },
    { id: 'customers', label: 'Customer Purchases', icon: Users },
  ];

  return (
    <PageWrapper className="h-full overflow-y-auto bg-transparent">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Page header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.30)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <BarChart2 style={{ width: 20, height: 20, color: '#FF7A10' }} />
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>History</h1>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)', margin: 0 }}>Order history and customer purchase data</p>
          </div>
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{ ...(isActive ? activeTabSt : inactiveTabSt), display: 'flex', alignItems: 'center', gap: 7 }}
              >
                <Icon style={{ width: 14, height: 14 }} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        {activeTab === 'orders'    && <OrderHistoryTab />}
        {activeTab === 'customers' && <CustomerPurchasesTab />}
      </div>

      {/* Keyframe for spin animation */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </PageWrapper>
  );
};

export default HistoryScreen;
