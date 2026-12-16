import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Clock3, RefreshCw, Users } from 'lucide-react';
import { api, DemoActivity } from '../../services/api';

const formatDateTime = (value: string) => new Date(value).toLocaleString();

const glass: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 16,
};

const darkPanel: React.CSSProperties = {
  background: 'rgba(0,0,0,0.40)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: 16,
};

export const DemoActivityScreen: React.FC = () => {
  const [visitors, setVisitors] = useState<DemoActivity[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    try {
      setVisitors(await api.getDemoActivity());
      setError('');
      setLastUpdated(new Date());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load demo activity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 10000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const totalActions = visitors.reduce((t, v) => t + v.logs_count, 0);

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white">Demo Activity</h1>
          <p className="text-sm text-white/50 mt-1">Demo visitors and their actions. Refreshes every 10 s.</p>
          {lastUpdated && (
            <p className="text-xs text-white/35 mt-1">Last updated {lastUpdated.toLocaleTimeString()}</p>
          )}
        </div>
        <button
          onClick={() => void refresh()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white/70 hover:text-white transition-all disabled:opacity-50"
          style={glass}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </header>

      {/* Error */}
      {error && (
        <p role="alert" className="rounded-xl px-4 py-3 text-sm font-semibold text-red-300"
          style={{ background: 'rgba(198,40,40,0.18)', border: '1px solid rgba(198,40,40,0.30)' }}>
          {error}
        </p>
      )}

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { icon: Users,    label: 'Demo visitors',     value: visitors.length },
          { icon: Activity, label: 'Recorded actions',  value: totalActions },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-4 p-5 rounded-2xl" style={glass}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(255,122,16,0.18)', border: '1px solid rgba(255,122,16,0.28)' }}>
              <Icon className="h-5 w-5 text-[#FF7A10]" />
            </div>
            <div>
              <p className="text-xs text-white/50 font-medium">{label}</p>
              <p className="text-2xl font-black text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <section className="rounded-2xl overflow-hidden" style={glass}>
        <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <h2 className="font-bold text-white">Visitor Log</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead style={{ background: 'rgba(0,0,0,0.30)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <tr>
                {['Demo User', 'IP Address', 'Session Started', 'Last Active', 'Activity Logs'].map((h) => (
                  <th key={h} className="px-5 py-3 text-[10px] font-extrabold uppercase tracking-wider text-white/40">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!loading && visitors.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-white/40">
                    No demo visitors yet. A user appears here after opening the demo.
                  </td>
                </tr>
              )}
              {visitors.map((visitor) => (
                <tr key={visitor.id} className="align-top transition-colors"
                  style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = 'transparent')}>
                  <td className="px-5 py-4 font-bold text-white">{visitor.name}</td>
                  <td className="px-5 py-4 text-white/50 font-mono text-xs">{visitor.ip_address ?? 'Unavailable'}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-white/50 text-xs">{formatDateTime(visitor.started_at)}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-white/50 text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="h-3.5 w-3.5 text-[#FF7A10]" />
                      {formatDateTime(visitor.last_seen_at)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <details className="min-w-44">
                      <summary className="cursor-pointer font-bold text-[#FF7A10] hover:text-[#FFB74D] transition-colors text-xs">
                        View logs ({visitor.logs_count})
                      </summary>
                      <div className="mt-3 max-h-80 min-w-[32rem] overflow-auto rounded-xl" style={darkPanel}>
                        <table className="w-full text-left text-xs">
                          <thead style={{ background: 'rgba(0,0,0,0.40)', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'sticky', top: 0 }}>
                            <tr>
                              {['Action', 'Path', 'IP', 'Time'].map((h) => (
                                <th key={h} className="px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-white/40">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {visitor.logs.map((log) => (
                              <tr key={log.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                <td className="px-3 py-2 font-bold text-[#FF7A10]">{log.method}</td>
                                <td className="px-3 py-2 font-mono text-white/70">{log.path}</td>
                                <td className="px-3 py-2 text-white/40">{log.ip_address ?? '—'}</td>
                                <td className="px-3 py-2 whitespace-nowrap text-white/40">{formatDateTime(log.created_at)}</td>
                              </tr>
                            ))}
                            {visitor.logs.length === 0 && (
                              <tr>
                                <td colSpan={4} className="px-3 py-4 text-center text-white/30">
                                  No activity recorded for this visit.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                        {visitor.logs_count > visitor.logs.length && (
                          <p className="px-3 py-2 text-center text-[11px] text-white/30">
                            Showing latest {visitor.logs.length} of {visitor.logs_count} actions.
                          </p>
                        )}
                      </div>
                    </details>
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
