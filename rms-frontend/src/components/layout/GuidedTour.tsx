import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Compass, X } from 'lucide-react';
import { hasPermission } from '../../constants/routesConfig';
import { useAppStore } from '../../store/useAppStore';

interface TourStep {
  path: string;
  title: string;
  description: string;
  tip: string;
  permission: string;
}

const BUSINESS_STEPS: TourStep[] = [
  { path: '/dashboard', title: 'Your workspace overview', description: 'Start here for sales, order activity, kitchen progress, and table occupancy for this business.', tip: 'New owner accounts start empty. Demo workspaces show their own sample data.', permission: 'dashboard.view' },
  { path: '/tables', title: 'Choose a table', description: "Check each table's section, seats, and live status. Open a free table to begin a dine-in order.", tip: 'Table status updates as orders move through the workflow.', permission: 'tables.view' },
  { path: '/order', title: 'Create an order', description: 'Choose menu items, adjust quantities, review the total, then send the order to the kitchen.', tip: 'Select a table first for dine-in orders. Takeaway and delivery orders do not need a table.', permission: 'orders.create' },
  { path: '/kitchen', title: 'Prepare and serve', description: 'The kitchen board groups tickets into New, Cooking, and Ready. Move each ticket forward as the team works.', tip: 'Mark a ready ticket as served after it reaches the guest.', permission: 'kitchen.view' },
  { path: '/payment', title: 'Take payment', description: 'Select the occupied table, review the bill, choose a payment method, and confirm checkout.', tip: 'Completing checkout frees the table for its next guests.', permission: 'payments.process' },
  { path: '/reservations', title: 'Manage reservations', description: 'Choose a customer and available table, enter the booking time, and track or cancel reservations here.', tip: 'A reservation keeps the selected table visible to the floor team.', permission: 'reservations.manage' },
  { path: '/services', title: 'Manage the menu', description: 'Add and update dishes, categories, prices, descriptions, and availability for order taking.', tip: 'Unavailable items should be turned off so staff cannot add them to new orders.', permission: 'menu.manage' },
  { path: '/customers', title: 'Keep customer records', description: 'Create and maintain customer contact details so reservations and service records stay organized.', tip: 'Customer records belong only to this business workspace.', permission: 'customers.view' },
  { path: '/supplies', title: 'Track inventory', description: 'Record stock levels, suppliers, and stock movements to keep the team informed about supplies.', tip: 'Use stock logs to record purchases and usage over time.', permission: 'supplies.view' },
  { path: '/employees', title: 'Manage your team', description: 'Review staff accounts, roles, and active status. Use Create Employee to add someone to this business.', tip: 'Give each employee only the role access needed for their work.', permission: 'employees.view' },
  { path: '/employees/new', title: 'Create an employee account', description: "Enter the employee's details, set their sign-in information, and assign a role for this workspace.", tip: "Share the new employee's login details with them securely.", permission: 'employees.create' },
  { path: '/attendance', title: 'Review attendance', description: 'Record and review employee clock-in and clock-out activity for the business.', tip: 'Attendance records are scoped to this business.', permission: 'attendance.view' },
  { path: '/geofencing', title: 'Configure location controls', description: 'Review the geofence settings used to check staff attendance locations.', tip: 'Confirm the location and radius match the business site.', permission: 'geofencing.view' },
  { path: '/reports', title: 'Review reports and expenses', description: 'Record business expenses and review financial summaries for the selected period.', tip: 'Use consistent dates and categories to make reports easier to compare.', permission: 'reports.view' },
  { path: '/history', title: 'Find past activity', description: 'Search historical orders and customer activity when you need to look up a previous transaction.', tip: 'Use the date and status filters to narrow the results.', permission: 'history.view' },
  { path: '/roles-access', title: 'Control staff permissions', description: 'Create roles and choose which operational areas employees assigned to each role can access.', tip: 'The business owner controls business roles. Super-admin controls stay separate.', permission: 'roles.manage' },
  { path: '/table-management', title: 'Set up the floor', description: 'Create or remove tables and organize them by section and seat count.', tip: 'Set up the floor before the team begins taking dine-in orders.', permission: 'table_setup.manage' },
  { path: '/settings/business', title: 'Update business settings', description: 'Review the profile and configuration for this business workspace.', tip: 'Changes here apply to this business only.', permission: 'business_settings.manage' },
];

const SUPER_ADMIN_STEPS: TourStep[] = [
  { path: '/super-admin/businesses', title: 'Manage business accounts', description: 'Create owner accounts, provide their sign-in details, enable or disable a workspace, and control its module access.', tip: "Each owner's operational data belongs to their own business.", permission: 'super_admin' },
  { path: '/super-admin/demo-activity', title: 'Review demo activity', description: 'See demo visitors, when they started, their latest activity, and the request log for each visitor.', tip: 'Demo activity is separate from owner business activity.', permission: 'super_admin' },
];

interface GuidedTourProps {
  onClose: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const permissions = useAppStore((state) => state.permissions);
  const isSuperAdmin = useAppStore((state) => state.isSuperAdmin);
  const selectedBusinessId = useAppStore((state) => state.selectedBusinessId);

  const steps = useMemo(() => (
    isSuperAdmin
      ? [...(selectedBusinessId ? BUSINESS_STEPS : []), ...SUPER_ADMIN_STEPS]
      : BUSINESS_STEPS
  ).filter((step) => hasPermission(permissions, step.permission, step.path)), [isSuperAdmin, permissions, selectedBusinessId]);

  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const step = steps[stepIndex];

  useEffect(() => {
    if (step && location.pathname !== step.path) navigate(step.path);
  }, [location.pathname, navigate, step]);

  useEffect(() => {
    if (!step || location.pathname !== step.path) return;
    let frame = 0;
    const updateTarget = () => {
      const target = document.querySelector('main');
      if (!target) return;
      target.scrollIntoView({ block: 'nearest' });
      setTargetRect(target.getBoundingClientRect());
    };
    frame = window.requestAnimationFrame(updateTarget);
    window.addEventListener('resize', updateTarget);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('resize', updateTarget); };
  }, [location.pathname, step]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setStepIndex((i) => Math.min(i + 1, steps.length - 1));
      if (event.key === 'ArrowLeft') setStepIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, steps.length]);

  const popupStyle: React.CSSProperties = {
    background: 'rgba(5, 5, 5, 0.85)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 24,
    boxShadow: '0 24px 64px rgba(0,0,0,0.60)',
  };

  if (!step || steps.length === 0) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
        <div style={popupStyle} className="w-full max-w-sm p-6">
          <div className="flex justify-end mb-3">
            <button onClick={onClose} className="p-1.5 rounded-lg text-white/50 hover:text-white" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="font-bold text-white">No tour steps available for your account.</p>
          <p className="mt-2 text-sm text-white/50">Ask your administrator to grant access to the modules you need.</p>
        </div>
      </div>
    );
  }

  const bounds = targetRect ?? new DOMRect(0, 64, window.innerWidth, window.innerHeight - 64);
  const top = Math.max(64, bounds.top);
  const left = Math.max(0, bounds.left);
  const right = Math.max(0, window.innerWidth - bounds.right);
  const bottom = Math.max(0, window.innerHeight - bounds.bottom);
  const progress = ((stepIndex + 1) / steps.length) * 100;

  return (
    <div className="fixed inset-0 z-[90]" aria-label="Guided product tour">
      {/* Dark vignette panels around highlighted area */}
      <div className="fixed left-0 right-0 top-0 z-[90] bg-black/70" style={{ height: top }} />
      <div className="fixed left-0 z-[90] bg-black/70" style={{ top, width: left, height: Math.max(0, bounds.height) }} />
      <div className="fixed right-0 z-[90] bg-black/70" style={{ top, width: right, height: Math.max(0, bounds.height) }} />
      <div className="fixed left-0 right-0 bottom-0 z-[90] bg-black/70" style={{ height: bottom }} />

      {/* Orange highlight ring */}
      <div
        className="fixed z-[91] rounded-xl pointer-events-none"
        style={{
          top: bounds.top, left: bounds.left, width: bounds.width, height: bounds.height,
          border: '2px solid #FF7A10',
          boxShadow: '0 0 0 3px rgba(255,255,255,0.15), 0 0 32px rgba(255,122,16,0.30)',
        }}
        aria-hidden="true"
      />

      {/* Tour popup card */}
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="guided-tour-title"
        style={popupStyle}
        className="fixed z-[100] bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 w-[min(92vw,34rem)] max-h-[68vh] overflow-y-auto p-5 sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.30)' }}>
              <Compass className="h-5 w-5 text-[#FF7A10]" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A10]">
                Guided tour · Step {stepIndex + 1} of {steps.length}
              </p>
              <h2 id="guided-tour-title" className="mt-0.5 text-lg font-black text-white">{step.title}</h2>
            </div>
          </div>
          <button onClick={onClose} aria-label="Exit tour"
            className="rounded-lg p-2 text-white/40 hover:text-white transition-colors flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.08)' }}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Description */}
        <p className="mt-4 text-sm leading-6 text-white/70">{step.description}</p>

        {/* Tip box */}
        <div className="mt-3 rounded-xl px-3.5 py-3 text-xs leading-5 text-white/60" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}>
          <span className="font-bold text-white/80">Tip: </span>{step.tip}
        </div>

        {/* Progress bar */}
        <div className="mt-5 h-1.5 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.10)' }}>
          <div className="h-full rounded-full bg-[#FF7A10] transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>

        {/* Navigation buttons */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button onClick={onClose} className="text-sm font-semibold text-white/40 hover:text-red-400 transition-colors">
            Cancel
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-30 text-white"
              style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)' }}
              onMouseEnter={(e) => stepIndex !== 0 && ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.18)')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)')}>
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {stepIndex < steps.length - 1 ? (
              <button
                onClick={() => setStepIndex((i) => i + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #FF7A10, #E86000)', boxShadow: '0 4px 16px rgba(255,122,16,0.40)' }}>
                Next <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #FF7A10, #E86000)', boxShadow: '0 4px 16px rgba(255,122,16,0.40)' }}>
                Finish <Check className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default GuidedTour;
