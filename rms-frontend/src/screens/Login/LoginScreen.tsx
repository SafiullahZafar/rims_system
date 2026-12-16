import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { resetTenantStores } from '../../store/resetTenantStores';
import { useAuthStore } from '../../store/useAuthStore';
import { useToast } from '../../hooks/useToast';
import {
  Command,
  ShieldCheck,
  UserCheck,
  MapPin,
  Sparkles,
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  Delete,
} from 'lucide-react';
import { gsap } from 'gsap';

type LoginRole = 'admin' | 'employee';
const SUPER_ADMIN_NAME = (import.meta.env.VITE_SUPER_ADMIN_NAME ?? '').trim().toLowerCase();

export const LoginScreen: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<LoginRole>('admin');
  const [pin, setPin] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const navigate = useNavigate();
  const setUserRole = useAppStore((state) => state.setUserRole);
  const { login, isLoggingIn } = useAuthStore();
  const toast = useToast();

  const cardRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (cardRef.current) {
      tl.fromTo(cardRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 });
    }
  }, []);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) setPin((prev) => prev + num);
  };
  const handleBackspace = () => setPin((prev) => prev.slice(0, -1));

  const handleSignIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError('');
    if (selectedRole === 'employee' && pin.length < 4) {
      toast.error('Please enter your 4-digit shift PIN.');
      return;
    }
    if (selectedRole === 'admin' && (!adminEmail || !adminPassword)) {
      setLoginError('Enter your account email and password.');
      return;
    }

    const response = await login(
      selectedRole,
      selectedRole === 'admin' ? { email: adminEmail, password: adminPassword } : { pin }
    );

    if (response) {
      resetTenantStores();
      setUserRole(response.account_type, response.permissions, response.token, response.name, response.role_name, response.is_super_admin, response.is_demo);
      toast.success(`${selectedRole === 'admin' ? 'Administrator' : 'Staff'} Signed In Successfully!`);
      const finalScreen = response.screen === 'staff' ? 'tables' : response.screen;
      navigate('/' + finalScreen);
    } else {
      const serverError = useAuthStore.getState().loginError;
      setLoginError(serverError || (selectedRole === 'admin' ? 'Invalid email or password.' : 'Invalid shift PIN.'));
      setPin('');
    }
  };

  return (
    <div
      className="flex min-h-screen w-full overflow-hidden font-sans select-none relative bg-cover bg-center"
      style={{ backgroundImage: 'url(/backgrounds/bg-dashboard.jpg)' }}
    >
      {/* Dark overlay so text is fully legible */}
      <div className="absolute inset-0 bg-black/65 pointer-events-none" />
      {/* Bottom vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

      {/* LEFT HERO BRANDING PANEL */}
      <div className="hidden lg:flex lg:w-[55%] xl:w-[60%] relative p-12 flex-col justify-between overflow-hidden z-10">
        {/* Top Header Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF7A10] to-[#E86000] text-white flex items-center justify-center shadow-lg border border-white/20">
              <Command className="w-6 h-6" />
            </div>
            <div>
              <span className="font-black text-2xl text-white tracking-tight">
                Aura<span className="text-[#FF7A10]">POS</span>
              </span>
              <span className="block text-[10px] font-bold text-white/60 uppercase tracking-widest -mt-1">
                Hospitality Enterprise Suite
              </span>
            </div>
          </div>

          <div
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-white font-semibold"
            style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)' }}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            System Active • v3.0
          </div>
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 max-w-xl space-y-6 my-auto">
          <div
            className="inline-flex items-center gap-2 text-[#FF7A10] px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider"
            style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.35)' }}
          >
            <Sparkles className="w-4 h-4" /> Next-Gen Hospitality POS
          </div>

          <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-lg">
            Streamline Orders, Inventory & Staff Operations.
          </h1>

          <p className="text-base text-white/75 leading-relaxed">
            Real-time floor map sync, automated kitchen display queues, geofenced staff attendance, and instant sales analytics built for modern dining hospitality.
          </p>

          {/* Feature Badges Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: CheckCircle2, title: 'Real-Time POS', sub: 'Floor map sync' },
              { icon: MapPin, title: 'Geofence Clock', sub: 'Shift perimeter' },
              { icon: UserCheck, title: 'Smart Roles', sub: 'Permission matrix' },
            ].map(({ icon: BadgeIcon, title, sub }) => (
              <div
                key={title}
                className="rounded-2xl p-3.5 text-white shadow-lg"
                style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)' }}
              >
                <BadgeIcon className="w-5 h-5 text-[#FF7A10] mb-1" />
                <p className="text-xs font-bold">{title}</p>
                <p className="text-[10px] text-white/55">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Branding */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-white/60">
          <span>AuraPOS Hospitality Enterprise Suite</span>
          <div className="flex items-center gap-1.5 font-medium">
            <span>Powered by</span>
            <span className="font-extrabold text-[#FF7A10] tracking-wide text-sm">Pixorasofttech</span>
          </div>
        </div>
      </div>

      {/* RIGHT FORM PANEL */}
      <div
        className="w-full lg:w-[45%] xl:w-[40%] border-l border-white/12 flex flex-col justify-between items-center p-6 sm:p-10 md:p-12 overflow-y-auto relative z-10"
        style={{ background: 'rgba(5, 5, 5, 0.65)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}
      >
        {/* Mobile Header Logo */}
        <div className="lg:hidden flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF7A10] to-[#E86000] text-white flex items-center justify-center">
            <Command className="w-5 h-5" />
          </div>
          <div>
            <span className="font-black text-xl text-white">
              Aura<span className="text-[#FF7A10]">POS</span>
            </span>
            <span className="block text-[9px] font-bold text-white/50 uppercase tracking-wider">
              Hospitality Suite
            </span>
          </div>
        </div>

        {/* Main Card Wrapper */}
        <div ref={cardRef} className="w-full max-w-md my-auto flex flex-col items-center">
          {/* Header Title */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black text-white tracking-tight">
              {selectedRole === 'admin' ? 'Administrator Login' : 'Staff Shift Check-In'}
            </h2>
            <p className="text-xs text-white/50 mt-1 font-medium">
              {selectedRole === 'admin'
                ? 'Sign in to access management control center'
                : 'Enter your 4-digit PIN to begin your shift'}
            </p>
          </div>

          {/* Role Toggle Switch */}
          <div
            className="w-full p-1 rounded-2xl flex gap-1 mb-6"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
          >
            <button
              type="button"
              onClick={() => { setSelectedRole('admin'); setPin(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedRole === 'admin'
                  ? 'bg-white/15 text-[#FF7A10] border border-[#FF7A10]/30'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Admin Access
            </button>
            <button
              type="button"
              onClick={() => { setSelectedRole('employee'); setPin(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedRole === 'employee'
                  ? 'bg-white/15 text-[#FF7A10] border border-[#FF7A10]/30'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" /> Employee PIN
            </button>
          </div>

          {/* Error */}
          {loginError && (
            <p
              className="w-full mb-4 rounded-xl px-4 py-3 text-sm font-semibold text-red-300"
              style={{ background: 'rgba(198,40,40,0.20)', border: '1px solid rgba(198,40,40,0.35)' }}
              role="alert"
              aria-live="polite"
            >
              {loginError}
            </p>
          )}

          <form ref={formRef} onSubmit={handleSignIn} className="w-full space-y-4">
            {selectedRole === 'admin' ? (
              <div className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-1 block">
                    Email
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 absolute left-3.5 text-white/40" />
                    <input
                      type="text"
                      value={adminEmail}
                      onChange={(e) => { setAdminEmail(e.target.value); setLoginError(''); }}
                      required
                      placeholder="Enter your account email"
                      className="w-full rounded-xl pl-10 pr-4 py-3 text-xs text-white outline-none transition-all placeholder:text-white/30"
                      style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
                      onFocus={(e) => { e.target.style.borderColor = 'rgba(255,122,16,0.75)'; e.target.style.background = 'rgba(255,255,255,0.12)'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(255,255,255,0.08)'; }}
                    />
                  </div>
                  {SUPER_ADMIN_NAME && <p className="mt-1.5 text-[11px] text-white/40">Super admin access is assigned to the configured account.</p>}
                </div>

                <div>
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-1 block">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 absolute left-3.5 text-white/40" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => { setAdminPassword(e.target.value); setLoginError(''); }}
                      required
                      placeholder="••••••••"
                      className="w-full rounded-xl pl-10 pr-10 py-3 text-xs text-white outline-none transition-all placeholder:text-white/30"
                      style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
                      onFocus={(e) => { e.target.style.borderColor = 'rgba(255,122,16,0.75)'; e.target.style.background = 'rgba(255,255,255,0.12)'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(255,255,255,0.08)'; }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3.5 text-white/40 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-2">
                {/* PIN Dots */}
                <div className="flex items-center gap-4 mb-5">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`w-11 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                        idx < pin.length
                          ? 'border-[#FF7A10] bg-[#FF7A10]/15'
                          : 'border-white/20 bg-white/05'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full ${
                          idx < pin.length ? 'bg-[#FF7A10]' : 'bg-white/20'
                        }`}
                      />
                    </div>
                  ))}
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-2.5 w-full max-w-[240px]">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleKeyPress(num)}
                      className="h-11 rounded-xl text-base font-extrabold text-white transition-all active:scale-95 cursor-pointer"
                      style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)' }}
                      onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.18)'; }}
                      onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)'; }}
                    >
                      {num}
                    </button>
                  ))}
                  <div />
                  <button
                    type="button"
                    onClick={() => handleKeyPress('0')}
                    className="h-11 rounded-xl text-base font-extrabold text-white transition-all active:scale-95 cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)' }}
                    onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.18)'; }}
                    onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)'; }}
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={handleBackspace}
                    className="h-11 rounded-xl text-red-400 flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                    style={{ background: 'rgba(198,40,40,0.12)', border: '1px solid rgba(198,40,40,0.25)' }}
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-gradient-to-r from-[#FF7A10] to-[#E86000] hover:from-[#FF8D30] hover:to-[#F06A00] text-white font-extrabold text-sm rounded-xl transition-all shadow-lg active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
              style={{ boxShadow: '0 6px 24px rgba(255,122,16,0.40)' }}
            >
              <span>{isLoggingIn ? 'Authenticating…' : selectedRole === 'admin' ? 'Sign In as Admin' : 'Clock-In Shift'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="w-full mt-6 pt-4 border-t border-white/10 text-center">
            <p className="text-[10px] font-extrabold text-white/40 uppercase tracking-wider mb-2">
              Want to explore first?
            </p>
            <button
              type="button"
              onClick={() => navigate('/demo')}
              className="w-full py-2.5 px-3 rounded-xl text-xs font-bold text-white transition-all cursor-pointer hover:border-[#FF7A10]/40"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
            >
              Enter the interactive demo — no password
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-center gap-1.5 text-xs text-white/40 font-medium">
          <span>Powered by</span>
          <span className="font-extrabold text-[#FF7A10] tracking-wide text-sm">Pixorasofttech</span>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
