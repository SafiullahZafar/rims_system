import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTime } from '../../hooks/useTime';
import { useAppStore } from '../../store/useAppStore';
import { Bell, Menu, Search, ShieldCheck, Compass } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { api, ManagedBusiness } from '../../services/api';
import { resetTenantStores } from '../../store/resetTenantStores';

interface HeaderProps {
  title: string;
  breadcrumb?: string;
  onMenuClick?: () => void;
  onTakeTour?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, breadcrumb, onMenuClick, onTakeTour }) => {
  const navigate = useNavigate();
  const time = useTime();
  const notifications = useAppStore((state) => state.notifications);
  const userName = useAppStore((state) => state.userName);
  const userRoleName = useAppStore((state) => state.userRoleName);
  const isSuperAdmin = useAppStore((state) => state.isSuperAdmin);
  const selectedBusinessId = useAppStore((state) => state.selectedBusinessId);
  const setSelectedBusinessId = useAppStore((state) => state.setSelectedBusinessId);
  const [businesses, setBusinesses] = useState<ManagedBusiness[]>([]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    api.getManagedBusinesses()
      .then((items) => setBusinesses(items.filter((b) => b.is_active)))
      .catch(() => setBusinesses([]));
  }, [isSuperAdmin]);

  const selectBusiness = (value: string) => {
    const businessId = value ? Number(value) : null;
    if (businessId === selectedBusinessId) return;
    resetTenantStores();
    setSelectedBusinessId(businessId);
    if (businessId) navigate('/dashboard');
    else navigate('/super-admin/businesses');
  };

  const formatTime = (d: Date) =>
    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  const formatDate = (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header
      className="h-16 border-b border-white/10 px-6 flex items-center justify-between select-none flex-shrink-0 gap-4 z-20"
      style={{ background: 'rgba(5, 5, 5, 0.55)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
    >
      {/* Left: Mobile Toggle + Breadcrumb & Title */}
      <div className="flex items-center gap-3.5 flex-shrink-0">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 cursor-pointer transition-colors"
            title="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex flex-col">
          {breadcrumb && (
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-white/45">
              {breadcrumb}
            </span>
          )}
          <h2 className="text-base font-black text-white leading-tight tracking-tight">{title}</h2>
        </div>
      </div>

      {/* Center: Global Search Bar */}
      <div className="hidden lg:flex items-center gap-3 flex-1 max-w-xl mx-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search orders, tables, menu dishes, staff..."
            className="w-full rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-white outline-none transition-all"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'rgba(255,122,16,0.75)';
              e.target.style.background = 'rgba(255,255,255,0.14)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(255,255,255,0.15)';
              e.target.style.background = 'rgba(255,255,255,0.08)';
            }}
          />
        </div>
      </div>

      {/* Right: Clock + Status + Notifications + Avatar */}
      <div className="flex items-center gap-3.5 flex-shrink-0">
        {isSuperAdmin && (
          <label className="hidden sm:flex items-center gap-2 text-xs font-semibold text-white/60">
            <span className="sr-only">Selected business workspace</span>
            <select
              value={selectedBusinessId ?? ''}
              onChange={(event) => selectBusiness(event.target.value)}
              className="max-w-48 rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
              style={{
                background: 'rgba(255,255,255,0.10)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: '#fff',
              }}
            >
              <option value="">Choose business</option>
              {businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
        )}

        <button
          type="button"
          onClick={onTakeTour}
          data-tour="take-tour"
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-[#FF7A10] transition-colors sm:px-3"
          style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.30)' }}
          title="Start the guided tour"
        >
          <Compass className="h-4 w-4" />
          <span>Take tour</span>
        </button>

        {/* Live System Status */}
        <div
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-extrabold text-emerald-400"
          style={{ background: 'rgba(46,125,50,0.18)', border: '1px solid rgba(46,125,50,0.30)' }}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>POS Active</span>
        </div>

        {/* Live Clock */}
        <div className="hidden sm:flex flex-col items-end border-l border-white/15 pl-3.5">
          <span className="text-xs font-black text-[#FF7A10] tracking-wider font-mono">
            {formatTime(time)}
          </span>
          <span className="text-[9px] text-white/45 font-bold uppercase tracking-wider">
            {formatDate(time)}
          </span>
        </div>

        {/* Notifications Bell */}
        <button
          className="relative p-2 rounded-xl text-white/60 hover:text-white transition-all cursor-pointer"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
        >
          <Bell className="w-4 h-4" />
          {notifications.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF7A10] rounded-full animate-pulse" />
          )}
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-2.5 pl-1">
          <Avatar name={userName || 'User'} size="md" />
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-extrabold text-white leading-tight">{userName || 'User'}</span>
            <span className="text-[10px] text-white/50 font-bold leading-none">{userRoleName || 'Staff'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
