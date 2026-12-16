import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumb?: string;
  icon?: LucideIcon;
  primaryAction?: { label: string; onClick: () => void; icon?: LucideIcon; disabled?: boolean };
  secondaryActions?: React.ReactNode;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title, subtitle, breadcrumb, icon: Icon, primaryAction, secondaryActions, children,
}) => {
  const PrimaryIcon = primaryAction?.icon;
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.10)' }}>
      <div className="flex items-center gap-3.5">
        {Icon && (
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-[#FF7A10] flex-shrink-0"
            style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.28)' }}>
            <Icon style={{ width: 22, height: 22 }} />
          </div>
        )}
        <div>
          {breadcrumb && <p className="text-[11px] font-bold text-white/40 uppercase tracking-wider mb-0.5">{breadcrumb}</p>}
          <h1 className="text-xl font-black text-white tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-white/50 font-medium mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
        {secondaryActions}
        {children}
        {primaryAction && (
          <button type="button" onClick={primaryAction.onClick} disabled={primaryAction.disabled}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)', boxShadow: '0 4px 16px rgba(255,122,16,0.35)' }}>
            {PrimaryIcon && <PrimaryIcon className="w-4 h-4" />}
            <span>{primaryAction.label}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
