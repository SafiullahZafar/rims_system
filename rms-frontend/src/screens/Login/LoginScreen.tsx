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
      {/* Dark Ambient Frosted Glass Overlay */}
      <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[1px] pointer-events-none" />

      {/* LEFT HERO BRANDING PANEL */}
      <div className="hidden lg:flex lg:w-[55%] xl:w-[60%] relative p-12 flex-col justify-between overflow-hidden z-10">
        {/* Soft radial glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30 pointer-events-none" />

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
              <span className="block text-[10px] font-bold text-white/70 uppercase tracking-widest -mt-1">
                Hospitality Enterprise Suite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-xs text-white font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse" />
            System Active • v3.0
          </div>
        </div>

        {/* Center Hero Copy & Highlights */}
        <div className="relative z-10 max-w-xl space-y-6 my-auto">
          <div className="inline-flex items-center gap-2 bg-[#FF7A10]/20 border border-[#FF7A10]/40 text-[#FF7A10] px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider backdrop-blur-md">
            <Sparkles className="w-4 h-4" /> Next-Gen Hospitality POS
          </div>

          <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-md">
            Streamline Orders, Inventory & Staff Operations.
          </h1>

          <p className="text-base text-white/85 leading-relaxed drop-shadow-sm">
            Real-time floor map sync, automated kitchen display queues, geofenced staff attendance, and instant sales analytics built for modern dining hospitality.
          </p>

          {/* Feature Badges Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="bg-white/12 backdrop-blur-xl border border-white/20 rounded-2xl p-3.5 text-white shadow-lg">
              <CheckCircle2 className="w-5 h-5 text-[#FF7A10] mb-1" />
              <p className="text-xs font-bold">Real-Time POS</p>
              <p className="text-[10px] text-white/70">Floor map sync</p>
            </div>
            <div className="bg-white/12 backdrop-blur-xl border border-white/20 rounded-2xl p-3.5 text-white shadow-lg">
              <MapPin className="w-5 h-5 text-[#FF7A10] mb-1" />
              <p className="text-xs font-bold">Geofence Clock</p>
              <p className="text-[10px] text-white/70">Shift perimeter</p>
            </div>
            <div className="bg-white/12 backdrop-blur-xl border border-white/20 rounded-2xl p-3.5 text-white shadow-lg">
              <UserCheck className="w-5 h-5 text-[#FF7A10] mb-1" />
              <p className="text-xs font-bold">Smart Roles</p>
              <p className="text-[10px] text-white/70">Permission matrix</p>
            </div>
          </div>
        </div>

        {/* Hero Footer Branding */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/20 pt-4 text-xs text-white/80">
          <span>AuraPOS Hospitality Enterprise Suite</span>
          <div className="flex items-center gap-1.5 font-medium">
            <span>Powered by</span>
            <span className="font-extrabold text-[#FF7A10] tracking-wide text-sm">Pixorasofttech</span>
          </div>
        </div>
      </div>

      {/* RIGHT FORM PANEL — Frosted Glass Panel */}
      <div className="w-full lg:w-[45%] xl:w-[40%] bg-white/35 backdrop-blur-2xl border-l border-white/40 flex flex-col justify-between items-center p-6 sm:p-10 md:p-12 overflow-y-auto relative z-10 shadow-2xl">
        {/* Mobile Header Logo */}
        <div className="lg:hidden flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF7A10] to-[#E86000] text-white flex items-center justify-center">
            <Command className="w-5 h-5" />
          </div>
          <div>
            <span className="font-black text-xl text-[#1F221D]">
              Aura<span className="text-[#FF7A10]">POS</span>
            </span>
            <span className="block text-[9px] font-bold text-[#666A64] uppercase tracking-wider">
              Hospitality Suite
            </span>
          </div>
        </div>

        {/* Main Card Wrapper */}
        <div ref={cardRef} className="w-full max-w-md my-auto flex flex-col items-center">
          {/* Header Title */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black text-[#1F221D] tracking-tight">
              {selectedRole === 'admin' ? 'Administrator Login' : 'Staff Shift Check-In'}
            </h2>
            <p className="text-xs text-[#666A64] mt-1 font-medium">
              {selectedRole === 'admin'
                ? 'Sign in to access management control center'
                : 'Enter your 4-digit PIN to begin your shift'}
            </p>
          </div>

          {/* Role Toggle Switch */}
          <div className="w-full bg-[#F7F5F2] border border-[#E9E5E1] p-1 rounded-2xl flex gap-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setSelectedRole('admin');
                setPin('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedRole === 'admin'
                  ? 'bg-white text-[#FF7A10] shadow-xs border border-[#FF7A10]/20'
                  : 'text-[#666A64] hover:text-[#1F221D]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Admin Access
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRole('employee');
                setPin('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedRole === 'employee'
                  ? 'bg-white text-[#FF7A10] shadow-xs border border-[#FF7A10]/20'
                  : 'text-[#666A64] hover:text-[#1F221D]'
              }`}
            >
              <UserCheck className="w-4 h-4" /> Employee PIN
            </button>
          </div>

          {/* FORM */}
          {loginError && (
            <p className="w-full mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert" aria-live="polite">
              {loginError}
            </p>
          )}
          <form ref={formRef} onSubmit={handleSignIn} className="w-full space-y-4">
            {selectedRole === 'admin' ? (
              <div className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-[#666A64] uppercase tracking-wider mb-1 block">
                    Email
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 absolute left-3.5 text-[#666A64]" />
                    <input
                      type="text"
                      value={adminEmail}
                      onChange={(e) => { setAdminEmail(e.target.value); setLoginError(''); }}
                      required
                      placeholder="Enter your account email"
                      className="w-full bg-[#F7F5F2] border border-[#E9E5E1] rounded-xl pl-10 pr-4 py-3 text-xs text-[#1F221D] outline-none focus:border-[#FF7A10] focus:bg-white transition-all"
                    />
                  </div>
                  {SUPER_ADMIN_NAME && <p className="mt-1.5 text-[11px] text-[#666A64]">Super admin access is assigned to the configured account.</p>}
                </div>

                <div>
                  <label className="text-xs font-bold text-[#666A64] uppercase tracking-wider mb-1 block">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 absolute left-3.5 text-[#666A64]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => { setAdminPassword(e.target.value); setLoginError(''); }}
                      required
                      placeholder="••••••••"
                      className="w-full bg-[#F7F5F2] border border-[#E9E5E1] rounded-xl pl-10 pr-10 py-3 text-xs text-[#1F221D] outline-none focus:border-[#FF7A10] focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3.5 text-[#666A64] hover:text-[#1F221D]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-2">
                {/* PIN Display Dots */}
                <div className="flex items-center gap-4 mb-5">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`w-11 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                        idx < pin.length
                          ? 'border-[#FF7A10] bg-[#FFF2E8]'
                          : 'border-[#E9E5E1] bg-[#F7F5F2]'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full ${
                          idx < pin.length ? 'bg-[#FF7A10]' : 'bg-[#E9E5E1]'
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
                      className="h-11 rounded-xl bg-[#F7F5F2] hover:bg-[#E9E5E1] border border-[#E9E5E1] text-base font-extrabold text-[#1F221D] transition-all active:scale-95 cursor-pointer"
                    >
                      {num}
                    </button>
                  ))}
                  <div />
                  <button
                    type="button"
                    onClick={() => handleKeyPress('0')}
                    className="h-11 rounded-xl bg-[#F7F5F2] hover:bg-[#E9E5E1] border border-[#E9E5E1] text-base font-extrabold text-[#1F221D] transition-all active:scale-95 cursor-pointer"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={handleBackspace}
                    className="h-11 rounded-xl bg-[#F7F5F2] hover:bg-[#C62828]/10 border border-[#E9E5E1] hover:border-[#C62828]/30 text-[#C62828] flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-[#FF7A10] hover:bg-[#E86000] text-white font-extrabold text-sm rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <span>{isLoggingIn ? 'Authenticating…' : selectedRole === 'admin' ? 'Sign In as Admin' : 'Clock-In Shift'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="w-full mt-6 pt-4 border-t border-[#E9E5E1] text-center">
            <p className="text-[10px] font-extrabold text-[#666A64] uppercase tracking-wider mb-2">
              Want to explore first?
            </p>
            <button
              type="button"
              onClick={() => navigate('/demo')}
              className="w-full py-2.5 px-3 rounded-xl bg-[#F7F5F2] hover:bg-[#FFF2E8] border border-[#E9E5E1] hover:border-[#FF7A10]/30 text-xs font-bold text-[#1F221D] transition-all cursor-pointer"
            >
              Enter the interactive demo — no password
            </button>
          </div>
        </div>

        {/* Footer Powered By Branding */}
        <div className="mt-8 flex items-center justify-center gap-1.5 text-xs text-[#666A64] font-medium">
          <span>Powered by</span>
          <span className="font-extrabold text-[#FF7A10] tracking-wide text-sm">Pixorasofttech</span>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
