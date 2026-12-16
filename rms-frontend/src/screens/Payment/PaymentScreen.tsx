import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrderStore } from '../../store/useOrderStore';
import { useAppStore } from '../../store/useAppStore';
import { useTableStore } from '../../store/useTableStore';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { ArrowLeft, CreditCard, Banknote, Wallet, Check, User, Receipt, ChefHat, ArrowDownUp } from 'lucide-react';
import { gsap } from 'gsap';

type PaymentMethod = 'cash' | 'card' | 'digital';

const glass: React.CSSProperties = { background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)' };
const deepPanel: React.CSSProperties = { background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.10)' };

export const PaymentScreen: React.FC = () => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [amountPaid, setAmountPaid] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  const { tableId } = useOrderStore();
  const navigate = useNavigate();
  const addNotification = useAppStore((s) => s.addNotification);
  const updateTableStatus = useTableStore((s) => s.updateTableStatus);
  const tables = useTableStore((s) => s.tables) || [];
  const tableData = tables.find((t) => t.id === tableId);
  const tableDisplayCode = tableData ? `${tableData.section}${tableData.number ?? tableData.id}` : '—';

  const total = tableData?.amount ?? 0;
  const tax = Number((total / 1.1 * 0.1).toFixed(2));
  const subtotal = Number((total - tax).toFixed(2));
  const paidAmount = parseFloat(amountPaid) || 0;
  const changeAmount = paidAmount - total;
  const isValidPayment = paidAmount >= total;

  useEffect(() => {
    if (showSuccessModal && modalRef.current) {
      gsap.fromTo(modalRef.current, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.5)', clearProps: 'transform' });
    }
  }, [showSuccessModal]);

  const paymentOptions: { id: PaymentMethod; label: string; description: string; icon: React.ReactNode }[] = [
    { id: 'cash',    label: 'Cash',               description: 'Pay at the counter',     icon: <Banknote className="w-5 h-5" /> },
    { id: 'card',    label: 'Credit / Debit Card', description: 'Visa, Mastercard, etc.', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'digital', label: 'Digital Wallet',      description: 'Apple Pay, Google Pay',  icon: <Wallet className="w-5 h-5" /> },
  ];

  const quickAmounts = [...new Set([
    Math.ceil(total), Math.ceil(total / 10) * 10,
    Math.ceil(total / 50) * 50, Math.ceil(total / 100) * 100,
  ])];

  const handleConfirmOrder = async () => {
    if (!total || total <= 0) { addNotification('No order found for this table!', 'error'); return; }
    if (paymentMethod === 'cash' && !isValidPayment) { addNotification('Please enter valid payment amount!', 'error'); return; }
    if (tableId !== null) await updateTableStatus(tableId, 'available');
    setShowSuccessModal(true);
    addNotification(`Payment confirmed for Table ${tableDisplayCode}!`, 'success');
    setTimeout(() => { setShowSuccessModal(false); navigate('/tables'); }, 2800);
  };

  return (
    <PageWrapper className="h-screen w-full flex flex-col lg:flex-row overflow-hidden bg-transparent font-sans select-none pb-[84px] lg:pb-0">

      {/* LEFT — Order Summary */}
      <div className="w-full lg:w-80 xl:w-96 flex-shrink-0 flex flex-col h-[40vh] lg:h-full max-h-[40vh] lg:max-h-full overflow-hidden"
        style={{ ...deepPanel, borderRight: '1px solid rgba(255,255,255,0.10)', borderRadius: 0 }}>
        <div className="p-4 lg:p-5 flex items-center gap-3 flex-shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)' }}>
          <button onClick={() => navigate('/tables')} className="p-2 rounded-xl text-white/60 hover:text-white transition-all active:scale-90"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base lg:text-lg font-bold text-white tracking-tight">Order Summary</h1>
            <p className="text-[11px] text-white/40 mt-0.5">Table {tableDisplayCode} · Dine In</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 gap-3">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.28)' }}>
            <ChefHat className="w-7 h-7 text-[#FF7A10]" />
          </div>
          <p className="text-sm font-bold text-white text-center">Order sent to kitchen</p>
          <p className="text-xs text-white/45 text-center leading-relaxed">Food has been prepared. Collect payment to complete the order.</p>
          {tableData?.orderId && (
            <div className="px-4 py-2 mt-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <p className="text-[10px] text-white/40 text-center">Order ID</p>
              <p className="text-xs font-bold text-white font-mono text-center">{tableData.orderId}</p>
            </div>
          )}
        </div>

        <div className="hidden lg:block p-4 lg:p-5 space-y-2 flex-shrink-0"
          style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)' }}>
          {[['Subtotal', `PKR ${subtotal.toFixed(2)}`], ['Tax (10%)', `PKR ${tax.toFixed(2)}`]].map(([l, v]) => (
            <div key={l} className="flex justify-between text-xs">
              <span className="text-white/45">{l}</span>
              <span className="text-white font-semibold">{v}</span>
            </div>
          ))}
          <div className="flex justify-between text-sm font-bold pt-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <span className="text-white">Total</span>
            <span className="text-[#FF7A10] text-base font-extrabold">PKR {total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* RIGHT — Payment Options */}
      <div className="flex-1 flex flex-col h-[60vh] lg:h-full max-h-[60vh] lg:max-h-full overflow-hidden bg-transparent">
        <div className="p-4 lg:p-6 flex-shrink-0" style={{ ...deepPanel, borderRadius: 0, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <h2 className="text-base lg:text-lg font-bold text-white tracking-tight">Select Payment Method</h2>
          <p className="text-xs text-white/45 mt-1">Choose how the customer would like to pay</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 pb-24 lg:pb-6 no-scrollbar">
          {/* Payment method buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-3">
            {paymentOptions.map((opt) => {
              const isSel = paymentMethod === opt.id;
              return (
                <button key={opt.id} onClick={() => setPaymentMethod(opt.id)}
                  className="w-full flex items-center gap-4 p-4 lg:p-5 rounded-2xl text-left transition-all active:scale-[0.99]"
                  style={isSel
                    ? { background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.50)', backdropFilter: 'blur(12px)' }
                    : { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)' }}
                  onMouseEnter={(e) => !isSel && ((e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,122,16,0.35)')}
                  onMouseLeave={(e) => !isSel && ((e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.12)')}>
                  <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${isSel ? 'bg-[#FF7A10] text-white' : 'text-white/60'}`}
                    style={isSel ? {} : { background: 'rgba(255,255,255,0.10)' }}>
                    {opt.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold transition-colors ${isSel ? 'text-white' : 'text-white/70'}`}>{opt.label}</p>
                    <p className="text-[11px] text-white/35 mt-0.5">{opt.description}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSel ? 'border-[#FF7A10]' : 'border-white/20'}`}>
                    {isSel && <div className="w-2.5 h-2.5 rounded-full bg-[#FF7A10]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cash calculator */}
          {paymentMethod === 'cash' && (
            <div className="rounded-2xl p-5 space-y-4" style={glass}>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[#FF7A10]"
                  style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.25)' }}>
                  <Banknote className="w-4 h-4" />
                </div>
                <p className="text-sm font-bold text-white">Cash Payment Calculator</p>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/45 mb-2 block">Amount Paid by Customer</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 font-bold text-sm">PKR</span>
                  <input type="number" step="0.01" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} placeholder="0.00"
                    className="w-full pl-14 pr-4 py-3.5 rounded-xl text-white placeholder:text-white/25 outline-none text-lg font-bold"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
                    onFocus={(e) => { e.target.style.borderColor = 'rgba(255,122,16,0.75)'; e.target.style.background = 'rgba(255,255,255,0.12)'; }}
                    onBlur={(e)  => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(255,255,255,0.08)'; }} />
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/45 mb-2">Quick Select</p>
                <div className="grid grid-cols-4 gap-2">
                  {quickAmounts.map((amt) => (
                    <button key={amt} onClick={() => setAmountPaid(amt.toFixed(2))}
                      className="rounded-lg py-2.5 text-xs font-bold text-white/70 hover:text-white transition-all active:scale-95"
                      style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,122,16,0.40)')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.12)')}>
                      PKR {amt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                {[['Bill Total', `PKR ${total.toFixed(2)}`], ['Amount Paid', paidAmount > 0 ? `PKR ${paidAmount.toFixed(2)}` : '—']].map(([l, v]) => (
                  <div key={l} className="flex justify-between text-sm">
                    <span className="text-white/45">{l}</span>
                    <span className="font-bold text-white">{v}</span>
                  </div>
                ))}
                <div className={`flex items-center justify-between text-base font-bold pt-2 ${changeAmount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
                  style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <span className="flex items-center gap-2"><ArrowDownUp className="w-4 h-4" />Change to Return</span>
                  <span className="text-lg">{paidAmount > 0 ? changeAmount >= 0 ? `PKR ${changeAmount.toFixed(2)}` : `-PKR ${Math.abs(changeAmount).toFixed(2)}` : '—'}</span>
                </div>
              </div>
              {paidAmount > 0 && !isValidPayment && (
                <div className="rounded-lg p-3 flex items-start gap-2" style={{ background: 'rgba(198,40,40,0.18)', border: '1px solid rgba(198,40,40,0.28)' }}>
                  <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-red-400 font-bold text-xs" style={{ background: 'rgba(198,40,40,0.25)' }}>!</span>
                  <p className="text-xs text-red-300 leading-relaxed">Insufficient amount! Needs at least <strong>PKR {total.toFixed(2)}</strong></p>
                </div>
              )}
              {isValidPayment && paidAmount > 0 && (
                <div className="rounded-lg p-3 flex items-start gap-2" style={{ background: 'rgba(46,125,50,0.18)', border: '1px solid rgba(46,125,50,0.28)' }}>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: 'rgba(46,125,50,0.25)' }}>
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <p className="text-xs text-emerald-300 leading-relaxed">Payment verified! Ready to confirm.</p>
                </div>
              )}
            </div>
          )}

          {/* Order info */}
          <div className="rounded-2xl p-4 space-y-3" style={glass}>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">Order Info</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-4">
              {[
                { icon: <Receipt className="w-4 h-4" />, label: 'Table',   value: tableDisplayCode },
                { icon: <User className="w-4 h-4" />,    label: 'Order',   value: tableData?.orderId ?? '—', mono: true },
                { icon: <ChefHat className="w-4 h-4" />, label: 'Kitchen', value: 'Ready to serve', accent: true },
                { icon: <CreditCard className="w-4 h-4" />, label: 'Payment', value: paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1) },
              ].map((info) => (
                <div key={info.label} className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.10)' }}>{info.icon}</div>
                  <div>
                    <p className="text-[10px] text-white/35">{info.label}</p>
                    <p className={`text-xs font-bold ${info.accent ? 'text-emerald-400' : 'text-white'} ${info.mono ? 'font-mono' : ''}`}>{info.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Confirm button */}
        <div className="fixed bottom-0 left-0 right-0 lg:relative lg:bottom-auto lg:left-auto lg:right-auto p-4 lg:p-6 flex-shrink-0 z-40"
          style={{ background: 'rgba(0,0,0,0.60)', backdropFilter: 'blur(16px)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button onClick={handleConfirmOrder} disabled={paymentMethod === 'cash' && !isValidPayment}
            className="w-full rounded-2xl py-4 px-6 flex items-center justify-between font-bold text-sm lg:text-base transition-all active:scale-[0.98]"
            style={paymentMethod === 'cash' && !isValidPayment
              ? { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.35)', border: '1px solid rgba(255,255,255,0.10)' }
              : { background: 'linear-gradient(135deg,#FF7A10,#E86000)', color: '#fff', boxShadow: '0 6px 24px rgba(255,122,16,0.40)' }}>
            <span>PKR {total.toFixed(2)}</span>
            <span>{paymentMethod === 'cash' && !isValidPayment ? 'Enter Payment Amount' : 'Confirm Payment →'}</span>
          </button>
        </div>
      </div>

      {/* Success modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-black/70 backdrop-blur-sm">
          <div ref={modalRef} className="max-w-sm w-full text-center flex flex-col items-center gap-5 p-6 lg:p-8"
            style={{ background: 'rgba(5,5,5,0.90)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 24, boxShadow: '0 24px 64px rgba(0,0,0,0.60)' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center animate-pulse"
              style={{ background: 'rgba(46,125,50,0.22)', border: '1px solid rgba(46,125,50,0.35)' }}>
              <Check className="w-8 h-8 text-emerald-400 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Payment Complete!</h3>
              <p className="text-xs text-white/45 mt-2 leading-relaxed">Table cleared · Receipt recorded</p>
            </div>
            <div className="rounded-2xl p-4 w-full space-y-2" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}>
              {[['Table', tableDisplayCode], ['Payment', paymentMethod], ...(paymentMethod === 'cash' && paidAmount > 0 ? [['Amount Paid', `PKR ${paidAmount.toFixed(2)}`], ['Change', `PKR ${changeAmount.toFixed(2)}`]] : []), ['Total Charged', `PKR ${total.toFixed(2)}`], ['Table Status', 'Now Available ✓']].map(([l, v]) => (
                <div key={l} className="flex justify-between text-xs">
                  <span className="text-white/40 capitalize">{l}</span>
                  <span className={`font-bold ${l === 'Total Charged' ? 'text-[#FF7A10]' : l === 'Table Status' ? 'text-emerald-400' : 'text-white'}`}>{v}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-white/30 animate-bounce">Returning to floor map…</p>
          </div>
        </div>
      )}
    </PageWrapper>
  );
};

export default PaymentScreen;
