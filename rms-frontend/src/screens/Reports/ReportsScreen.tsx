import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart2, DollarSign,
  RefreshCw, Plus, Pencil, Trash2, X, ChevronDown,
  Calendar, Receipt, Filter,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { useAppStore } from '../../store/useAppStore';
import { api } from '../../services/api';
import { Expense } from '../../types';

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

const orangeBtn: React.CSSProperties = {
  background: 'linear-gradient(135deg,#FF7A10,#E86000)',
  color: '#fff',
  boxShadow: '0 4px 16px rgba(255,122,16,0.35)',
  borderRadius: 12,
  border: 'none',
  padding: '8px 16px',
  fontSize: 12,
  fontWeight: 700,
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

type TabId = 'expenses';

// ─── Category badge ───────────────────────────────────────────────────────────

const categoryBadge = (cat: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    borderRadius: 999,
    padding: '2px 10px',
    fontSize: 10,
    fontWeight: 700,
    display: 'inline-block',
  };
  switch (cat) {
    case 'Rent':
      return { ...base, background: 'rgba(21,101,192,0.22)', color: '#90CAF9', border: '1px solid rgba(21,101,192,0.35)' };
    case 'Utilities':
      return { ...base, background: 'rgba(255,122,16,0.18)', color: '#FFB74D', border: '1px solid rgba(255,122,16,0.30)' };
    case 'Salaries':
      return { ...base, background: 'rgba(46,125,50,0.22)', color: '#81C784', border: '1px solid rgba(46,125,50,0.35)' };
    case 'Supplies':
      return { ...base, background: 'rgba(106,30,85,0.22)', color: '#CE93D8', border: '1px solid rgba(106,30,85,0.35)' };
    default:
      return { ...base, background: 'rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.14)' };
  }
};

const EXPENSE_CATEGORIES = ['General', 'Rent', 'Utilities', 'Salaries', 'Supplies', 'Other'];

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

interface FocusTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  style?: React.CSSProperties;
}

const FocusTextarea: React.FC<FocusTextareaProps> = ({ style, onFocus, onBlur, ...rest }) => {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      {...rest}
      style={{
        ...inputSt,
        ...style,
        resize: 'none',
        ...(focused ? { borderColor: 'rgba(255,122,16,0.75)', background: 'rgba(255,255,255,0.12)' } : {}),
      }}
      onFocus={(e) => { setFocused(true); onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); onBlur?.(e); }}
    />
  );
};

// ─── Expense Form Panel ───────────────────────────────────────────────────────

interface ExpenseFormValues {
  title: string;
  category: string;
  amount: string;
  date: string;
  notes: string;
}

const defaultExpForm = (): ExpenseFormValues => ({
  title: '', category: 'General', amount: '', date: toDateStr(new Date()), notes: '',
});

interface ExpenseFormPanelProps {
  editExpense: Expense | null;
  onClose: () => void;
  onSaved: () => void;
}

const ExpenseFormPanel: React.FC<ExpenseFormPanelProps> = ({ editExpense, onClose, onSaved }) => {
  const addNotification = useAppStore((s) => s.addNotification);
  const [form, setForm] = useState<ExpenseFormValues>(defaultExpForm());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editExpense) {
      setForm({
        title: editExpense.title,
        category: editExpense.category,
        amount: String(editExpense.amount),
        date: editExpense.date,
        notes: editExpense.notes ?? '',
      });
    } else {
      setForm(defaultExpForm());
    }
  }, [editExpense]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { addNotification('Title is required.', 'warning'); return; }
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) < 0) {
      addNotification('Please enter a valid amount.', 'warning');
      return;
    }
    const payload = {
      title: form.title.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
      notes: form.notes.trim() || undefined,
    };
    setIsSubmitting(true);
    try {
      if (editExpense) {
        await api.updateExpense(editExpense.id, payload);
        addNotification('Expense updated.', 'success');
      } else {
        await api.createExpense(payload);
        addNotification('Expense added.', 'success');
      }
      onSaved();
      onClose();
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Operation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const labelSt: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 700,
    color: 'rgba(255,255,255,0.50)',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    display: 'block',
    marginBottom: 5,
  };

  const requiredSt: React.CSSProperties = { color: '#EF9A9A' };

  return (
    <div style={{ width: 320, flexShrink: 0 }}>
      <div style={{ ...glass, padding: 24 }}>
        {/* Panel header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {editExpense
              ? <Pencil style={{ width: 15, height: 15, color: '#FF7A10' }} />
              : <Plus style={{ width: 15, height: 15, color: '#FF7A10' }} />}
            <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              {editExpense ? 'Edit Expense' : 'Add Expense'}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ ...ghostBtn, padding: '5px 7px', borderRadius: 8 }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Title */}
          <div>
            <label style={labelSt}>Title <span style={requiredSt}>*</span></label>
            <FocusInput
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Monthly Rent"
              style={{ width: '100%', boxSizing: 'border-box' }}
              disabled={isSubmitting}
            />
          </div>

          {/* Category */}
          <div>
            <label style={labelSt}>Category <span style={requiredSt}>*</span></label>
            <div style={{ position: 'relative' }}>
              <FocusSelect
                name="category"
                value={form.category}
                onChange={handleChange}
                style={{ width: '100%', boxSizing: 'border-box' }}
                disabled={isSubmitting}
              >
                {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </FocusSelect>
              <ChevronDown style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: 'rgba(255,255,255,0.40)', pointerEvents: 'none' }} />
            </div>
          </div>

          {/* Amount */}
          <div>
            <label style={labelSt}>Amount (PKR) <span style={requiredSt}>*</span></label>
            <FocusInput
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0"
              min="0"
              step="0.01"
              style={{ width: '100%', boxSizing: 'border-box' }}
              disabled={isSubmitting}
            />
          </div>

          {/* Date */}
          <div>
            <label style={labelSt}>Date <span style={requiredSt}>*</span></label>
            <FocusInput
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              style={{ width: '100%', boxSizing: 'border-box', colorScheme: 'dark' } as React.CSSProperties}
              disabled={isSubmitting}
            />
          </div>

          {/* Notes */}
          <div>
            <label style={labelSt}>Notes</label>
            <FocusTextarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Optional notes…"
              rows={2}
              style={{ width: '100%', boxSizing: 'border-box' }}
              disabled={isSubmitting}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              ...orangeBtn,
              marginTop: 4,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              padding: '11px 16px',
              opacity: isSubmitting ? 0.5 : 1,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            {isSubmitting ? (
              <><RefreshCw style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> Saving…</>
            ) : editExpense ? (
              <><Pencil style={{ width: 14, height: 14 }} /> Save Changes</>
            ) : (
              <><Plus style={{ width: 14, height: 14 }} /> Add Expense</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

// ─── Expenses Tab ─────────────────────────────────────────────────────────────

const ExpensesTab: React.FC = () => {
  const addNotification = useAppStore((s) => s.addNotification);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const [category, setCategory] = useState('');
  const [showPanel, setShowPanel] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  const fetchExpenses = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getExpenses({
        from: from || undefined,
        to: to || undefined,
        category: category || undefined,
      });
      setExpenses(data);
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Failed to load expenses.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [from, to, category, addNotification]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const openAdd = () => { setEditExpense(null); setShowPanel(true); };
  const openEdit = (exp: Expense) => { setEditExpense(exp); setShowPanel(true); };
  const closePanel = () => { setShowPanel(false); setEditExpense(null); };

  const handleDelete = async (exp: Expense) => {
    setDeletingId(exp.id);
    try {
      await api.deleteExpense(exp.id);
      addNotification('Expense deleted.', 'info');
      fetchExpenses();
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Failed to delete.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div>
      {/* Header + Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24, alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Section label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(198,40,40,0.18)', border: '1px solid rgba(198,40,40,0.30)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <DollarSign style={{ width: 15, height: 15, color: '#EF9A9A' }} />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: 0 }}>Expenses</p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)', margin: 0 }}>
              {expenses.length} record{expenses.length !== 1 ? 's' : ''}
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

          {/* Category filter */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Filter style={{ position: 'absolute', left: 10, width: 13, height: 13, color: 'rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
            <FocusSelect
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ paddingLeft: 32, minWidth: 145 }}
            >
              <option value="">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </FocusSelect>
            <ChevronDown style={{ position: 'absolute', right: 10, width: 13, height: 13, color: 'rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
          </div>

          {/* Refresh */}
          <button
            onClick={fetchExpenses}
            disabled={isLoading}
            style={{ ...ghostBtn, display: 'flex', alignItems: 'center', gap: 5, opacity: isLoading ? 0.5 : 1 }}
          >
            <RefreshCw style={{ width: 13, height: 13, animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
          </button>

          {/* Add Expense */}
          <button
            onClick={openAdd}
            style={{ ...orangeBtn, display: 'flex', alignItems: 'center', gap: 7 }}
          >
            <Plus style={{ width: 14, height: 14 }} /> Add Expense
          </button>
        </div>
      </div>

      {/* Layout: form panel + table */}
      <div style={{ display: 'flex', flexDirection: 'row', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {showPanel && (
          <ExpenseFormPanel editExpense={editExpense} onClose={closePanel} onSaved={fetchExpenses} />
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          {isLoading ? (
            <div style={{ ...glass, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <RefreshCw style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.25)', animation: 'spin 1s linear infinite' }} />
              <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.45)', margin: 0 }}>Loading expenses…</p>
            </div>
          ) : expenses.length === 0 ? (
            <div style={{ ...glass, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
              <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
                <DollarSign style={{ width: 26, height: 26, color: 'rgba(255,255,255,0.20)' }} />
              </div>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.45)', margin: 0 }}>No expenses found</p>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)', margin: 0 }}>Add your first expense record above.</p>
            </div>
          ) : (
            <div style={{ ...glass, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: 'rgba(0,0,0,0.30)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                      <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40">Title</th>
                      <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40" style={{ display: 'table-cell' }}>Category</th>
                      <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40">Date</th>
                      <th className="px-4 py-3 text-right text-[10px] font-extrabold uppercase tracking-wider text-white/40">Amount</th>
                      <th className="px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-wider text-white/40" style={{ display: 'table-cell' }}>Notes</th>
                      <th className="px-4 py-3 text-right text-[10px] font-extrabold uppercase tracking-wider text-white/40">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((exp) => (
                      <tr
                        key={exp.id}
                        style={{
                          borderTop: '1px solid rgba(255,255,255,0.06)',
                          background: hoveredRow === exp.id ? 'rgba(255,255,255,0.05)' : 'transparent',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={() => setHoveredRow(exp.id)}
                        onMouseLeave={() => setHoveredRow(null)}
                      >
                        <td className="px-4 py-3">
                          <span style={{ fontWeight: 600, color: '#fff', fontSize: 13 }}>{exp.title}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span style={categoryBadge(exp.category)}>{exp.category}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Calendar style={{ width: 13, height: 13, color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
                            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>{exp.date}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3" style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#EF9A9A' }}>{formatPKR(exp.amount)}</span>
                        </td>
                        <td className="px-4 py-3" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {exp.notes
                            ? <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)' }}>{exp.notes}</span>
                            : <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.22)' }}>—</span>}
                        </td>
                        <td className="px-4 py-3">
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 7 }}>
                            <button
                              onClick={() => openEdit(exp)}
                              style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.25)', color: '#FF7A10', borderRadius: 8, padding: '6px', cursor: 'pointer' }}
                            >
                              <Pencil style={{ width: 13, height: 13, display: 'block' }} />
                            </button>
                            <button
                              onClick={() => handleDelete(exp)}
                              disabled={deletingId === exp.id}
                              style={{ background: 'rgba(198,40,40,0.15)', border: '1px solid rgba(198,40,40,0.25)', color: '#EF9A9A', borderRadius: 8, padding: '6px', cursor: deletingId === exp.id ? 'not-allowed' : 'pointer', opacity: deletingId === exp.id ? 0.5 : 1 }}
                            >
                              {deletingId === exp.id
                                ? <RefreshCw style={{ width: 13, height: 13, display: 'block', animation: 'spin 1s linear infinite' }} />
                                : <Trash2 style={{ width: 13, height: 13, display: 'block' }} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary footer */}
              <div style={{ background: 'rgba(0,0,0,0.25)', borderTop: '1px solid rgba(255,255,255,0.08)', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Receipt style={{ width: 15, height: 15, color: 'rgba(255,255,255,0.40)' }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.50)' }}>
                    Total Records: <span style={{ color: '#fff' }}>{expenses.length}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.50)' }}>Total Expenses:</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#EF9A9A' }}>{formatPKR(total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── ReportsScreen ────────────────────────────────────────────────────────────

export const ReportsScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('expenses');

  const tabs: { id: TabId; label: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { id: 'expenses', label: 'Expenses', icon: DollarSign },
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
            <h1 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Reports</h1>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)', margin: 0 }}>Expense tracking and monthly summaries</p>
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
        {activeTab === 'expenses' && <ExpensesTab />}
      </div>

      {/* Keyframe for spin animation */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </PageWrapper>
  );
};

export default ReportsScreen;
