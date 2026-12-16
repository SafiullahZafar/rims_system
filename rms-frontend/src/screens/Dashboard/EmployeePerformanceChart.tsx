import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const EmployeePerformanceChart: React.FC = () => {
  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-5 shadow-[0_8px_32px_rgba(0,0,0,0.35)] flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[#FF7A10]" style={{ background: 'rgba(255,122,16,0.15)', border: '1px solid rgba(255,122,16,0.25)' }}>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">Employee Performance & Geofence Verification</h3>
          </div>
          <p className="text-xs text-white/50 mt-0.5 ml-9">
            Attendance and geofence metrics will appear when this workspace has recorded activity.
          </p>
        </div>
      </div>
      <div className="flex-1 min-h-[240px] flex items-center justify-center text-sm text-white/40">
        No attendance performance data yet.
      </div>
    </div>
  );
};

export default EmployeePerformanceChart;
