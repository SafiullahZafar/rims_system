import React, { useState } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/shared/PageHeader';
import { StatsCard } from '../Dashboard/StatsCard';
import { useToast } from '../../hooks/useToast';
import { MapPin, Plus, ShieldCheck, ShieldAlert, HelpCircle, RefreshCw, CheckCircle2, XCircle, Layers, Map, X, Save, Radio } from 'lucide-react';

interface Geofence {
  id: string; name: string; location: string; radiusMeters: number;
  status: 'Active' | 'Inactive'; assigned: string; lat: number; lng: number; updatedAt: string;
}
interface EmployeeLocationStatus {
  id: number; name: string; role: string;
  status: 'Inside Geofence' | 'Outside Geofence' | 'Location Unknown';
  distanceMeters: number; lastChecked: string;
}

const initialGeofences: Geofence[] = [
  { id: 'GEO-01', name: 'Main Restaurant', location: 'Main Dining & Patio Branch', radiusMeters: 150, status: 'Active', assigned: 'All floor staff & servers', lat: 40.7128, lng: -74.0060, updatedAt: 'Today at 08:30 AM' },
  { id: 'GEO-02', name: 'Kitchen Entrance', location: 'Back Receiving & Kitchen Gate', radiusMeters: 80, status: 'Active', assigned: 'Chefs & Kitchen staff', lat: 40.7130, lng: -74.0065, updatedAt: 'Yesterday at 05:15 PM' },
  { id: 'GEO-03', name: 'Office / Admin', location: 'Executive Administrative Building', radiusMeters: 100, status: 'Inactive', assigned: 'Managers & Accountants', lat: 40.7120, lng: -74.0050, updatedAt: '3 days ago' },
];
const initialEmployees: EmployeeLocationStatus[] = [
  { id: 101, name: 'Marco Rossi', role: 'Head Chef', status: 'Inside Geofence', distanceMeters: 32, lastChecked: '1m ago' },
  { id: 102, name: 'Alice Gimmels', role: 'Server', status: 'Inside Geofence', distanceMeters: 45, lastChecked: '3m ago' },
  { id: 103, name: 'Lorenzo Perniciaro', role: 'Cashier', status: 'Outside Geofence', distanceMeters: 280, lastChecked: '12m ago' },
  { id: 104, name: 'Elisa Nells', role: 'Hostess', status: 'Location Unknown', distanceMeters: 0, lastChecked: '35m ago' },
  { id: 105, name: 'Yun Chang', role: 'Sous Chef', status: 'Inside Geofence', distanceMeters: 18, lastChecked: '2m ago' },
];

const glass: React.CSSProperties = { background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20 };
const inputStyle: React.CSSProperties = { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, color: '#fff', padding: '10px 14px', fontSize: 13, width: '100%', outline: 'none' };

export const GeofencingScreen: React.FC = () => {
  const toast = useToast();
  const [geofences, setGeofences] = useState<Geofence[]>(initialGeofences);
  const [employees, setEmployees] = useState<EmployeeLocationStatus[]>(initialEmployees);
  const [selectedGeofence, setSelectedGeofence] = useState<Geofence>(initialGeofences[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [gfName, setGfName] = useState('');
  const [gfLocation, setGfLocation] = useState('');
  const [gfRadius, setGfRadius] = useState('120');
  const [gfAssigned, setGfAssigned] = useState('All Staff');
  const [gfStatus, setGfStatus] = useState<'Active' | 'Inactive'>('Active');

  const activeCount = geofences.filter((g) => g.status === 'Active').length;
  const insideCount = employees.filter((e) => e.status === 'Inside Geofence').length;
  const outsideCount = employees.filter((e) => e.status === 'Outside Geofence').length;

  const handleToggleSimulation = () => {
    setEmployees((prev) => prev.map((emp) => {
      const r = Math.random();
      if (r > 0.6) return { ...emp, status: 'Inside Geofence', distanceMeters: Math.floor(Math.random() * 80) + 10, lastChecked: 'Just now' };
      if (r > 0.3) return { ...emp, status: 'Outside Geofence', distanceMeters: Math.floor(Math.random() * 300) + 160, lastChecked: 'Just now' };
      return { ...emp, status: 'Location Unknown', distanceMeters: 0, lastChecked: 'Just now' };
    }));
    toast.info('Simulated employee location status check executed.');
  };

  const handleSimulateClockIn = (emp: EmployeeLocationStatus) => {
    if (emp.status === 'Inside Geofence') toast.success(`Clock-In Allowed: ${emp.name} is INSIDE ${selectedGeofence.name} (${emp.distanceMeters}m).`);
    else if (emp.status === 'Outside Geofence') toast.error(`Clock-In Blocked: ${emp.name} is OUTSIDE allowed geofence (${emp.distanceMeters}m away).`);
    else toast.warning(`Clock-In Flagged: ${emp.name} location is unknown.`);
  };

  const handleSaveGeofence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gfName.trim()) return toast.error('Geofence name is required.');
    const newGf: Geofence = { id: `GEO-0${geofences.length + 1}`, name: gfName.trim(), location: gfLocation.trim() || 'Restaurant Branch', radiusMeters: Number(gfRadius) || 100, status: gfStatus, assigned: gfAssigned.trim() || 'All staff', lat: 40.7128, lng: -74.0060, updatedAt: 'Just now' };
    setGeofences([...geofences, newGf]);
    setIsModalOpen(false);
    toast.success(`Geofence "${newGf.name}" added successfully.`);
  };

  return (
    <PageWrapper className="h-full overflow-y-auto bg-transparent">
      <div className="p-6 max-w-[1600px] mx-auto pb-24 md:pb-8">
        <PageHeader title="Geofencing Control" subtitle="Control allowed clock-in locations and simulate GPS perimeter checks" breadcrumb="People / Geofencing" icon={MapPin}
          primaryAction={{ label: 'Add Geofence', icon: Plus, onClick: () => { setGfName(''); setGfLocation(''); setGfRadius('120'); setGfAssigned('All Staff'); setGfStatus('Active'); setIsModalOpen(true); } }}
          secondaryActions={
            <button onClick={handleToggleSimulation} className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs text-[#FF7A10] transition-all cursor-pointer"
              style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.28)' }}>
              <RefreshCw className="w-3.5 h-3.5" /> Demo Check
            </button>
          }
        />

        {/* Demo banner */}
        <div className="rounded-2xl p-4 mb-6 flex items-center justify-between" style={{ background: 'rgba(255,122,16,0.12)', border: '1px solid rgba(255,122,16,0.25)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FF7A10] text-white flex items-center justify-center flex-shrink-0">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Demo Data & Geofence Simulation Mode</p>
              <p className="text-[11px] text-white/50">Geofence perimeter validation is simulated for demonstration without live GPS tracking.</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-[10px] font-extrabold uppercase text-[#FF7A10]"
            style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.30)' }}>
            Interactive Demo
          </span>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard title="Active Geofences" value={activeCount} icon={Layers} accent="#FF7A10" trend={`${geofences.length} total rules`} trendPositive />
          <StatsCard title="Employees Inside" value={insideCount} icon={ShieldCheck} accent="#2E7D32" trend="Allowed clock-in" trendPositive />
          <StatsCard title="Outside / Flagged" value={outsideCount} icon={ShieldAlert} accent="#C62828" trend="Perimeter breach" trendPositive={false} />
          <StatsCard title="Today's Check-ins" value={18} icon={CheckCircle2} accent="#1565C0" trend="Verified check-ins" trendPositive />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          {/* Geofence list */}
          <div className="xl:col-span-1 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider px-1">Configured Geofences ({geofences.length})</h3>
            {geofences.map((gf) => {
              const isSel = selectedGeofence.id === gf.id;
              return (
                <div key={gf.id} onClick={() => setSelectedGeofence(gf)} className="cursor-pointer transition-all rounded-2xl p-5"
                  style={{ background: isSel ? 'rgba(255,122,16,0.14)' : 'rgba(255,255,255,0.08)', border: `1px solid ${isSel ? 'rgba(255,122,16,0.50)' : 'rgba(255,255,255,0.12)'}`, backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
                  onMouseEnter={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,122,16,0.35)')}
                  onMouseLeave={(e) => !isSel && ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.12)')}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.28)' }}>
                        <MapPin className="w-4 h-4 text-[#FF7A10]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{gf.name}</h4>
                        <p className="text-[11px] text-white/50">{gf.location}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold"
                      style={gf.status === 'Active'
                        ? { background: 'rgba(46,125,50,0.22)', color: '#81C784', border: '1px solid rgba(46,125,50,0.35)' }
                        : { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.40)', border: '1px solid rgba(255,255,255,0.14)' }}>
                      {gf.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <div>
                      <span className="text-white/35 text-[10px] block uppercase font-bold">Radius</span>
                      <span className="font-extrabold text-[#FF7A10]">{gf.radiusMeters}m</span>
                    </div>
                    <div>
                      <span className="text-white/35 text-[10px] block uppercase font-bold">Assigned</span>
                      <span className="font-semibold text-white/70 truncate block text-xs">{gf.assigned}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: map + table */}
          <div className="xl:col-span-2 flex flex-col gap-6">
            {/* Map card */}
            <div className="rounded-2xl p-5" style={glass}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Map className="w-4 h-4 text-[#FF7A10]" />
                  <h3 className="text-sm font-bold text-white">Map Preview: {selectedGeofence.name}</h3>
                </div>
                <span className="text-xs font-mono text-white/35">{selectedGeofence.lat}, {selectedGeofence.lng}</span>
              </div>
              <div className="w-full h-56 rounded-xl relative overflow-hidden flex items-center justify-center"
                style={{ background: 'rgba(0,0,0,0.30)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(rgba(255,122,16,0.6) 1px,transparent 1px)', backgroundSize: '16px 16px' }} />
                <div className="w-40 h-40 rounded-full border-2 border-dashed border-[#FF7A10] flex items-center justify-center animate-pulse" style={{ background: 'rgba(255,122,16,0.08)' }}>
                  <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,122,16,0.12)' }}>
                    <div className="w-9 h-9 rounded-full bg-[#FF7A10] text-white flex items-center justify-center shadow-lg">
                      <MapPin className="w-5 h-5" />
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2"
                  style={{ background: 'rgba(0,0,0,0.70)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="font-bold text-white">Radius: {selectedGeofence.radiusMeters}m</span>
                </div>
              </div>
            </div>

            {/* Employee table */}
            <div className="rounded-2xl p-5" style={glass}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white">Employee Perimeter Status</h3>
                  <p className="text-xs text-white/45">Real-time simulated clock-in location checks</p>
                </div>
                <button onClick={handleToggleSimulation} className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#FF7A10] transition-all cursor-pointer"
                  style={{ background: 'rgba(255,122,16,0.14)', border: '1px solid rgba(255,122,16,0.25)' }}>
                  Re-evaluate
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead style={{ background: 'rgba(0,0,0,0.30)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <tr>
                      {['Employee', 'Role', 'Status', 'Distance', 'Simulate'].map((h, i) => (
                        <th key={h} className={`px-4 py-3 text-[10px] font-extrabold uppercase tracking-wider text-white/40 ${i === 4 ? 'text-right' : ''}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => (
                      <tr key={emp.id} className="transition-colors" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.05)')}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = 'transparent')}>
                        <td className="px-4 py-3 font-bold text-white">{emp.name}</td>
                        <td className="px-4 py-3 text-white/50">{emp.role}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold"
                            style={emp.status === 'Inside Geofence'
                              ? { background: 'rgba(46,125,50,0.22)', color: '#81C784', border: '1px solid rgba(46,125,50,0.35)' }
                              : emp.status === 'Outside Geofence'
                              ? { background: 'rgba(198,40,40,0.22)', color: '#EF9A9A', border: '1px solid rgba(198,40,40,0.35)' }
                              : { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.14)' }}>
                            {emp.status === 'Inside Geofence' && <CheckCircle2 className="w-3 h-3" />}
                            {emp.status === 'Outside Geofence' && <XCircle className="w-3 h-3" />}
                            {emp.status === 'Location Unknown' && <HelpCircle className="w-3 h-3" />}
                            {emp.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-white/45">{emp.distanceMeters > 0 ? `${emp.distanceMeters}m` : '—'}</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => handleSimulateClockIn(emp)}
                            className="px-3 py-1 rounded-lg text-xs font-bold text-white cursor-pointer"
                            style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)' }}>
                            Clock In
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 relative"
              style={{ background: 'rgba(5,5,5,0.88)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 20, boxShadow: '0 24px 64px rgba(0,0,0,0.60)' }}>
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white transition-colors"
                style={{ background: 'rgba(255,255,255,0.08)' }}>
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-base font-bold text-white mb-4 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>Add New Geofence</h3>
              <form onSubmit={handleSaveGeofence} className="space-y-4">
                {[
                  { label: 'Geofence Name *', value: gfName, onChange: setGfName, placeholder: 'e.g. Terrace Outdoor Seating' },
                  { label: 'Location / Branch', value: gfLocation, onChange: setGfLocation, placeholder: 'e.g. West Wing Terrace Gate' },
                  { label: 'Allowed Radius (m)', value: gfRadius, onChange: setGfRadius, placeholder: '120', type: 'number' },
                  { label: 'Assigned Roles', value: gfAssigned, onChange: setGfAssigned, placeholder: 'e.g. Floor Staff' },
                ].map(({ label, value, onChange, placeholder, type }) => (
                  <div key={label}>
                    <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-1 block">{label}</label>
                    <input type={type || 'text'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={inputStyle}
                      onFocus={(e) => { e.target.style.borderColor = 'rgba(255,122,16,0.75)'; e.target.style.background = 'rgba(255,255,255,0.12)'; }}
                      onBlur={(e)  => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(255,255,255,0.08)'; }} />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider mb-1 block">Status</label>
                  <select value={gfStatus} onChange={(e) => setGfStatus(e.target.value as 'Active' | 'Inactive')} style={inputStyle}>
                    <option value="Active" style={{ background: '#1a1a1a' }}>Active</option>
                    <option value="Inactive" style={{ background: '#1a1a1a' }}>Inactive</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <button type="button" onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white transition-all"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
                    Cancel
                  </button>
                  <button type="submit" className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white"
                    style={{ background: 'linear-gradient(135deg,#FF7A10,#E86000)' }}>
                    <Save className="w-3.5 h-3.5" /> Save Geofence
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default GeofencingScreen;
