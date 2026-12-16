import React, { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ManagedBusiness } from '../../services/api';
import { ROUTES_CONFIG, ROUTE_SECTIONS } from '../../constants/routesConfig';
import { useAppStore } from '../../store/useAppStore';
import { resetTenantStores } from '../../store/resetTenantStores';
import { Building2, ExternalLink, PowerOff, Power, RefreshCw, ChevronDown, Copy, Eye, EyeOff } from 'lucide-react';

const BUSINESS_MODULES = ROUTES_CONFIG
  .filter((r) => r.section !== 'Super Admin')
  .map(({ permission, label }) => ({ permission, label }));
const ALL_MODULES = BUSINESS_MODULES.map(({ permission }) => permission);
const BUSINESS_SECTIONS = ROUTE_SECTIONS.filter((s) => s !== 'Super Admin');

/* ── Shared style helpers ─────────────────────────────────────── */
const glass: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 16,
};
const glassDeep: React.CSSProperties = {
  background: 'rgba(0,0,0,0.40)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: 14,
};
const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 10,
  color: '#fff',
  padding: '10px 14px',
  fontSize: 13,
  fontWeight: 500,
  outline: 'none',
  width: '100%',
};

const GlassInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input
    {...props}
    style={inputStyle}
    onFocus={(e) => { e.target.style.borderColor = 'rgba(255,122,16,0.75)'; e.target.style.background = 'rgba(255,255,255,0.12)'; props.onFocus?.(e); }}
    onBlur={(e)  => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(255,255,255,0.08)'; props.onBlur?.(e); }}
  />
);

export const BusinessesScreen: React.FC = () => {
  const navigate = useNavigate();
  const setSelectedBusinessId = useAppStore((s) => s.setSelectedBusinessId);

  const [businesses, setBusinesses] = useState<ManagedBusiness[]>([]);
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName]       = useState('');
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [selectedModules, setSelectedModules] = useState<string[]>(ALL_MODULES);
  const [moduleDrafts, setModuleDrafts]       = useState<Record<number, string[]>>({});
  const [message, setMessage]                 = useState('');
  const [createdCreds, setCreatedCreds]       = useState<{ email: string; password: string } | null>(null);
  const [showCreds, setShowCreds]             = useState(true);
  const [error, setError]                     = useState('');
  const [saving, setSaving]                   = useState(false);

  const refreshBusinesses = async () => {
    setBusinesses(await api.getManagedBusinesses());
  };

  useEffect(() => {
    void refreshBusinesses().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Unable to load business accounts.');
    });
  }, []);

  const createBusiness = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(''); setMessage('');
    setSaving(true);
    try {
      const result = await api.createManagedBusiness({
        business_name: businessName, owner_name: ownerName, email, password,
        password_confirmation: passwordConfirmation, module_permissions: selectedModules,
      });
      setMessage(`Created "${result.business.name}" — share the credentials below with the owner.`);
      setCreatedCreds(result.credentials);
      setShowCreds(true);
      setBusinessName(''); setOwnerName(''); setEmail('');
      setPassword(''); setPasswordConfirmation('');
      setSelectedModules(ALL_MODULES);
      await refreshBusinesses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create the business account.');
    } finally { setSaving(false); }
  };

  const toggleModule = (modules: string[], permission: string) =>
    modules.includes(permission) ? modules.filter((m) => m !== permission) : [...modules, permission];

  const saveModules = async (business: ManagedBusiness) => {
    setError('');
    try {
      await api.setBusinessModules(business.id, moduleDrafts[business.id] ?? business.module_permissions);
      setMessage(`Module access updated for ${business.name}.`);
      await refreshBusinesses();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update module access.'); }
  };

  const toggleActive = async (business: ManagedBusiness) => {
    setError('');
    try {
      await api.setBusinessActive(business.id, !business.is_active);
      await refreshBusinesses();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update this account.'); }
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header>
        <h1 className="text-xl font-black text-white">Business Accounts</h1>
        <p className="text-sm text-white/50 mt-1">Create and manage isolated restaurant workspaces and their owner accounts.</p>
        <p className="text-xs text-white/35 mt-1">{BUSINESS_MODULES.length} restaurant modules available. Super-admin tools are managed separately.</p>
      </header>

      {/* ── Alerts ─────────────────────────────────────────────── */}
      {error && (
        <p role="alert" className="rounded-xl px-4 py-3 text-sm font-semibold text-red-300"
          style={{ background: 'rgba(198,40,40,0.18)', border: '1px solid rgba(198,40,40,0.28)' }}>
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl px-4 py-3 text-sm font-semibold text-emerald-300"
          style={{ background: 'rgba(46,125,50,0.20)', border: '1px solid rgba(46,125,50,0.30)' }}>
          {message}
        </p>
      )}

      {/* ── Created credentials banner ─────────────────────────── */}
      {createdCreds && (
        <div className="rounded-2xl p-5 space-y-3"
          style={{ background: 'rgba(46,125,50,0.15)', border: '1px solid rgba(46,125,50,0.28)' }}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-emerald-300">Owner sign-in credentials</p>
            <button onClick={() => setShowCreds((v) => !v)} className="text-white/40 hover:text-white p-1 rounded">
              {showCreds ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {showCreds && (
            <div className="space-y-2 text-sm">
              {[['Login email', createdCreds.email], ['Login password', createdCreds.password]].map(([label, val]) => (
                <div key={label} className="flex items-center justify-between gap-3 rounded-xl px-4 py-2.5"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.10)' }}>
                  <span className="text-white/50 text-xs">{label}:</span>
                  <span className="font-bold text-white font-mono text-xs">{val}</span>
                  <button onClick={() => navigator.clipboard.writeText(val)}
                    className="text-white/40 hover:text-[#FF7A10] transition-colors flex-shrink-0">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button onClick={() => setCreatedCreds(null)} className="text-xs font-bold text-white/40 hover:text-white transition-colors">
                Dismiss credentials
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Create form ─────────────────────────────────────────── */}
      <form onSubmit={createBusiness} className="rounded-2xl p-6 space-y-5" style={glass}>
        <div className="flex items-center gap-2 pb-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <Building2 className="w-5 h-5 text-[#FF7A10]" />
          <h2 className="font-bold text-white">Create Owner Account</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {[
            { label: 'Business Name', value: businessName, onChange: setBusinessName, type: 'text', required: true },
            { label: 'Owner Name',    value: ownerName,    onChange: setOwnerName,    type: 'text', required: true },
            { label: 'Owner Email',   value: email,        onChange: setEmail,        type: 'email', required: true },
            { label: 'Password',      value: password,     onChange: setPassword,     type: 'text', required: true, minLength: 8, autoComplete: 'new-password' },
            { label: 'Confirm Password', value: passwordConfirmation, onChange: setPasswordConfirmation, type: 'text', required: true, minLength: 8, autoComplete: 'new-password' },
          ].map(({ label, value, onChange, ...rest }) => (
            <label key={label} className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-white/50 uppercase tracking-wider">{label}</span>
              <GlassInput value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
            </label>
          ))}
        </div>

        {/* Module checkboxes */}
        <fieldset className="rounded-xl p-4 space-y-4" style={glassDeep}>
          <legend className="text-xs font-bold text-white/50 uppercase tracking-wider px-1">
            Module Access ({selectedModules.length}/{BUSINESS_MODULES.length})
          </legend>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {BUSINESS_SECTIONS.map((section) => {
              const mods = BUSINESS_MODULES.filter((m) => ROUTES_CONFIG.find((r) => r.permission === m.permission)?.section === section);
              if (mods.length === 0) return null;
              return (
                <div key={section}>
                  <h3 className="mb-2 text-xs font-extrabold text-white/60 uppercase tracking-wider">{section}</h3>
                  <div className="space-y-2">
                    {mods.map(({ permission, label }) => (
                      <label key={permission} className="flex items-center gap-2 text-xs text-white/70 cursor-pointer hover:text-white transition-colors">
                        <input type="checkbox" checked={selectedModules.includes(permission)}
                          onChange={() => setSelectedModules((c) => toggleModule(c, permission))}
                          className="accent-[#FF7A10] w-3.5 h-3.5" />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>

        <button disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white disabled:opacity-50 transition-all"
          style={{ background: 'linear-gradient(135deg, #FF7A10, #E86000)', boxShadow: '0 4px 16px rgba(255,122,16,0.35)' }}>
          {saving ? <><RefreshCw className="w-4 h-4 animate-spin" />Creating…</> : 'Create Business & Owner'}
        </button>
      </form>

      {/* ── Businesses table ────────────────────────────────────── */}
      <section className="rounded-2xl overflow-hidden" style={glass}>
        <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <h2 className="font-bold text-white">Restaurant Workspaces</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead style={{ background: 'rgba(0,0,0,0.30)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <tr>
                {['Business', 'Accounts', 'Status', 'Actions & Modules'].map((h) => (
                  <th key={h} className="px-5 py-3 text-[10px] font-extrabold uppercase tracking-wider text-white/40">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {businesses.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-white/40">
                    No business accounts created yet.
                  </td>
                </tr>
              )}
              {businesses.map((business) => (
                <tr key={business.id} className="align-top transition-colors"
                  style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.04)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = 'transparent')}>
                  {/* Business name */}
                  <td className="px-5 py-4 font-bold text-white align-middle">
                    <span>{business.name}</span>
                    <span className="block text-[11px] text-white/35 font-normal font-mono mt-0.5">{business.slug}</span>
                  </td>

                  {/* Users */}
                  <td className="px-5 py-4 align-middle">
                    {business.users.length > 0 ? (
                      <details>
                        <summary className="cursor-pointer text-xs font-bold text-white/60 hover:text-white flex items-center gap-1 select-none transition-colors">
                          <ChevronDown className="w-3.5 h-3.5" />
                          {business.users.length} account{business.users.length !== 1 ? 's' : ''}
                        </summary>
                        <ul className="mt-2 space-y-2 rounded-xl p-3 max-h-48 overflow-y-auto" style={glassDeep}>
                          {business.users.map((user) => (
                            <li key={user.id} className="pb-2 last:pb-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                              <span className="font-bold text-white text-xs block">{user.name}</span>
                              <span className="text-white/40 text-[11px]">{user.email ?? 'No email'}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : (
                      <span className="text-xs text-white/35">No accounts</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4 align-middle">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
                      style={business.is_active
                        ? { background: 'rgba(46,125,50,0.22)', color: '#81C784', border: '1px solid rgba(46,125,50,0.35)' }
                        : { background: 'rgba(198,40,40,0.18)', color: '#EF9A9A', border: '1px solid rgba(198,40,40,0.28)' }}>
                      <span className={`w-1.5 h-1.5 rounded-full ${business.is_active ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                      {business.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4 align-top">
                    <div className="flex flex-col items-start gap-2">
                      {/* Open workspace */}
                      {business.is_active && (
                        <button
                          onClick={() => { resetTenantStores(); setSelectedBusinessId(business.id); navigate('/dashboard'); }}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition-all"
                          style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.28)' }}
                          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,122,16,0.28)')}
                          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,122,16,0.18)')}>
                          <ExternalLink className="w-3.5 h-3.5" /> Open Workspace
                        </button>
                      )}

                      {/* Enable/Disable */}
                      <button
                        onClick={() => void toggleActive(business)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all"
                        style={business.is_active
                          ? { background: 'rgba(198,40,40,0.14)', color: '#EF9A9A', border: '1px solid rgba(198,40,40,0.25)' }
                          : { background: 'rgba(46,125,50,0.16)', color: '#81C784', border: '1px solid rgba(46,125,50,0.28)' }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.opacity = '0.80')}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.opacity = '1')}>
                        {business.is_active
                          ? <><PowerOff className="w-3.5 h-3.5" /> Disable</>
                          : <><Power className="w-3.5 h-3.5" /> Enable</>}
                      </button>

                      {/* Module access */}
                      <details className="max-w-3xl w-full">
                        <summary className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white/60 hover:text-white select-none transition-colors"
                          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}>
                          <ChevronDown className="w-3.5 h-3.5" />
                          Modules ({(moduleDrafts[business.id] ?? business.module_permissions).length}/{BUSINESS_MODULES.length})
                        </summary>
                        <div className="mt-3 rounded-xl p-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" style={glassDeep}>
                          {BUSINESS_SECTIONS.map((section) => {
                            const mods = BUSINESS_MODULES.filter((m) => ROUTES_CONFIG.find((r) => r.permission === m.permission)?.section === section);
                            if (mods.length === 0) return null;
                            const currentModules = moduleDrafts[business.id] ?? business.module_permissions;
                            return (
                              <div key={section}>
                                <h3 className="mb-2 text-[10px] font-extrabold text-white/40 uppercase tracking-wider">{section}</h3>
                                <div className="space-y-2">
                                  {mods.map(({ permission, label }) => {
                                    const granted = currentModules.includes(permission);
                                    return (
                                      <label key={permission} className="flex items-start gap-2 cursor-pointer">
                                        <input type="checkbox" checked={granted}
                                          onChange={() => setModuleDrafts((d) => ({ ...d, [business.id]: toggleModule(d[business.id] ?? business.module_permissions, permission) }))}
                                          className="accent-[#FF7A10] w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                                        <span className="text-xs leading-tight">
                                          <span className="text-white/70">{label}</span>
                                          <span className={`block text-[10px] font-semibold ${granted ? 'text-emerald-400' : 'text-white/25'}`}>
                                            {granted ? 'Access granted' : 'No access'}
                                          </span>
                                        </span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                          <div className="col-span-full pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                            <button onClick={() => void saveModules(business)}
                              className="rounded-xl px-4 py-2 text-xs font-bold text-white transition-all"
                              style={{ background: 'linear-gradient(135deg, #FF7A10, #E86000)', boxShadow: '0 3px 12px rgba(255,122,16,0.30)' }}>
                              Save Module Access
                            </button>
                          </div>
                        </div>
                      </details>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
