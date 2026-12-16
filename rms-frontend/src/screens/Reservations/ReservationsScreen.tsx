import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTableStore } from '../../store/useTableStore';
import { useAppStore } from '../../store/useAppStore';
import { useCustomerStore } from '../../store/useCustomerStore';
import { api } from '../../services/api';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Table } from '../../types';
import { CalendarDays, Clock, Users, X, Plus, BookOpen, RefreshCw, UserCircle2 } from 'lucide-react';

/* ── Shared style tokens ─────────────────────────────────────── */
const glass: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 20,
};
const infoCell: React.CSSProperties = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: 12,
  padding: '10px 14px',
};
const selectStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 12,
  color: '#fff',
  padding: '11px 40px 11px 14px',
  fontSize: 13,
  fontWeight: 500,
  width: '100%',
  outline: 'none',
  appearance: 'none' as const,
  cursor: 'pointer',
};
const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 12,
  color: '#fff',
  padding: '11px 40px 11px 14px',
  fontSize: 13,
  fontWeight: 500,
  width: '100%',
  outline: 'none',
};

const focusBorder = (e: React.FocusEvent<HTMLSelectElement | HTMLInputElement>) => {
  e.target.style.borderColor = 'rgba(255,122,16,0.75)';
  e.target.style.background   = 'rgba(255,255,255,0.12)';
};
const blurBorder = (e: React.FocusEvent<HTMLSelectElement | HTMLInputElement>) => {
  e.target.style.borderColor = 'rgba(255,255,255,0.15)';
  e.target.style.background   = 'rgba(255,255,255,0.08)';
};

/* ── Reservation Form ────────────────────────────────────────── */
interface ReservationFormProps { availableTables: Table[]; onSuccess: () => void; }

const ReservationForm: React.FC<ReservationFormProps> = ({ availableTables, onSuccess }) => {
  const fetchTables     = useTableStore((s) => s.fetchTables);
  const addNotification = useAppStore((s) => s.addNotification);
  const customers       = useCustomerStore((s) => s.customers);
  const fetchCustomers  = useCustomerStore((s) => s.fetchCustomers);
  const navigate        = useNavigate();

  const [tableId,      setTableId]      = useState('');
  const [customerId,   setCustomerId]   = useState('');
  const [timeSlot,     setTimeSlot]     = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableId || !customerId || !timeSlot.trim()) {
      addNotification('Please fill in all fields.', 'warning'); return;
    }
    const selectedTable    = availableTables.find((t) => t.id === Number(tableId));
    const selectedCustomer = customers.find((c) => c.id === Number(customerId));
    if (!selectedTable)    { addNotification('Selected table is no longer available.', 'error'); return; }
    if (!selectedCustomer) { addNotification('Selected customer not found.', 'error'); return; }

    setIsSubmitting(true);
    try {
      await api.updateTable(selectedTable.id, {
        status: 'reserved', reserved_for: timeSlot.trim(),
        guest_name: selectedCustomer.name, seats: selectedTable.seats, section: selectedTable.section,
      });
      await fetchTables();
      addNotification(`Table ${selectedTable.number ?? selectedTable.id} reserved for ${selectedCustomer.name} at ${timeSlot.trim()}.`, 'success');
      setTableId(''); setCustomerId(''); setTimeSlot('');
      onSuccess();
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Failed to create reservation.', 'error');
    } finally { setIsSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Table selector */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-white/45 uppercase tracking-wider">Select Table</label>
        <div className="relative">
          <select value={tableId} onChange={(e) => setTableId(e.target.value)} disabled={isSubmitting}
            style={selectStyle} onFocus={focusBorder} onBlur={blurBorder}>
            <option value="" style={{ background: '#1a1a1a' }}>— Choose a table —</option>
            {availableTables.map((t) => (
              <option key={t.id} value={t.id} style={{ background: '#1a1a1a' }}>
                Table {t.number ?? t.id} · Zone {t.section} · {t.seats} seats
              </option>
            ))}
          </select>
          <Users className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
        </div>
        {availableTables.length === 0 && (
          <p className="text-[11px] text-red-400/80 mt-0.5">No available tables right now.</p>
        )}
      </div>

      {/* Customer selector */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-white/45 uppercase tracking-wider">Customer</label>
        <div className="relative">
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} disabled={isSubmitting}
            style={selectStyle} onFocus={focusBorder} onBlur={blurBorder}>
            <option value="" style={{ background: '#1a1a1a' }}>— Choose a customer —</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id} style={{ background: '#1a1a1a' }}>
                {c.name}{c.phone ? ` · ${c.phone}` : ''}
              </option>
            ))}
          </select>
          <UserCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
        </div>
        <button type="button" onClick={() => navigate('/customers')}
          className="self-start text-[11px] font-bold text-[#FF7A10] hover:text-[#FFB74D] transition-colors">
          + New Customer
        </button>
      </div>

      {/* Time slot */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-white/45 uppercase tracking-wider">Time Slot</label>
        <div className="relative">
          <input type="text" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}
            placeholder="e.g. 19:00 or 8:30 PM" style={inputStyle} disabled={isSubmitting} maxLength={20}
            onFocus={focusBorder} onBlur={blurBorder} />
          <Clock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
        </div>
      </div>

      {/* Submit */}
      <button type="submit" disabled={isSubmitting || availableTables.length === 0}
        className="mt-1 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm text-white active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)', boxShadow: '0 6px 20px rgba(255,122,16,0.40)' }}>
        {isSubmitting
          ? <><RefreshCw className="w-4 h-4 animate-spin" />Reserving…</>
          : <><Plus className="w-4 h-4" />Confirm Reservation</>}
      </button>
    </form>
  );
};

/* ── Reservation Card ────────────────────────────────────────── */
interface ReservationCardProps { table: Table; onCancel: (t: Table) => void; isCancelling: boolean; customerPhone?: string; }

const ReservationCard: React.FC<ReservationCardProps> = ({ table, onCancel, isCancelling, customerPhone }) => (
  <div className="flex flex-col gap-4 p-5 transition-all duration-200 group"
    style={{ ...glass, borderRadius: 20 }}
    onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.12)')}
    onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.08)')}>

    {/* Header */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(21,101,192,0.22)', border: '1px solid rgba(21,101,192,0.35)' }}>
          <span className="text-lg font-black text-blue-300 leading-none">{table.number ?? table.id}</span>
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-tight">Table {table.number ?? table.id}</p>
          <p className="text-[11px] text-white/45 mt-0.5">Zone {table.section} · {table.seats} seats</p>
        </div>
      </div>
      <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider"
        style={{ background: 'rgba(21,101,192,0.22)', color: '#90CAF9', border: '1px solid rgba(21,101,192,0.35)' }}>
        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
        Reserved
      </span>
    </div>

    {/* Info grid */}
    <div className="grid grid-cols-2 gap-3">
      <div style={infoCell}>
        <p className="text-[10px] text-white/35 uppercase tracking-wider font-bold mb-1">Guest</p>
        <p className="text-sm font-bold text-white truncate">{table.guestName || '—'}</p>
        {customerPhone && <p className="text-[11px] text-white/40 mt-0.5 truncate">{customerPhone}</p>}
      </div>
      <div style={infoCell}>
        <p className="text-[10px] text-white/35 uppercase tracking-wider font-bold mb-1">Time Slot</p>
        <p className="text-sm font-bold text-blue-300 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 flex-shrink-0" />
          {table.reservedFor || '—'}
        </p>
      </div>
    </div>

    {/* Cancel */}
    <button onClick={() => onCancel(table)} disabled={isCancelling}
      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
      style={{ background: 'rgba(198,40,40,0.14)', color: '#EF9A9A', border: '1px solid rgba(198,40,40,0.25)' }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(198,40,40,0.24)')}
      onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(198,40,40,0.14)')}>
      {isCancelling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
      Cancel Reservation
    </button>
  </div>
);

/* ── Main Screen ─────────────────────────────────────────────── */
export const ReservationsScreen: React.FC = () => {
  const tables          = useTableStore((s) => s.tables);
  const fetchTables     = useTableStore((s) => s.fetchTables);
  const addNotification = useAppStore((s) => s.addNotification);
  const customers       = useCustomerStore((s) => s.customers);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    fetchTables();
    const iv = setInterval(fetchTables, 30_000);
    return () => clearInterval(iv);
  }, [fetchTables]);

  const reservedTables  = tables.filter((t) => t.status === 'reserved');
  const availableTables = tables.filter((t) => t.status === 'available');

  const handleCancel = async (table: Table) => {
    setCancellingId(table.id);
    try {
      await api.updateTable(table.id, { status: 'available', reserved_for: null, guest_name: null, seats: table.seats, section: table.section });
      await fetchTables();
      addNotification(`Reservation for Table ${table.number ?? table.id} cancelled.`, 'info');
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Failed to cancel reservation.', 'error');
    } finally { setCancellingId(null); }
  };

  return (
    <PageWrapper className="h-full overflow-y-auto p-6 pb-24 md:pb-6 no-scrollbar bg-transparent">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.28)' }}>
            <CalendarDays className="w-5 h-5 text-[#FF7A10]" />
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-tight">Seat Reservations</h1>
            <p className="text-xs text-white/45 font-medium mt-0.5">
              {reservedTables.length} active reservation{reservedTables.length !== 1 ? 's' : ''} · {availableTables.length} table{availableTables.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>
        <button onClick={() => fetchTables()}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white transition-all active:scale-95 cursor-pointer"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* LEFT: form */}
        <div className="w-full lg:w-80 xl:w-96 flex-shrink-0">
          <div style={glass} className="p-6">
            <div className="flex items-center gap-2 mb-6 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.28)' }}>
                <Plus className="w-4 h-4 text-[#FF7A10]" />
              </div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">New Reservation</h2>
            </div>
            <ReservationForm availableTables={availableTables} onSuccess={() => {}} />
          </div>

          {/* Quick stats */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: 'Available', value: availableTables.length, color: '#81C784', bg: 'rgba(46,125,50,0.18)', bd: 'rgba(46,125,50,0.28)' },
              { label: 'Reserved',  value: reservedTables.length,  color: '#90CAF9', bg: 'rgba(21,101,192,0.18)', bd: 'rgba(21,101,192,0.28)' },
            ].map(({ label, value, color, bg, bd }) => (
              <div key={label} className="rounded-xl px-4 py-3 flex flex-col gap-0.5"
                style={{ background: bg, border: `1px solid ${bd}`, backdropFilter: 'blur(12px)' }}>
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: `${color}99` }}>{label}</span>
                <span className="text-2xl font-black" style={{ color }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: reservation list */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-5">
            <BookOpen className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-black text-white uppercase tracking-wider">Current Reservations</h2>
            {reservedTables.length > 0 && (
              <span className="ml-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-blue-300"
                style={{ background: 'rgba(21,101,192,0.22)', border: '1px solid rgba(21,101,192,0.30)' }}>
                {reservedTables.length}
              </span>
            )}
          </div>

          {/* Empty state */}
          {reservedTables.length === 0 && (
            <div className="p-14 flex flex-col items-center justify-center gap-3 text-center" style={glass}>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-1"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}>
                <CalendarDays className="w-8 h-8 text-white/20" />
              </div>
              <p className="text-sm font-bold text-white/50">No active reservations</p>
              <p className="text-xs text-white/30 max-w-xs">Create a new reservation from the form on the left to get started.</p>
            </div>
          )}

          {/* Cards grid */}
          {reservedTables.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {reservedTables.map((table) => {
                const matchedCustomer = customers.find((c) => c.name === table.guestName);
                return (
                  <ReservationCard key={table.id} table={table} onCancel={handleCancel}
                    isCancelling={cancellingId === table.id} customerPhone={matchedCustomer?.phone} />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default ReservationsScreen;
