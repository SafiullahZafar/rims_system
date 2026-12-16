import React, { useState, useEffect } from 'react';
import { useCustomerStore } from '../../store/useCustomerStore';
import { useAppStore } from '../../store/useAppStore';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Customer } from '../../types';
import {
  UserCircle2,
  Phone,
  Mail,
  StickyNote,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Users,
} from 'lucide-react';

// ─────────────────────────────────────────────
// Shared inline style helpers
// ─────────────────────────────────────────────

const glassCard: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 20,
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

const inputFocusStyle: React.CSSProperties = {
  borderColor: 'rgba(255,122,16,0.75)',
  background: 'rgba(255,255,255,0.12)',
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
  padding: '8px 0',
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
  padding: '8px 0',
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

// ─────────────────────────────────────────────
// Focusable Input helper
// ─────────────────────────────────────────────

interface FocusInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  iconRight?: React.ReactNode;
}

const FocusInput: React.FC<FocusInputProps> = ({ iconRight, style, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input
        {...props}
        style={{ ...inputStyle, ...(focused ? inputFocusStyle : {}), ...(iconRight ? { paddingRight: 38 } : {}), ...style }}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
      />
      {iconRight && (
        <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.30)', pointerEvents: 'none', display: 'flex' }}>
          {iconRight}
        </span>
      )}
    </div>
  );
};

interface FocusTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const FocusTextarea: React.FC<FocusTextareaProps> = ({ style, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      {...props}
      style={{ ...inputStyle, resize: 'none', ...(focused ? inputFocusStyle : {}), ...style }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
    />
  );
};

// ─────────────────────────────────────────────
// Customer Form (slide-in right panel)
// ─────────────────────────────────────────────

interface CustomerFormValues {
  name: string;
  phone: string;
  email: string;
  notes: string;
}

const defaultForm: CustomerFormValues = { name: '', phone: '', email: '', notes: '' };

interface CustomerFormPanelProps {
  editCustomer: Customer | null;
  onClose: () => void;
}

const CustomerFormPanel: React.FC<CustomerFormPanelProps> = ({ editCustomer, onClose }) => {
  const createCustomer = useCustomerStore((s) => s.createCustomer);
  const updateCustomer = useCustomerStore((s) => s.updateCustomer);
  const addNotification = useAppStore((s) => s.addNotification);

  const [form, setForm] = useState<CustomerFormValues>(defaultForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editCustomer) {
      setForm({
        name: editCustomer.name,
        phone: editCustomer.phone ?? '',
        email: editCustomer.email ?? '',
        notes: editCustomer.notes ?? '',
      });
    } else {
      setForm(defaultForm);
    }
  }, [editCustomer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      addNotification('Customer name is required.', 'warning');
      return;
    }

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };

    setIsSubmitting(true);
    try {
      if (editCustomer) {
        await updateCustomer(editCustomer.id, payload);
        addNotification(`Customer "${payload.name}" updated successfully.`, 'success');
      } else {
        await createCustomer(payload);
        addNotification(`Customer "${payload.name}" added successfully.`, 'success');
      }
      onClose();
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Operation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: 360, flexShrink: 0 }}>
      <div style={{ ...glassCard, padding: 24 }}>
        {/* Panel header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {editCustomer ? (
              <Pencil size={15} color="#FF7A10" />
            ) : (
              <Plus size={15} color="#FF7A10" />
            )}
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {editCustomer ? 'Edit Customer' : 'New Customer'}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ ...ghostBtn, padding: '6px 8px', borderRadius: 8 }}
          >
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Name */}
          <div>
            <label style={labelStyle}>
              Name <span style={{ color: '#EF9A9A' }}>*</span>
            </label>
            <FocusInput
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Maria Santos"
              disabled={isSubmitting}
              maxLength={100}
            />
          </div>

          {/* Phone */}
          <div>
            <label style={labelStyle}>Phone</label>
            <FocusInput
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. +92 312 345 6789"
              disabled={isSubmitting}
              maxLength={20}
              iconRight={<Phone size={14} />}
            />
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>Email</label>
            <FocusInput
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. maria@example.com"
              disabled={isSubmitting}
              iconRight={<Mail size={14} />}
            />
          </div>

          {/* Notes */}
          <div>
            <label style={labelStyle}>Notes</label>
            <FocusTextarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Allergies, preferences…"
              rows={3}
              disabled={isSubmitting}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{ ...orangeBtn, marginTop: 4, opacity: isSubmitting ? 0.5 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
          >
            {isSubmitting ? (
              <>
                <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                Saving…
              </>
            ) : editCustomer ? (
              <>
                <Pencil size={14} />
                Save Changes
              </>
            ) : (
              <>
                <Plus size={14} />
                Add Customer
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Customer Card
// ─────────────────────────────────────────────

interface CustomerCardProps {
  customer: Customer;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  isDeleting: boolean;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onEdit, onDelete, isDeleting }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...glassCard,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        transition: 'background 0.2s',
        background: hovered ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.08)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'rgba(255,122,16,0.15)',
            border: '1px solid rgba(255,122,16,0.28)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <UserCircle2 size={20} color="#FF7A10" />
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {customer.name}
            </p>
            {customer.phone && (
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)', margin: '3px 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Phone size={11} style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{customer.phone}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Details */}
      {(customer.email || customer.notes) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {customer.email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'rgba(255,255,255,0.50)' }}>
              <Mail size={13} style={{ flexShrink: 0, color: 'rgba(255,255,255,0.30)' }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{customer.email}</span>
            </div>
          )}
          {customer.notes && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, color: 'rgba(255,255,255,0.50)' }}>
              <StickyNote size={13} style={{ flexShrink: 0, color: 'rgba(255,255,255,0.30)', marginTop: 1 }} />
              <span style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{customer.notes}</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <button
          onClick={() => onEdit(customer)}
          style={orangeAction}
        >
          <Pencil size={13} />
          Edit
        </button>
        <button
          onClick={() => onDelete(customer)}
          disabled={isDeleting}
          style={{ ...redAction, opacity: isDeleting ? 0.4 : 1, cursor: isDeleting ? 'not-allowed' : 'pointer' }}
        >
          {isDeleting ? (
            <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
          ) : (
            <Trash2 size={13} />
          )}
          Delete
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Main Screen
// ─────────────────────────────────────────────

export const CustomersScreen: React.FC = () => {
  const customers = useCustomerStore((s) => s.customers);
  const isLoading = useCustomerStore((s) => s.isLoading);
  const fetchCustomers = useCustomerStore((s) => s.fetchCustomers);
  const deleteCustomer = useCustomerStore((s) => s.deleteCustomer);
  const addNotification = useAppStore((s) => s.addNotification);

  const [showPanel, setShowPanel] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openAdd = () => {
    setEditCustomer(null);
    setShowPanel(true);
  };

  const openEdit = (customer: Customer) => {
    setEditCustomer(customer);
    setShowPanel(true);
  };

  const closePanel = () => {
    setShowPanel(false);
    setEditCustomer(null);
  };

  const handleDelete = async (customer: Customer) => {
    setDeletingId(customer.id);
    try {
      await deleteCustomer(customer.id);
      addNotification(`Customer "${customer.name}" deleted.`, 'info');
    } catch (err) {
      addNotification(err instanceof Error ? err.message : 'Failed to delete customer.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <PageWrapper className="h-full overflow-y-auto p-6 pb-24 md:pb-6 no-scrollbar bg-transparent">

      {/* ── PAGE HEADER ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'rgba(255,122,16,0.15)',
            border: '1px solid rgba(255,122,16,0.28)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Users size={20} color="#FF7A10" />
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 600, color: '#fff', margin: 0, letterSpacing: '-0.01em' }}>Customers</h1>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)', margin: '2px 0 0' }}>
              {customers.length} customer{customers.length !== 1 ? 's' : ''} in your CRM
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => fetchCustomers()}
            disabled={isLoading}
            style={{ ...ghostBtn, opacity: isLoading ? 0.5 : 1, cursor: isLoading ? 'not-allowed' : 'pointer' }}
          >
            <RefreshCw size={13} style={isLoading ? { animation: 'spin 1s linear infinite' } : {}} />
            <span>Refresh</span>
          </button>

          <button
            onClick={openAdd}
            style={{ ...orangeBtn, width: 'auto', padding: '8px 18px' }}
          >
            <Plus size={15} />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* ── TWO-COLUMN LAYOUT ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}
        className="lg:flex-row">

        {/* ── LEFT: FORM PANEL ── */}
        {showPanel && (
          <CustomerFormPanel
            editCustomer={editCustomer}
            onClose={closePanel}
          />
        )}

        {/* ── RIGHT: CUSTOMER GRID ── */}
        <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
          {/* Loading state */}
          {isLoading && customers.length === 0 && (
            <div style={{ ...glassCard, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <RefreshCw size={28} style={{ color: 'rgba(255,255,255,0.25)', animation: 'spin 1s linear infinite' }} />
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.50)', margin: 0 }}>Loading customers…</p>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && customers.length === 0 && (
            <div style={{ ...glassCard, padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center' }}>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.10)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4,
              }}>
                <Users size={28} color="rgba(255,255,255,0.25)" />
              </div>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.50)', margin: 0, fontWeight: 500 }}>No customers yet</p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0, maxWidth: 240 }}>
                Click "Add Customer" to start building your CRM.
              </p>
            </div>
          )}

          {/* Customer cards grid */}
          {customers.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {customers.map((customer) => (
                <CustomerCard
                  key={customer.id}
                  customer={customer}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  isDeleting={deletingId === customer.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default CustomersScreen;
