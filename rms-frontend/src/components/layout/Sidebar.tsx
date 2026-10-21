import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useKitchenStore } from '../../store/useKitchenStore';
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Command,
} from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ROUTES_CONFIG, ROUTE_SECTIONS, hasPermission } from '../../constants/routesConfig';
import { api } from '../../services/api';
import { useToast } from '../../hooks/useToast';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const activePath = location.pathname;

  const permissions = useAppStore((state) => state.permissions);
  const userName = useAppStore((state) => state.userName);
  const userRoleName = useAppStore((state) => state.userRoleName);
  const logout = useAppStore((state) => state.logout);
  const toast = useToast();

  const kitchenOrdersCount = useKitchenStore((state) =>
    state.orders.filter((o) => o.status !== 'ready').length
  );

  // Group accessible routes by section
  const accessibleRoutes = ROUTES_CONFIG.filter((item) =>
    hasPermission(permissions, item.permission, item.path)
  );

  return (
    <aside
      className={twMerge(
        clsx(
          'h-full bg-white/20 backdrop-blur-md border-r border-white/40 flex flex-col transition-all duration-300 z-30 relative select-none shadow-[4px_0_24px_rgba(0,0,0,0.08)] overflow-hidden',
          { 'w-64': !collapsed, 'w-[76px]': collapsed }
        )
      )}
    >
      {/* Brand Header with Hover Stretch / Compress Toggle - Exactly aligned with Top Bar (h-16) */}
      <div className={twMerge(clsx('h-16 flex items-center border-b border-white/40 flex-shrink-0 bg-white/15 backdrop-blur-xs', { 'px-4 justify-between': !collapsed, 'px-3 justify-center': collapsed }))}>
        {collapsed ? (
          <button
            onClick={onToggle}
            className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF7A10] to-[#E86000] text-white flex items-center justify-center flex-shrink-0 shadow-md transition-all duration-200 cursor-pointer group relative hover:scale-105"
            title="Expand Sidebar (Stretch)"
          >
            <Command className="w-5 h-5 text-white group-hover:hidden transition-all" />
            <PanelLeftOpen className="w-5 h-5 text-white hidden group-hover:block transition-all" />
          </button>
        ) : (
          <>
            <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF7A10] to-[#E86000] flex items-center justify-center flex-shrink-0 shadow-md relative">
                <Command className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-black text-lg text-[#1F221D] tracking-tight whitespace-nowrap">
                  Aura<span className="text-[#FF7A10]">POS</span>
                </span>
                <span className="text-[10px] font-extrabold text-[#4D524A] tracking-wider uppercase -mt-1">
                  Hospitality Suite
                </span>
              </div>
            </div>

            <button
              onClick={onToggle}
              className="p-1.5 rounded-xl bg-white/60 border border-white/60 text-[#4D524A] hover:text-[#FF7A10] hover:bg-[#FFF2E8] hover:border-[#FF7A10]/40 transition-all cursor-pointer flex-shrink-0 shadow-xs"
              title="Collapse Sidebar (Compress)"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Grouped Navigation Links */}
      <nav className="flex-1 px-3 py-3 flex flex-col gap-1 overflow-y-auto no-scrollbar">
        {ROUTE_SECTIONS.map((section) => {
          const sectionItems = accessibleRoutes.filter((r) => r.section === section && !r.hideInSidebar);
          if (sectionItems.length === 0) return null;

          return (
            <div key={section} className="flex flex-col gap-0.5 mb-2">
              {!collapsed && (
                <div className="px-3 pt-2 pb-1 text-[10px] font-extrabold text-[#2A2E28] uppercase tracking-wider">
                  {section}
                </div>
              )}

              {sectionItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activePath === item.path ||
                  (activePath === '/' && item.path === '/dashboard') ||
                  (item.path === '/employees' && activePath.startsWith('/employees'));

                const badge = item.badgeKey === 'kitchen' && kitchenOrdersCount > 0 ? kitchenOrdersCount : null;

                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={twMerge(
                      clsx(
                        'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group relative cursor-pointer',
                        {
                          // Standard Active
                          'bg-gradient-to-r from-[#FF7A10] to-[#E86000] text-white shadow-md font-bold': isActive && !item.isSpecial,
                          // Standard Inactive
                          'text-[#2D312A] hover:text-[#1F221D] hover:bg-white/70 backdrop-blur-xs': !isActive && !item.isSpecial,
                          // Special Active (e.g. New Order)
                          'bg-gradient-to-r from-[#FF7A10] to-[#E86000] text-white font-bold shadow-md': item.isSpecial && isActive,
                          // Special Inactive
                          'bg-[#FFF2E8]/80 text-[#FF7A10] border border-[#FF7A10]/30 hover:bg-[#FFE6D5] font-bold shadow-xs':
                            item.isSpecial && !isActive,
                        }
                      )
                    )}
                  >
                    <Icon className="w-4.5 h-4.5 flex-shrink-0" style={{ width: 18, height: 18 }} />

                    {!collapsed && (
                      <span className="flex-1 text-left whitespace-nowrap truncate">{item.label}</span>
                    )}

                    {/* Tooltip when collapsed */}
                    {collapsed && (
                      <div className="absolute left-[80px] bg-[#1F221D] text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap shadow-lg">
                        {item.label}
                      </div>
                    )}

                    {/* Badge */}
                    {badge ? (
                      <span
                        className={twMerge(
                          clsx(
                            'text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1',
                            isActive ? 'bg-white text-[#FF7A10]' : 'bg-[#FF7A10] text-white',
                            collapsed && 'absolute top-1.5 right-1.5'
                          )
                        )}
                      >
                        {badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer Profile & Collapse Toggle */}
      <div className="px-3 py-3 border-t border-white/40 flex flex-col gap-2.5 flex-shrink-0 bg-white/20 backdrop-blur-md">
        <div className="flex items-center gap-2.5 px-1 overflow-hidden">
          <Avatar name={userName || 'User'} size="md" />
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-[#1F221D] truncate">{userName || 'User'}</span>
              <span className="text-[11px] text-[#4D524A] font-medium truncate">{userRoleName || 'Staff'}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 relative">
          <button
            onClick={async () => {
              try {
                await api.logout();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : 'Could not revoke the session token.');
              } finally {
                logout();
                navigate('/login', { replace: true });
              }
            }}
            className="w-full flex items-center justify-center p-2 rounded-xl text-[#C62828] bg-[#C62828]/10 border border-[#C62828]/20 hover:bg-[#C62828]/20 transition-all cursor-pointer gap-2 text-xs font-bold uppercase tracking-wider"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
