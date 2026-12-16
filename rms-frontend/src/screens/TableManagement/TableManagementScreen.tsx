import React, { useState, useEffect, useCallback } from 'react';
import { useTableStore } from '../../store/useTableStore';
import { useAppStore } from '../../store/useAppStore';
import { api } from '../../services/api';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Table } from '../../types';
import { LayoutGrid, Plus, Trash2, RefreshCw, Users, ChevronDown, ChevronUp, X } from 'lucide-react';

const PREDEFINED_SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F'];
const glass: React.CSSProperties = { background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20 };
const inputStyle: React.CSSProperties = { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, color: '#fff', padding: '10px 14px', fontSize: 13, width: '100%', outline: 'none' };

interface AddTableFormProps { onSaved: () => void; onClose: () => void; existingSections: string[]; }

const AddTableForm: React.FC<AddTableFormProps> = ({ onSaved, onClose, existingSections }) => {
  const addNotification = useAppStore((s) => s.addNotification);
  const [sectionSelect, setSectionSelect] = useState('A');
  const [sectionCustom, setSectionCustom] = useState('');
  const [seats, setSeats] = useState('4');
  const [count, setCount] = useState('1');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allSections = [...new Set([...PREDEFINED_SECTIONS, ...existingSections])].sort();
  const resolvedSection = sectionSelect === 'custom' ? sectionCustom.trim().toUpperCase() : sectionSelect;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedSection) { addNotification('Please enter a zone/section.', 'warning'); return; }
    const seatsNum = parseInt(seats), countNum = parseInt(count);
    if (isNaN(seatsNum) || seatsNum < 1) { addNotification('Enter a valid number of seats.', 'warning'); return; }
    if (isNaN(countNum) || countNum < 1 || countNum > 20) { addNotification('Create between 1 and 20 tables.', 'warning'); return; }
    setIsSubmitting(true);
    try {
      for (let i = 0; i < countNum; i++) await api.createTable({ seats: seatsNum, section: resolvedSection, status: 'available' });
      addNotification(`${countNum} table${countNum > 1 ? 's' : ''} added to Zone ${resolvedSection}.`, 'success');
      onSaved(); onClose();
    } catch (err) { addNotification(err instanceof Error ? err.message : 'Failed to create table.', 'error'); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="rounded-2xl p-6" style={glass}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#FF7A10]" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Add Tables</h2>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg text-white/40 hover:text-white transition-all cursor-pointer"
          style={{ background: 'rgba(255,255,255,0.08)' }}>
          <X className="w-4 h-4" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-white/45 uppercase tracking-wider font-bold">Zone / Section</label>
          <select value={sectionSelect} onChange={(e) => setSectionSelect(e.target.value)} disabled={isSubmitting} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = 'rgba(255,122,16,0.75)'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}>
            {allSections.map((s) => <option key={s} value={s} style={{ background: '#1a1a1a' }}>Zone {s}</option>)}
            <option value="custom" style={{ background: '#1a1a1a' }}>New Zone (custom…)</option>
          </select>
          {sectionSelect === 'custom' && (
            <input type="text" value={sectionCustom} onChange={(e) => setSectionCustom(e.target.value.toUpperCase().slice(0, 10))}
              placeholder="e.g. G or VIP" style={inputStyle} disabled={isSubmitting} maxLength={10}
              onFocus={(e) => e.target.style.borderColor = 'rgba(255,122,16,0.75)'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-white/45 uppercase tracking-wider font-bold">Seats per Table</label>
          <select value={seats} onChange={(e) => setSeats(e.target.value)} disabled={isSubmitting} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = 'rgba(255,122,16,0.75)'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}>
            {[1,2,3,4,5,6,7,8,10,12].map((n) => <option key={n} value={n} style={{ background: '#1a1a1a' }}>{n} seats</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-white/45 uppercase tracking-wider font-bold">Number of Tables</label>
          <input type="number" value={count} onChange={(e) => setCount(e.target.value)} min={1} max={20} disabled={isSubmitting} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = 'rgba(255,122,16,0.75)'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
          <p className="text-[11px] text-white/30">Creates multiple tables at once in the same zone.</p>
        </div>
        {resolvedSection && (
          <div className="rounded-xl px-4 py-3" style={{ background: 'rgba(255,122,16,0.10)', border: '1px solid rgba(255,122,16,0.20)' }}>
            <p className="text-xs text-white/60">
              Will create <span className="font-bold text-[#FF7A10]">{count || 1} table{parseInt(count) > 1 ? 's' : ''}</span> with{' '}
              <span className="font-bold text-white">{seats} seats</span> in{' '}
              <span className="font-bold text-white">Zone {resolvedSection}</span>
            </p>
          </div>
        )}
        <button type="submit" disabled={isSubmitting}
          className="mt-1 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-bold active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
          style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)', boxShadow: '0 4px 16px rgba(255,122,16,0.35)' }}>
          {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          {isSubmitting ? 'Creating…' : 'Create Tables'}
        </button>
      </form>
    </div>
  );
};

interface ZoneGroupProps { section: string; tables: Table[]; onDelete: (t: Table) => void; deletingId: number | null; }

const ZoneGroup: React.FC<ZoneGroupProps> = ({ section, tables, onDelete, deletingId }) => {
  const [open, setOpen] = useState(true);
  const counts = {
    available: tables.filter((t) => t.status === 'available').length,
    occupied:  tables.filter((t) => t.status === 'occupied' || t.status === 'served').length,
    reserved:  tables.filter((t) => t.status === 'reserved').length,
  };

  return (
    <div className="rounded-2xl overflow-hidden" style={glass}>
      <button onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 cursor-pointer transition-colors"
        onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
        onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'transparent')}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.28)' }}>
            <span className="text-sm font-bold text-[#FF7A10]">{section}</span>
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-white">Zone {section}</p>
            <p className="text-xs text-white/40">{tables.length} tables</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[10px] font-bold">
            <span className="px-2 py-0.5 rounded-full text-emerald-400" style={{ background: 'rgba(46,125,50,0.20)' }}>{counts.available} free</span>
            {counts.occupied > 0 && <span className="px-2 py-0.5 rounded-full text-[#FFB74D]" style={{ background: 'rgba(255,122,16,0.18)' }}>{counts.occupied} busy</span>}
            {counts.reserved > 0 && <span className="px-2 py-0.5 rounded-full text-blue-300" style={{ background: 'rgba(21,101,192,0.20)' }}>{counts.reserved} reserved</span>}
          </div>
          {open ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
        </div>
      </button>

      {open && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 p-4">
            {tables.map((table) => {
              const isAvail = table.status === 'available';
              const statusColor = isAvail
                ? { color: '#81C784', background: 'rgba(46,125,50,0.18)', border: '1px solid rgba(46,125,50,0.30)' }
                : table.status === 'occupied' || table.status === 'served'
                ? { color: '#FFB74D', background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.28)' }
                : table.status === 'reserved'
                ? { color: '#90CAF9', background: 'rgba(21,101,192,0.18)', border: '1px solid rgba(21,101,192,0.28)' }
                : { color: 'rgba(255,255,255,0.40)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' };

              return (
                <div key={table.id} className="rounded-xl p-3 flex flex-col gap-2"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-white">#{table.number ?? table.id}</span>
                    <button onClick={() => isAvail && onDelete(table)} disabled={!isAvail || deletingId === table.id}
                      title={isAvail ? 'Delete table' : 'Cannot delete — table is in use'}
                      className="p-1 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      style={{ color: 'rgba(255,255,255,0.30)' }}
                      onMouseEnter={(e) => isAvail && ((e.currentTarget as HTMLButtonElement).style.color = '#EF9A9A')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.30)')}>
                      {deletingId === table.id ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-white/40">
                    <Users className="w-3 h-3" /><span>{table.seats} seats</span>
                  </div>
                  <span className="self-start text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={statusColor}>
                    {table.status}
                  </span>
                  {table.amount ? <span className="text-[10px] font-bold text-emerald-400">PKR {table.amount.toFixed(0)}</span> : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const TableManagementScreen: React.FC = () => {
  const { tables, fetchTables } = useTableStore();
  const addNotification = useAppStore((s) => s.addNotification);
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async () => { setIsLoading(true); await fetchTables(); setIsLoading(false); }, [fetchTables]);
  useEffect(() => { load(); }, [load]);

  const sections = [...new Set(tables.map((t) => t.section))].sort();
  const counts = {
    total:     tables.length,
    available: tables.filter((t) => t.status === 'available').length,
    occupied:  tables.filter((t) => t.status === 'occupied' || t.status === 'served').length,
    reserved:  tables.filter((t) => t.status === 'reserved').length,
  };

  const handleDelete = async (table: Table) => {
    setDeletingId(table.id);
    try { await api.deleteTable(table.id); await fetchTables(); addNotification(`Table #${table.number ?? table.id} deleted.`, 'info'); }
    catch (err) { addNotification(err instanceof Error ? err.message : 'Failed to delete table.', 'error'); }
    finally { setDeletingId(null); }
  };

  return (
    <PageWrapper className="h-full overflow-y-auto bg-transparent">
      <div className="max-w-[1400px] mx-auto px-6 py-6 pb-24 md:pb-8 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.28)' }}>
              <LayoutGrid className="w-5 h-5 text-[#FF7A10]" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white">Table Management</h1>
              <p className="text-xs text-white/45">Create, organise, and remove tables by zone</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} disabled={isLoading}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white transition-all disabled:opacity-50 cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white active:scale-[0.98] transition-all cursor-pointer"
              style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)', boxShadow: '0 4px 16px rgba(255,122,16,0.35)' }}>
              <Plus className="w-4 h-4" /> Add Tables
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Tables',    value: counts.total,    color: '#FFFFFF' },
            { label: 'Available',       value: counts.available, color: '#81C784' },
            { label: 'Occupied/Served', value: counts.occupied,  color: '#FFB74D' },
            { label: 'Reserved',        value: counts.reserved,  color: '#90CAF9' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl px-4 py-3 flex flex-col gap-0.5" style={glass}>
              <span className="text-xs text-white/45">{s.label}</span>
              <span className="text-xl font-black" style={{ color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>

        {/* Layout */}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {showForm && (
            <div className="w-full lg:w-80 xl:w-88 flex-shrink-0">
              <AddTableForm onSaved={load} onClose={() => setShowForm(false)} existingSections={sections} />
            </div>
          )}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            {sections.length === 0 && !isLoading && (
              <div className="rounded-2xl p-10 flex flex-col items-center gap-3 text-center" style={glass}>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-1" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}>
                  <LayoutGrid className="w-7 h-7 text-white/20" />
                </div>
                <p className="text-sm font-bold text-white/50">No tables yet</p>
                <p className="text-xs text-white/30">Click "Add Tables" to create your first zone.</p>
              </div>
            )}
            {isLoading && sections.length === 0 && (
              <div className="rounded-2xl p-10 flex items-center justify-center gap-3" style={glass}>
                <RefreshCw className="w-5 h-5 text-white/30 animate-spin" />
                <span className="text-sm text-white/40">Loading tables…</span>
              </div>
            )}
            {sections.map((section) => (
              <ZoneGroup key={section} section={section} tables={tables.filter((t) => t.section === section)} onDelete={handleDelete} deletingId={deletingId} />
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default TableManagementScreen;
