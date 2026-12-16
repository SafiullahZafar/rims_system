import React, { useState, useEffect } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/shared/PageHeader';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { api } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { Employee } from '../../types';
import { ShieldAlert, Plus, Edit2, Trash2, Check, RefreshCw, Users, UserCheck, Search, Sparkles, Info, Shield, SlidersHorizontal } from 'lucide-react';
import { ROUTES_CONFIG, ROUTE_SECTIONS } from '../../constants/routesConfig';

interface Role { id: number; name: string; permissions?: string[]; employees_count?: number; }

const glass: React.CSSProperties = { background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20 };
const sectionPanel: React.CSSProperties = { background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16 };
const inputStyle: React.CSSProperties = { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, color: '#fff', padding: '10px 14px', fontSize: 12, width: '100%', outline: 'none' };

export const RolesAccessScreen: React.FC = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'roles' | 'employees'>('roles');
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [isDeletingRole, setIsDeletingRole] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [empExtraPerms, setEmpExtraPerms] = useState<string[]>([]);
  const [empSearch, setEmpSearch] = useState('');
  const [isSavingEmp, setIsSavingEmp] = useState(false);

  useEffect(() => { fetchRoles(); fetchEmployees(); }, []);

  const fetchRoles = async () => {
    setIsLoadingRoles(true);
    try {
      const r = await api.getRoles();
      setRoles(r);
      if (r.length > 0 && !editingRole) setEditingRole(r[0]);
    } catch { toast.error('Failed to load roles.'); }
    finally { setIsLoadingRoles(false); }
  };

  const fetchEmployees = async () => {
    setIsLoadingEmployees(true);
    try {
      const e = await api.getEmployees();
      setEmployees(e);
      if (e.length > 0 && !selectedEmp) { setSelectedEmp(e[0]); setEmpExtraPerms(e[0].extra_permissions || []); }
    } catch { toast.error('Failed to load employees.'); }
    finally { setIsLoadingEmployees(false); }
  };

  const saveRole = async () => {
    if (!editingRole?.name?.trim()) return toast.error('Role name is required.');
    try {
      if (editingRole.id) { await api.updateRole(editingRole.id, editingRole); toast.success('Role updated.'); }
      else { await api.createRole({ ...editingRole, permissions: editingRole.permissions || [] }); toast.success('Role created.'); }
      fetchRoles();
    } catch (err: any) { toast.error(err.message || 'Failed to save role.'); }
  };

  const handleDeleteRole = async () => {
    if (!deleteTarget) return;
    setIsDeletingRole(true);
    try {
      await api.deleteRole(deleteTarget.id);
      toast.success('Role deleted.');
      setDeleteTarget(null);
      if (editingRole?.id === deleteTarget.id) setEditingRole(null);
      fetchRoles();
    } catch (err: any) { toast.error(err.message || 'Failed to delete role.'); }
    finally { setIsDeletingRole(false); }
  };

  const toggleRolePermission = (perm: string) => {
    if (!editingRole) return;
    const cur = editingRole.permissions || [];
    setEditingRole({ ...editingRole, permissions: cur.includes(perm) ? cur.filter((p) => p !== perm) : [...cur, perm] });
  };

  const toggleEmpPermission = (perm: string) => {
    setEmpExtraPerms((cur) => cur.includes(perm) ? cur.filter((p) => p !== perm) : [...cur, perm]);
  };

  const saveEmployeePermissions = async () => {
    if (!selectedEmp) return;
    setIsSavingEmp(true);
    try {
      await api.updateEmployee(selectedEmp.id, { extra_permissions: empExtraPerms });
      toast.success(`Permissions updated for "${selectedEmp.name}".`);
      fetchEmployees();
    } catch (err: any) { toast.error(err.message || 'Failed to save permissions.'); }
    finally { setIsSavingEmp(false); }
  };

  const filteredEmployees = employees.filter((e) =>
    e.name.toLowerCase().includes(empSearch.toLowerCase()) ||
    (e.role?.name && e.role.name.toLowerCase().includes(empSearch.toLowerCase()))
  );

  const TabBtn: React.FC<{ tab: 'roles' | 'employees'; icon: React.ReactNode; label: string }> = ({ tab, icon, label }) => (
    <button onClick={() => setActiveTab(tab)}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer"
      style={activeTab === tab
        ? { background: 'linear-gradient(135deg,#FF7A10,#E86000)', color: '#fff', boxShadow: '0 4px 14px rgba(255,122,16,0.35)' }
        : { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.12)' }}>
      {icon} {label}
    </button>
  );

  return (
    <PageWrapper className="h-full overflow-y-auto bg-transparent">
      <div className="p-6 max-w-[1600px] mx-auto pb-24 md:pb-8">
        <PageHeader title="Roles & Access Control" subtitle="Configure base role permissions or set custom individual access for staff" breadcrumb="Administration / Roles & Access" icon={ShieldAlert}
          primaryAction={{ label: 'Create New Role', icon: Plus, onClick: () => { setActiveTab('roles'); setEditingRole({ name: '', permissions: [] }); } }} />

        {/* Tabs */}
        <div className="flex items-center gap-3 mb-6 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <TabBtn tab="roles" icon={<Shield className="w-4 h-4" />} label={`Base Role Permissions (${roles.length})`} />
          <TabBtn tab="employees" icon={<SlidersHorizontal className="w-4 h-4" />} label={`Staff Access Overrides (${employees.length})`} />
        </div>

        {/* TAB 1: Roles */}
        {activeTab === 'roles' && (
          isLoadingRoles ? (
            <div className="rounded-2xl p-12 flex flex-col items-center gap-3" style={glass}>
              <RefreshCw className="w-7 h-7 text-[#FF7A10] animate-spin" />
              <p className="text-xs font-bold text-white/50">Loading roles…</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Role list */}
              <div className="lg:col-span-1 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider px-1">Configured Roles ({roles.length})</h3>
                {roles.map((role) => {
                  const isSel = editingRole?.id === role.id;
                  return (
                    <div key={role.id} onClick={() => setEditingRole(role)} className="rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all"
                      style={{ background: isSel ? 'rgba(255,122,16,0.14)' : 'rgba(255,255,255,0.08)', border: `1px solid ${isSel ? 'rgba(255,122,16,0.45)' : 'rgba(255,255,255,0.12)'}`, backdropFilter: 'blur(12px)' }}
                      onMouseEnter={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,122,16,0.30)')}
                      onMouseLeave={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.12)')}>
                      <div>
                        <h4 className="text-sm font-bold text-white">{role.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5 text-xs text-white/40">
                          <Users className="w-3.5 h-3.5" /><span>{role.employees_count || 0} assigned</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setEditingRole(role)} className="p-1.5 rounded-lg text-white/40 hover:text-white transition-colors" style={{ background: 'rgba(255,255,255,0.08)' }}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleteTarget(role)} className="p-1.5 rounded-lg text-red-400 transition-colors" style={{ background: 'rgba(198,40,40,0.14)' }}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Permission matrix */}
              <div className="lg:col-span-2">
                {editingRole ? (
                  <div className="rounded-2xl p-6" style={glass}>
                    <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                      <div>
                        <h3 className="text-base font-bold text-white">{editingRole.id ? `Edit Role: ${editingRole.name}` : 'Create New Role'}</h3>
                        <p className="text-xs text-white/45 mt-0.5">Select module permissions for this role.</p>
                      </div>
                      <button onClick={saveRole} className="px-5 py-2.5 rounded-xl font-bold text-xs text-white active:scale-[0.98] transition-all cursor-pointer"
                        style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)', boxShadow: '0 4px 14px rgba(255,122,16,0.35)' }}>
                        Save Role Permissions
                      </button>
                    </div>
                    <div className="mb-6">
                      <label className="text-xs font-bold text-white/45 uppercase tracking-wider mb-1.5 block">Role Name <span className="text-red-400">*</span></label>
                      <input type="text" value={editingRole.name || ''} onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                        placeholder="e.g. Cashier / Floor Lead" style={inputStyle}
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(255,122,16,0.75)'; e.target.style.background = 'rgba(255,255,255,0.12)'; }}
                        onBlur={(e)  => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(255,255,255,0.08)'; }} />
                    </div>
                    <div className="space-y-6">
                      {ROUTE_SECTIONS.map((section) => {
                        const routes = ROUTES_CONFIG.filter((r) => r.section === section);
                        if (!routes.length) return null;
                        return (
                          <div key={section} className="p-4" style={sectionPanel}>
                            <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3">{section} Modules</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {routes.map((route) => {
                                const isSel = editingRole.permissions?.includes(route.permission) || editingRole.permissions?.includes(route.path);
                                return (
                                  <div key={route.path} onClick={() => toggleRolePermission(route.permission)}
                                    className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
                                    style={{ background: isSel ? 'rgba(255,122,16,0.14)' : 'rgba(255,255,255,0.05)', border: `1px solid ${isSel ? 'rgba(255,122,16,0.40)' : 'rgba(255,255,255,0.08)'}` }}
                                    onMouseEnter={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,122,16,0.25)')}
                                    onMouseLeave={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.08)')}>
                                    <div className="w-5 h-5 rounded-md flex items-center justify-center border transition-all flex-shrink-0"
                                      style={isSel ? { background: '#FF7A10', borderColor: '#FF7A10' } : { background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.18)' }}>
                                      {isSel && <Check className="w-3.5 h-3.5 text-white" />}
                                    </div>
                                    <div>
                                      <p className={`text-xs font-bold ${isSel ? 'text-[#FF7A10]' : 'text-white/70'}`}>{route.label}</p>
                                      <p className="text-[10px] text-white/35">{route.path}</p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 rounded-2xl"
                    style={{ border: '1px dashed rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)' }}>
                    <ShieldAlert className="w-10 h-10 text-white/20 mb-3" />
                    <p className="text-xs font-bold text-white/40">Select a role to view or modify its permissions.</p>
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {/* TAB 2: Individual overrides */}
        {activeTab === 'employees' && (
          <div className="space-y-6">
            <div className="rounded-2xl p-4 flex items-start gap-3" style={{ background: 'rgba(255,122,16,0.12)', border: '1px solid rgba(255,122,16,0.25)' }}>
              <div className="w-8 h-8 rounded-xl bg-[#FF7A10] text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-sm text-[#FF7A10]">Individual Staff Access Control</h4>
                <p className="mt-0.5 text-white/55 leading-relaxed">
                  Give Cashier #1 extra access to <strong className="text-white/80">Attendance</strong>, Cashier #2 to <strong className="text-white/80">Reports</strong>, and Cashier #3 to <strong className="text-white/80">Inventory</strong> — without changing the global Cashier role.
                </p>
              </div>
            </div>

            {isLoadingEmployees ? (
              <div className="rounded-2xl p-12 flex flex-col items-center gap-3" style={glass}>
                <RefreshCw className="w-7 h-7 text-[#FF7A10] animate-spin" />
                <p className="text-xs font-bold text-white/50">Loading staff…</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Employee list */}
                <div className="lg:col-span-1 flex flex-col gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                    <input type="text" value={empSearch} onChange={(e) => setEmpSearch(e.target.value)}
                      placeholder="Search staff…" style={{ ...inputStyle, paddingLeft: 36 }}
                      onFocus={(e) => { e.target.style.borderColor = 'rgba(255,122,16,0.75)'; }}
                      onBlur={(e)  => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; }} />
                  </div>
                  <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider px-1">Select Staff ({filteredEmployees.length})</h3>
                  <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 no-scrollbar">
                    {filteredEmployees.map((emp) => {
                      const isSel = selectedEmp?.id === emp.id;
                      const extraCount = emp.extra_permissions?.length || 0;
                      return (
                        <div key={emp.id} onClick={() => { setSelectedEmp(emp); setEmpExtraPerms(emp.extra_permissions || []); }}
                          className="rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-all"
                          style={{ background: isSel ? 'rgba(255,122,16,0.14)' : 'rgba(255,255,255,0.08)', border: `1px solid ${isSel ? 'rgba(255,122,16,0.45)' : 'rgba(255,255,255,0.12)'}` }}
                          onMouseEnter={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,122,16,0.30)')}
                          onMouseLeave={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.12)')}>
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs text-[#FF7A10]"
                              style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.25)' }}>
                              {emp.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-white">{emp.name}</h4>
                              <p className="text-[10px] text-white/40">Role: <span className="font-bold text-white/60">{emp.role?.name || 'Staff'}</span></p>
                            </div>
                          </div>
                          {extraCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold text-[#FF7A10]"
                              style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.28)' }}>
                              +{extraCount}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Permission matrix */}
                <div className="lg:col-span-2">
                  {selectedEmp ? (
                    <div className="rounded-2xl p-6" style={glass}>
                      <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-white">Access Overrides: {selectedEmp.name}</h3>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white/50"
                              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
                              {selectedEmp.role?.name || 'Standard Staff'}
                            </span>
                          </div>
                          <p className="text-xs text-white/40 mt-0.5">Green = role default. Orange = extra grant.</p>
                        </div>
                        <button onClick={saveEmployeePermissions} disabled={isSavingEmp}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition-all cursor-pointer disabled:opacity-50"
                          style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)', boxShadow: '0 4px 14px rgba(255,122,16,0.35)' }}>
                          {isSavingEmp ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                          Save Permissions
                        </button>
                      </div>
                      <div className="space-y-6">
                        {ROUTE_SECTIONS.map((section) => {
                          const routes = ROUTES_CONFIG.filter((r) => r.section === section);
                          if (!routes.length) return null;
                          return (
                            <div key={section} className="p-4" style={sectionPanel}>
                              <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3">{section} Modules</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {routes.map((route) => {
                                  const isRole  = selectedEmp.role?.permissions?.includes(route.permission) || selectedEmp.role?.permissions?.includes(route.path);
                                  const isExtra = empExtraPerms.includes(route.permission) || empExtraPerms.includes(route.path);
                                  return (
                                    <div key={route.path} onClick={() => !isRole && toggleEmpPermission(route.permission)}
                                      className="flex items-center gap-3 p-3 rounded-xl transition-all"
                                      style={{
                                        background: isRole ? 'rgba(46,125,50,0.14)' : isExtra ? 'rgba(255,122,16,0.14)' : 'rgba(255,255,255,0.05)',
                                        border: `1px solid ${isRole ? 'rgba(46,125,50,0.35)' : isExtra ? 'rgba(255,122,16,0.40)' : 'rgba(255,255,255,0.08)'}`,
                                        cursor: isRole ? 'not-allowed' : 'pointer',
                                      }}>
                                      <div className="w-5 h-5 rounded-md flex items-center justify-center border flex-shrink-0"
                                        style={isRole ? { background: 'rgb(46,125,50)', borderColor: 'rgb(46,125,50)' } : isExtra ? { background: '#FF7A10', borderColor: '#FF7A10' } : { background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.18)' }}>
                                        {(isRole || isExtra) && <Check className="w-3.5 h-3.5 text-white" />}
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                          <p className={`text-xs font-bold ${isRole ? 'text-emerald-400' : isExtra ? 'text-[#FF7A10]' : 'text-white/65'}`}>{route.label}</p>
                                          {isRole && <span className="text-[9px] font-extrabold text-emerald-500 uppercase">Role</span>}
                                          {!isRole && isExtra && <span className="text-[9px] font-extrabold text-[#FF7A10] uppercase">Extra</span>}
                                        </div>
                                        <p className="text-[10px] text-white/30">{route.path}</p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 rounded-2xl"
                      style={{ border: '1px dashed rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)' }}>
                      <Info className="w-10 h-10 text-white/20 mb-3" />
                      <p className="text-xs font-bold text-white/40">Select a staff member to customise their permissions.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <ConfirmDialog isOpen={Boolean(deleteTarget)} title="Delete Staff Role"
          message={`Delete role "${deleteTarget?.name}"? Make sure no employees are assigned to it first.`}
          confirmText="Delete Role" onConfirm={handleDeleteRole} onCancel={() => setDeleteTarget(null)} isLoading={isDeletingRole} />
      </div>
    </PageWrapper>
  );
};

export default RolesAccessScreen;
