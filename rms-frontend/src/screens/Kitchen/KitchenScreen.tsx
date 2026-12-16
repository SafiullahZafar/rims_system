import React, { useState, useEffect } from 'react';
import { useKitchenStore } from '../../store/useKitchenStore';
import { useTableStore } from '../../store/useTableStore';
import { useAppStore } from '../../store/useAppStore';
import { useOrderStore } from '../../store/useOrderStore';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { KitchenOrder, KitchenStatus } from '../../types';
import { Clock, ChefHat, CheckCircle, Bell, Trash2 } from 'lucide-react';

const COLUMNS: { status: KitchenStatus; label: string; topColor: string; icon: React.ReactNode }[] = [
  { status: 'new', label: 'New Orders', topColor: 'border-t-[#1565C0]', icon: <Bell className="w-4 h-4 text-[#1565C0]" /> },
  { status: 'cooking', label: 'Cooking', topColor: 'border-t-[#FF7A10]', icon: <ChefHat className="w-4 h-4 text-[#FF7A10]" /> },
  { status: 'ready', label: 'Ready to Serve', topColor: 'border-t-[#2E7D32]', icon: <CheckCircle className="w-4 h-4 text-[#2E7D32]" /> },
];

const ElapsedTimer: React.FC<{ createdAt: Date }> = ({ createdAt }) => {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const calc = () => setElapsed(Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
    calc();
    const id = setInterval(calc, 30000);
    return () => clearInterval(id);
  }, [createdAt]);
  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${elapsed >= 20 ? 'text-[#C62828]' : elapsed >= 10 ? 'text-[#FF7A10]' : 'text-[#555754]'}`}>
      <Clock className="w-3 h-3" /> {elapsed}m
    </span>
  );
};

const KitchenCard: React.FC<{ order: KitchenOrder }> = ({ order }) => {
  const tableNumber = useTableStore((s) => s.tables.find((table) => table.id === order.tableId)?.number ?? order.tableId);
  const updateOrderStatus = useKitchenStore((s) => s.updateOrderStatus);
  const removeOrder = useKitchenStore((s) => s.removeOrder);
  const updateTableStatus = useTableStore((s) => s.updateTableStatus);
  const addNotification = useAppStore((s) => s.addNotification);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAction = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      if (order.status === 'new') {
        await updateOrderStatus(order.id, 'cooking');
        addNotification(`Table ${tableNumber} — now cooking 🍳`, 'info');
      } else if (order.status === 'cooking') {
        await updateOrderStatus(order.id, 'ready');
        addNotification(`Table ${tableNumber} — order READY! 🔔`, 'success');
      } else {
        // Mark served: remove kitchen order + update table status
        await removeOrder(order.id);
        await updateTableStatus(order.tableId, 'served');
        addNotification(`Table ${tableNumber} — served ✅`, 'success');
      }
    } catch (error) {
      addNotification(error instanceof Error ? error.message : 'Could not update this kitchen order.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const actionLabel = order.status === 'new' ? 'Start Cooking' : order.status === 'cooking' ? 'Mark Ready' : 'Mark Served';
  const actionStyle =
    order.status === 'new' ? 'text-[#90CAF9] border-[#90CAF9]/20 hover:bg-[#1565C0]/15' :
    order.status === 'cooking' ? 'text-[#FF7A10] border-[#FF7A10]/20 hover:bg-[rgba(255,122,16,0.12)]' :
    'text-emerald-400 border-emerald-400/20 hover:bg-emerald-500/10';

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-4 flex flex-col gap-3 shadow-[0_8px_32px_rgba(0,0,0,0.30)] hover:border-white/25 hover:bg-white/14 transition-all">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium text-white/40 tracking-widest">#{order.id}</p>
          <p className="text-base font-semibold text-white">{order.tableId ? `Table ${tableNumber}` : 'Takeaway / delivery'}</p>
        </div>
        <div className="flex items-center gap-2">
          <ElapsedTimer createdAt={order.createdAt} />
          <button
            onClick={() => removeOrder(order.id)}
            className="p-1.5 rounded-lg text-[#555754] hover:text-[#C62828] hover:bg-[#C62828]/10 transition-all disabled:opacity-30"
            disabled={isProcessing}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-1.5 py-2 border-y border-white/10">
        {order.items.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-white font-medium">{item.name}</span>
            <span className="text-xs font-semibold text-[#FF7A10] px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,122,16,0.15)' }}>×{item.qty}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-white/40">
        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Est. {order.estimatedMinutes} min</span>
      </div>

      <button
        onClick={handleAction}
        disabled={isProcessing}
        className={`w-full py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wide border transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${actionStyle}`}
      >
        {isProcessing ? 'Processing…' : actionLabel}
      </button>
    </div>
  );
};

export const KitchenScreen: React.FC = () => {
  const isDemo = useAppStore((state) => state.isDemo);
  const isSuperAdmin = useAppStore((state) => state.isSuperAdmin);
  const permissions = useAppStore((state) => state.permissions);
  const fetchTables = useTableStore((state) => state.fetchTables);
  const fetchOrders = useOrderStore((state) => state.fetchOrders);
  const fetchKitchenOrders = useKitchenStore((state) => state.fetchKitchenOrders);
  const orders = useKitchenStore((s) => s.orders);

  useEffect(() => {
    if (isDemo || isSuperAdmin || permissions.includes('kitchen.view')) {
      fetchKitchenOrders();
      fetchTables();
      fetchOrders();
    }
  }, [fetchKitchenOrders, fetchOrders, fetchTables, isDemo, isSuperAdmin, permissions]);

  return (
    <PageWrapper className="h-full overflow-hidden p-6 bg-transparent">
      <div className="h-full grid grid-cols-1 md:grid-cols-3 gap-6">
        {COLUMNS.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.status);
          return (
            <div key={col.status} className="flex flex-col border border-white/12 rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.35)]" style={{ background: 'rgba(5,5,5,0.50)', backdropFilter: 'blur(16px)' }}>
              <div className={`flex items-center justify-between px-5 py-4 border-t-4 ${col.topColor} border-b border-white/10`} style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(8px)' }}>
                <div className="flex items-center gap-2">
                  {col.icon}
                  <span className="font-bold text-sm text-white tracking-tight">{col.label}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white/60" style={{ background: 'rgba(255,255,255,0.10)' }}>
                  {colOrders.length}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {colOrders.length === 0 ? (
                  <div className="flex items-center justify-center h-32 border-2 border-dashed border-white/10 rounded-xl">
                    <p className="text-xs text-white/30 font-medium">No active orders</p>
                  </div>
                ) : (
                  colOrders.map((order) => <KitchenCard key={order.id} order={order} />)
                )}
              </div>
            </div>
          );
        })}
      </div>
    </PageWrapper>
  );
};

export default KitchenScreen;
