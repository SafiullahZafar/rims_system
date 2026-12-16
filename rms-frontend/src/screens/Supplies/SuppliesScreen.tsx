import React, { useState, useEffect, useCallback } from 'react';
import {
  Package, Plus, Pencil, Trash2, X, RefreshCw,
  AlertTriangle, ChevronDown, ArrowDownCircle, ArrowUpCircle,
  SlidersHorizontal, History,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { useAppStore } from '../../store/useAppStore';
import { api } from '../../services/api';
import { Supply, SupplyLog } from '../../types';

// ── Design tokens ──────────────────────────────────────────────────────────

const glassCard: React.CSSProperties = {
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

const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 10,
  color: '#fff',
  padding: '10px 14px',
  fontSize: 13,
  fontWeight: 500,
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

const inputFocus: React.CSSProperties = {
  borderColor: 'rgba(255,122,16,0.75)',
  background: 'rgba(255,255,255,0.12)',
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  appearance: 'none',
  paddingRight: 36,
  cursor: 'pointer',
};

const orangeBtn: React.CSSProperties = {
  background: 'linear-gradient(135deg,#FF7A10,#E86000)',
  color: '#fff',
  boxShadow: '0 4px 16px rgba(255,122,16,0.35)',
  borderRadius: 12,
  border: 'none',
  fontWeight: 600,
  fontSize: 13,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '11px 20px',
  width: '100%',
};

const ghostBtn: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  color: 'rgba(255,255,255,0.65)',
  borderRadius: 12,
  fontWeight: 600,
  fontSize: 12,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 14px',
};

const orangeAction: React.CSSProperties = {
  background: 'rgba(255,122,16,0.15)',
  border: '1px solid rgba(255,122,16,0.28)',
  color: '#FF7A10',
  borderRadius: 10,
  fontWeight: 600,
  fontSize: 12,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '7px 0',
  flex: 1,
};

const redAction: React.CSSProperties = {
  background: 'rgba(198,40,40,0.14)',
  border: '1px solid rgba(198,40,40,0.25)',
  color: '#EF9A9A',
  borderRadius: 10,
  fontWeight: 600,
  fontSize: 12,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '7px 0',
  flex: 1,
};

const blueAction: React.CSSProperties = {
  background: 'rgba(21,101,192,0.15)',
  border: '1px solid rgba(21,101,192,0.28)',
  color: '#90CAF9',
  borderRadius: 10,
  fontWeight: 600,
  fontSize: 12,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '7px 0',
  flex: 1,
};

const labelStyle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  color: 'rgba(255,255,255,0.45)',
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  marginBottom: 5,
  display: 'block',
};

const today = () => new Date().toISOString().slice(0, 10);

const SUPPLY_CATEGORIES = ['General', 'Food', 'Beverage', 'Cleaning', 'Packaging', 'Other'];
const UNITS = ['pcs', 'kg', 'g', 'litre', 'ml', 'box', 'bag', 'bottle', 'can', 'dozen'];

// ── catColor returns inline style object ───────────────────────────────────

const catStyle = (cat: string): React.CSSProperties => {
  switch (cat) {
    case 'Food':
      return { background: 'rgba(46,125,50,0.22)', color: '#81C784', border: '1px solid rgba(46,125,50,0.35)', borderRadius: 999, padding: '2px 10px', fontSize: 10, fontWeight: 700 };
    case 'Beverage':
      return { background: 'rgba(21,101,192,0.22)', color: '#90CAF9', border: '1px solid rgba(21,101,192,0.35)', borderRadius: 999, padding: '2px 10px', fontSize: 10, fontWeight: 700 };
    case 'Cleaning':
      return { background: 'rgba(198,40,40,0.20)', color: '#EF9A9A', border: '1px solid rgba(198,40,40,0.30)', borderRadius: 999, padding: '2px 10px', fontSize: 10, fontWeight: 700 };
    case 'Packaging':
      return { background: 'rgba(106,30,85,0.22)', color: '#CE93D8', border: '1px solid rgba(106,30,85,0.35)', borderRadius: 999, padding: '2px 10px', fontSize: 10, fontWeight: 700 };
    default:
      return { background: 'rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.60)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 999, padding: '2px 10px', fontSize: 10, fontWeight: 700 };
  }
};

// ── Focusable field helpers ────────────────────────────────────────────────

interface FocusInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const FocusInput: React.FC<FocusInputProps> = ({ style, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...props}
      style={{ ...inputStyle, ...(focused ? inputFocus : {}), ...style }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
    />
  );
};

interface FocusSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

const FocusSelect: React.FC<FocusSelectProps> = ({ children, style, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <select
        {...props}
        style={{ ...selectStyle, ...(focused ? inputFocus : {}), ...style }}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
      >
        {children}
      </select>
      <ChevronDown size={13} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.40)', pointerEvents: 'none' }} />
    </div>
  );
};

interface FocusTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const FocusTextarea: React.FC<FocusTextareaProps> = ({ style, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      {...props}
      style={{ ...inputStyle, resize: 'none', ...(focused ? inputFocus : {}), ...style }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
    />
  );
};

// ── Supply Form Panel ──────────────────────────────────────────────────────

interface SupplyFormValues {
  name: string; unit: string; quantity: string; min_quantity: string;
  unit_cost: string; supplier: string; category: string; notes: string; is_active: boolean;
}
const defaultForm = (): SupplyFormValues => ({
  name: '', unit: 'pcs', quantity: '0', min_quantity: '0',
  unit_cost: '', supplier: '', category: 'General', notes: '', is_active: true,
});

interface SupplyFormPanelProps {
  editSupply: Supply | null;
  onClose: () => void;
  onSaved: (s: Supply) => void;
}

const SupplyFormPanel: React.FC<SupplyFormPanelProps> = ({ editSupply, onClose, onSaved }) => {
  const addNotification = useAppStore((s) => s.addNotification);
  const [form, setForm] = useState<SupplyFormValues>(defaultForm());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setForm(editSupply ? {
      name: editSupply.name, unit: editSupply.unit,
      quantity: String(editSupply.quantity), min_quantity: String(editSupply.min_quantity),
      unit_cost: editSupply.unit_cost != null ? String(editSupply.unit_cost) : '',
      supplier: editSupply.supplier ?? '', category: editSupply.category,
      notes: editSupply.notes ?? '', is_active: editSupply.is_active,
    } : defaultForm());
  }, [editSupply]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { addNotification('Name is required.', 'warning'); return; }
    const payload = {
      name: form.name.trim(), unit: form.unit, category: form.category,
      quantity: parseFloat(form.quantity) || 0,
      min_quantity: parseFloat(form.min_quantity) || 0,
      unit_cost: form.unit_cost ? parseFloat(form.unit_cost) : undefined,
      supplier: form.supplier.trim() || undefined,
      notes: form.notes.trim() || undefined,
      is_active: form.is_active,
    };
    setIsSubmitting(true);
    try {
      const saved = editSupply ? await api.updateSupply(editSupply.id, payload) : await api.createSupply(payload);
      addNotification(editSupply ? `"${saved.name}" updated.` : `"${saved.name}" added.`, 'success');
      onSaved(saved); onClose();
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Operation failed.', 'error');
    } finally { setIsSubmitting(false); }
  };

  return (
    <div style={{ width: '100%', maxWidth: 360, flexShrink: 0 }}>
      <div style={{ ...glassCard, padding: 24 }}>
        {/* Panel header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {editSupply ? <Pencil size={14} color="#FF7A10" /> : <Plus size={14} color="#FF7A10" />}
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {editSupply ? 'Edit Supply' : 'Add Supply'}
            </span>
          </div>
          <button onClick={onClose} style={{ ...ghostBtn, padding: '6px 8px', borderRadius: 8 }}>
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Name */}
          <div>
            <label style={labelStyle}>Name *</label>
            <FocusInput type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Cooking Oil" disabled={isSubmitting} />
          </div>

          {/* Unit + Category */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={labelStyle}>Unit *</label>
              <FocusSelect name="unit" value={form.unit} onChange={handleChange} disabled={isSubmitting}>
                {UNITS.map(u => <option key={u} value={u} style={{ background: '#1a1a1a' }}>{u}</option>)}
              </FocusSelect>
            </div>
            <div>
              <label style={labelStyle}>Category *</label>
              <FocusSelect name="category" value={form.category} onChange={handleChange} disabled={isSubmitting}>
                {SUPPLY_CATEGORIES.map(c => <option key={c} value={c} style={{ background: '#1a1a1a' }}>{c}</option>)}
              </FocusSelect>
            </div>
          </div>

          {/* Qty + Min Qty */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={labelStyle}>Qty in Stock</label>
              <FocusInput type="number" name="quantity" value={form.quantity} onChange={handleChange} min="0" step="0.01" disabled={isSubmitting} />
            </div>
            <div>
              <label style={labelStyle}>Min Qty (alert)</label>
              <FocusInput type="number" name="min_quantity" value={form.min_quantity} onChange={handleChange} min="0" step="0.01" disabled={isSubmitting} />
            </div>
          </div>

          {/* Unit Cost + Supplier */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={labelStyle}>Unit Cost (PKR)</label>
              <FocusInput type="number" name="unit_cost" value={form.unit_cost} onChange={handleChange} min="0" step="0.01" placeholder="0.00" disabled={isSubmitting} />
            </div>
            <div>
              <label style={labelStyle}>Supplier</label>
              <FocusInput type="text" name="supplier" value={form.supplier} onChange={handleChange} placeholder="Supplier name" disabled={isSubmitting} />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label style={labelStyle}>Notes</label>
            <FocusTextarea name="notes" value={form.notes} onChange={handleChange} rows={2} disabled={isSubmitting} />
          </div>

          {/* Active toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
            <span style={{ fontSize: 13, color: '#fff' }}>Active</span>
            <button
              type="button"
              onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}
              style={{
                position: 'relative', width: 40, height: 22, borderRadius: 999,
                background: form.is_active ? '#FF7A10' : 'rgba(255,255,255,0.15)',
                border: 'none', cursor: 'pointer', transition: 'background 0.2s',
              }}
            >
              <span style={{
                position: 'absolute', top: 3, left: 3, width: 16, height: 16,
                background: '#fff', borderRadius: '50%', transition: 'transform 0.2s',
                transform: form.is_active ? 'translateX(18px)' : 'translateX(0)',
              }} />
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{ ...orangeBtn, marginTop: 4, opacity: isSubmitting ? 0.5 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
          >
            {isSubmitting
              ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
              : editSupply
                ? <><Pencil size={14} /> Save Changes</>
                : <><Plus size={14} /> Add Supply</>
            }
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Log Modal ──────────────────────────────────────────────────────────────

interface LogModalProps {
  supply: Supply;
  onClose: () => void;
  onUpdated: (s: Supply) => void;
}

const LogModal: React.FC<LogModalProps> = ({ supply, onClose, onUpdated }) => {
  const addNotification = useAppStore((s) => s.addNotification);
  const [logs, setLogs] = useState<SupplyLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [type, setType] = useState<'purchase' | 'usage' | 'adjustment'>('purchase');
  const [qty, setQty] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [date, setDate] = useState(today());
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [hoveredLogId, setHoveredLogId] = useState<number | null>(null);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    try { setLogs(await api.getSupplyLogs(supply.id)); }
    catch { /* silent */ }
    finally { setIsLoading(false); }
  }, [supply.id]);

  useEffect(() => { loadLogs(); }, [loadLogs]);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = parseFloat(qty);
    if (isNaN(qtyNum) || qtyNum === 0) { addNotification('Enter a non-zero quantity.', 'warning'); return; }
    setIsSubmitting(true);
    try {
      const res = await api.addSupplyLog(supply.id, {
        type, quantity: type === 'usage' ? -Math.abs(qtyNum) : Math.abs(qtyNum),
        unit_cost: unitCost ? parseFloat(unitCost) : undefined, date, notes: notes.trim() || undefined,
      });
      setLogs(prev => [res.log, ...prev]);
      onUpdated(res.supply);
      setQty(''); setUnitCost(''); setNotes('');
      addNotification('Log added.', 'success');
    } catch (err) { addNotification(err instanceof Error ? err.message : 'Failed.', 'error'); }
    finally { setIsSubmitting(false); }
  };

  const handleDeleteLog = async (log: SupplyLog) => {
    setDeletingId(log.id);
    try {
      const res = await api.deleteSupplyLog(supply.id, log.id);
      setLogs(prev => prev.filter(l => l.id !== log.id));
      onUpdated(res.supply);
      addNotification('Log removed.', 'info');
    } catch (err) { addNotification(err instanceof Error ? err.message : 'Failed.', 'error'); }
    finally { setDeletingId(null); }
  };

  const typeIconStyle = (t: string): React.CSSProperties => {
    if (t === 'purchase') return { background: 'rgba(46,125,50,0.22)', border: '1px solid rgba(46,125,50,0.35)', color: '#81C784', width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
    if (t === 'usage')    return { background: 'rgba(198,40,40,0.20)', border: '1px solid rgba(198,40,40,0.30)', color: '#EF9A9A', width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
    return { background: 'rgba(21,101,192,0.22)', border: '1px solid rgba(21,101,192,0.35)', color: '#90CAF9', width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
  };

  const typeBadgeStyle = (t: string): React.CSSProperties => {
    if (t === 'purchase') return { background: 'rgba(46,125,50,0.22)', color: '#81C784', border: '1px solid rgba(46,125,50,0.35)', borderRadius: 6, padding: '1px 7px', fontSize: 10, fontWeight: 700 };
    if (t === 'usage')    return { background: 'rgba(198,40,40,0.20)', color: '#EF9A9A', border: '1px solid rgba(198,40,40,0.30)', borderRadius: 6, padding: '1px 7px', fontSize: 10, fontWeight: 700 };
    return { background: 'rgba(21,101,192,0.22)', color: '#90CAF9', border: '1px solid rgba(21,101,192,0.35)', borderRadius: 6, padding: '1px 7px', fontSize: 10, fontWeight: 700 };
  };

  const [typeFocused, setTypeFocused] = useState(false);
  const [qtyFocused, setQtyFocused] = useState(false);
  const [costFocused, setCostFocused] = useState(false);
  const [dateFocused, setDateFocused] = useState(false);

  const smallInputBase: React.CSSProperties = {
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 8,
    color: '#fff',
    padding: '7px 10px',
    fontSize: 12,
    fontWeight: 500,
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.60)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}
      onClick={onClose}
    >
      <div
        style={{ ...glassCard, width: '100%', maxWidth: 580, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(0,0,0,0.60)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <History size={15} color="#FF7A10" />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{supply.name} — Logs</span>
          </div>
          <button onClick={onClose} style={{ ...ghostBtn, padding: '5px 7px', borderRadius: 8 }}>
            <X size={14} />
          </button>
        </div>

        {/* Add log form */}
        <form onSubmit={handleAddLog} style={{ ...darkPanel, margin: '12px 16px 0', padding: '14px 16px', flexShrink: 0 }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>Add Transaction</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' }}>
            <div>
              <label style={{ ...labelStyle, marginBottom: 4 }}>Type</label>
              <div style={{ position: 'relative' }}>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as typeof type)}
                  onFocus={() => setTypeFocused(true)}
                  onBlur={() => setTypeFocused(false)}
                  style={{ ...smallInputBase, appearance: 'none', paddingRight: 28, cursor: 'pointer', ...(typeFocused ? inputFocus : {}) }}
                >
                  <option value="purchase" style={{ background: '#1a1a1a' }}>Purchase (+)</option>
                  <option value="usage" style={{ background: '#1a1a1a' }}>Usage (-)</option>
                  <option value="adjustment" style={{ background: '#1a1a1a' }}>Adjustment</option>
                </select>
                <ChevronDown size={11} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.40)', pointerEvents: 'none' }} />
              </div>
            </div>
            <div>
              <label style={{ ...labelStyle, marginBottom: 4 }}>Qty ({supply.unit})</label>
              <input
                type="number"
                value={qty}
                onChange={e => setQty(e.target.value)}
                onFocus={() => setQtyFocused(true)}
                onBlur={() => setQtyFocused(false)}
                placeholder="0"
                step="0.01"
                style={{ ...smallInputBase, width: 90, ...(qtyFocused ? inputFocus : {}) }}
              />
            </div>
            <div>
              <label style={{ ...labelStyle, marginBottom: 4 }}>Unit Cost</label>
              <input
                type="number"
                value={unitCost}
                onChange={e => setUnitCost(e.target.value)}
                onFocus={() => setCostFocused(true)}
                onBlur={() => setCostFocused(false)}
                placeholder="PKR"
                step="0.01"
                style={{ ...smallInputBase, width: 100, ...(costFocused ? inputFocus : {}) }}
              />
            </div>
            <div>
              <label style={{ ...labelStyle, marginBottom: 4 }}>Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                onFocus={() => setDateFocused(true)}
                onBlur={() => setDateFocused(false)}
                style={{ ...smallInputBase, ...(dateFocused ? inputFocus : {}), colorScheme: 'dark' }}
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                ...ghostBtn,
                background: 'linear-gradient(135deg,#FF7A10,#E86000)',
                color: '#fff',
                border: 'none',
                boxShadow: '0 2px 10px rgba(255,122,16,0.30)',
                padding: '7px 16px',
                borderRadius: 8,
                fontSize: 12,
                opacity: isSubmitting ? 0.5 : 1,
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              {isSubmitting ? <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={12} />}
              Add
            </button>
          </div>
        </form>

        {/* Logs list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px 16px' }}>
          {isLoading && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0' }}>
              <RefreshCw size={20} style={{ color: 'rgba(255,255,255,0.25)', animation: 'spin 1s linear infinite' }} />
            </div>
          )}
          {!isLoading && logs.length === 0 && (
            <p style={{ fontSize: 13, textAlign: 'center', color: 'rgba(255,255,255,0.35)', padding: '24px 0' }}>No transactions yet.</p>
          )}
          {logs.map(log => (
            <div
              key={log.id}
              onMouseEnter={() => setHoveredLogId(log.id)}
              onMouseLeave={() => setHoveredLogId(null)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 8px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 8,
                background: hoveredLogId === log.id ? 'rgba(255,255,255,0.05)' : 'transparent',
                transition: 'background 0.15s',
              }}
            >
              <div style={typeIconStyle(log.type)}>
                {log.type === 'purchase'
                  ? <ArrowDownCircle size={14} />
                  : log.type === 'usage'
                    ? <ArrowUpCircle size={14} />
                    : <SlidersHorizontal size={14} />
                }
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={typeBadgeStyle(log.type)}>{log.type}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>
                    {log.quantity > 0 ? '+' : ''}{log.quantity} {supply.unit}
                  </span>
                  {log.unit_cost != null && (
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)' }}>@ PKR {log.unit_cost}</span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>{log.date}</span>
                  {log.notes && (
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.30)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.notes}</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDeleteLog(log)}
                disabled={deletingId === log.id}
                style={{
                  background: 'rgba(198,40,40,0.14)',
                  border: '1px solid rgba(198,40,40,0.25)',
                  color: '#EF9A9A',
                  borderRadius: 8,
                  cursor: deletingId === log.id ? 'not-allowed' : 'pointer',
                  padding: '5px 7px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: deletingId === log.id ? 0.4 : 1,
                }}
              >
                {deletingId === log.id
                  ? <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
                  : <Trash2 size={13} />
                }
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Supply Card ────────────────────────────────────────────────────────────

interface SupplyCardProps {
  supply: Supply;
  onEdit: (s: Supply) => void;
  onDelete: (s: Supply) => void;
  onLogs: (s: Supply) => void;
  isDeleting: boolean;
}

const SupplyCard: React.FC<SupplyCardProps> = ({ supply, onEdit, onDelete, onLogs, isDeleting }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...glassCard,
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        transition: 'background 0.2s',
        background: hovered ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.08)',
        ...(supply.low_stock ? { borderColor: 'rgba(198,40,40,0.40)' } : {}),
      }}
    >
      {/* Top row: name, low-stock badge, active badge */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {supply.name}
            </p>
            {supply.low_stock && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(198,40,40,0.20)', color: '#EF9A9A',
                border: '1px solid rgba(198,40,40,0.35)',
                borderRadius: 999, padding: '2px 8px', fontSize: 10, fontWeight: 700, flexShrink: 0,
              }}>
                <AlertTriangle size={10} /> Low Stock
              </span>
            )}
          </div>
          <span style={{ ...catStyle(supply.category), display: 'inline-block', marginTop: 6 }}>{supply.category}</span>
        </div>
        <span style={{
          fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 999, flexShrink: 0,
          ...(supply.is_active
            ? { background: 'rgba(46,125,50,0.20)', color: '#81C784', border: '1px solid rgba(46,125,50,0.30)' }
            : { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.12)' }
          ),
        }}>
          {supply.is_active ? 'Active' : 'Inactive'}
        </span>
      </div>

      {/* Qty / Min-level boxes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div style={{ ...darkPanel, padding: '10px 12px' }}>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>In Stock</p>
          <p style={{ fontSize: 17, fontWeight: 600, margin: '3px 0 0', color: supply.low_stock ? '#EF9A9A' : '#fff' }}>
            {supply.quantity} <span style={{ fontSize: 11, fontWeight: 400, color: 'rgba(255,255,255,0.50)' }}>{supply.unit}</span>
          </p>
        </div>
        <div style={{ ...darkPanel, padding: '10px 12px' }}>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>Min Level</p>
          <p style={{ fontSize: 17, fontWeight: 600, margin: '3px 0 0', color: 'rgba(255,255,255,0.65)' }}>
            {supply.min_quantity} <span style={{ fontSize: 11, fontWeight: 400 }}>{supply.unit}</span>
          </p>
        </div>
      </div>

      {/* Cost / Supplier */}
      {(supply.unit_cost != null || supply.supplier) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {supply.unit_cost != null && (
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)' }}>PKR {supply.unit_cost} / {supply.unit}</span>
          )}
          {supply.supplier && (
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)' }}>Supplier: {supply.supplier}</span>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 7, marginTop: 'auto' }}>
        <button onClick={() => onLogs(supply)} style={blueAction}>
          <History size={13} /> Logs
        </button>
        <button onClick={() => onEdit(supply)} style={orangeAction}>
          <Pencil size={13} /> Edit
        </button>
        <button
          onClick={() => onDelete(supply)}
          disabled={isDeleting}
          style={{ ...redAction, opacity: isDeleting ? 0.4 : 1, cursor: isDeleting ? 'not-allowed' : 'pointer' }}
        >
          {isDeleting ? <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Trash2 size={13} />}
          Delete
        </button>
      </div>
    </div>
  );
};

// ── Main Screen ────────────────────────────────────────────────────────────

export const SuppliesScreen: React.FC = () => {
  const addNotification = useAppStore((s) => s.addNotification);
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [editSupply, setEditSupply] = useState<Supply | null>(null);
  const [logsSupply, setLogsSupply] = useState<Supply | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [filterCat, setFilterCat] = useState('');
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [catFilterFocused, setCatFilterFocused] = useState(false);

  const loadSupplies = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getSupplies({ category: filterCat || undefined, low_stock: filterLowStock || undefined });
      setSupplies(data);
    } catch (err) { addNotification(err instanceof Error ? err.message : 'Failed to load.', 'error'); }
    finally { setIsLoading(false); }
  }, [filterCat, filterLowStock, addNotification]);

  useEffect(() => { loadSupplies(); }, [loadSupplies]);

  const handleDelete = async (supply: Supply) => {
    setDeletingId(supply.id);
    try {
      await api.deleteSupply(supply.id);
      setSupplies(prev => prev.filter(s => s.id !== supply.id));
      addNotification(`"${supply.name}" deleted.`, 'info');
    } catch (err) { addNotification(err instanceof Error ? err.message : 'Failed.', 'error'); }
    finally { setDeletingId(null); }
  };

  const handleSaved = (saved: Supply) => {
    setSupplies(prev => {
      const idx = prev.findIndex(s => s.id === saved.id);
      return idx >= 0 ? prev.map(s => s.id === saved.id ? saved : s) : [saved, ...prev];
    });
  };

  const handleUpdated = (updated: Supply) => {
    setSupplies(prev => prev.map(s => s.id === updated.id ? updated : s));
    setLogsSupply(updated);
  };

  const lowStockCount = supplies.filter(s => s.low_stock).length;

  return (
    <PageWrapper className="h-full overflow-y-auto bg-transparent">
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 24px 96px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'rgba(255,122,16,0.15)',
              border: '1px solid rgba(255,122,16,0.28)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Package size={20} color="#FF7A10" />
            </div>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 600, color: '#fff', margin: 0, letterSpacing: '-0.01em' }}>Supplies</h1>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', margin: '2px 0 0' }}>
                {supplies.length} items{lowStockCount > 0 ? ` · ${lowStockCount} low stock` : ''}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {/* Low stock toggle */}
            {lowStockCount > 0 && (
              <button
                onClick={() => setFilterLowStock(v => !v)}
                style={filterLowStock
                  ? { background: 'rgba(198,40,40,0.35)', border: '1px solid rgba(198,40,40,0.55)', color: '#EF9A9A', borderRadius: 10, fontWeight: 600, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px' }
                  : { background: 'rgba(198,40,40,0.14)', border: '1px solid rgba(198,40,40,0.25)', color: '#EF9A9A', borderRadius: 10, fontWeight: 600, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px' }
                }
              >
                <AlertTriangle size={13} /> Low Stock ({lowStockCount})
              </button>
            )}

            {/* Category filter */}
            <div style={{ position: 'relative' }}>
              <select
                value={filterCat}
                onChange={e => setFilterCat(e.target.value)}
                onFocus={() => setCatFilterFocused(true)}
                onBlur={() => setCatFilterFocused(false)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: `1px solid ${catFilterFocused ? 'rgba(255,122,16,0.75)' : 'rgba(255,255,255,0.14)'}`,
                  borderRadius: 10, color: '#fff', padding: '8px 36px 8px 12px',
                  fontSize: 12, fontWeight: 500, appearance: 'none', cursor: 'pointer', outline: 'none',
                }}
              >
                <option value="" style={{ background: '#1a1a1a' }}>All Categories</option>
                {SUPPLY_CATEGORIES.map(c => <option key={c} value={c} style={{ background: '#1a1a1a' }}>{c}</option>)}
              </select>
              <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.40)', pointerEvents: 'none' }} />
            </div>

            {/* Refresh */}
            <button
              onClick={loadSupplies}
              disabled={isLoading}
              style={{ ...ghostBtn, opacity: isLoading ? 0.5 : 1, cursor: isLoading ? 'not-allowed' : 'pointer', padding: '8px 12px' }}
            >
              <RefreshCw size={13} style={isLoading ? { animation: 'spin 1s linear infinite' } : {}} />
            </button>

            {/* Add Supply */}
            <button
              onClick={() => { setEditSupply(null); setShowPanel(true); }}
              style={{ ...orangeBtn, width: 'auto', padding: '8px 18px' }}
            >
              <Plus size={15} /> Add Supply
            </button>
          </div>
        </div>

        {/* Layout */}
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }} className="flex-col lg:flex-row">
          {showPanel && (
            <SupplyFormPanel
              editSupply={editSupply}
              onClose={() => { setShowPanel(false); setEditSupply(null); }}
              onSaved={s => { handleSaved(s); setShowPanel(false); setEditSupply(null); }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
            {/* Loading */}
            {isLoading && supplies.length === 0 && (
              <div style={{ ...glassCard, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <RefreshCw size={28} style={{ color: 'rgba(255,255,255,0.25)', animation: 'spin 1s linear infinite' }} />
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.50)', margin: 0 }}>Loading supplies…</p>
              </div>
            )}

            {/* Empty */}
            {!isLoading && supplies.length === 0 && (
              <div style={{ ...glassCard, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4,
                }}>
                  <Package size={28} color="rgba(255,255,255,0.25)" />
                </div>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.50)', margin: 0, fontWeight: 500 }}>No supplies found</p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0 }}>Click "Add Supply" to start tracking inventory.</p>
              </div>
            )}

            {/* Grid */}
            {supplies.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                {supplies.map(s => (
                  <SupplyCard
                    key={s.id}
                    supply={s}
                    onEdit={sup => { setEditSupply(sup); setShowPanel(true); }}
                    onDelete={handleDelete}
                    onLogs={setLogsSupply}
                    isDeleting={deletingId === s.id}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {logsSupply && (
        <LogModal supply={logsSupply} onClose={() => setLogsSupply(null)} onUpdated={handleUpdated} />
      )}
    </PageWrapper>
  );
};

export default SuppliesScreen;
