/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, AlertTriangle, Clock, ShieldCheck, Car, IndianRupee } from 'lucide-react';
import { FilterTab, VehicleRecord } from '../types';

interface DashboardStatsProps {
  stats: {
    total: number;
    expired: number;
    next7: number;
    next30: number;
    safe: number;
  };
  vehicles: VehicleRecord[];
  activeTab: FilterTab;
  setActiveTab: (tab: FilterTab) => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ stats, vehicles, activeTab, setActiveTab }) => {
  // Calculate total premium and commission for filtered or all vehicles
  const financials = React.useMemo(() => {
    let premium = 0;
    let commission = 0;
    vehicles.forEach(v => {
      if (v.premiumAmount) premium += Number(v.premiumAmount) || 0;
      if (v.commissionAmount) commission += Number(v.commissionAmount) || 0;
    });
    return { premium, commission };
  }, [vehicles]);

  return (
    <div className="space-y-4">
      {/* Expiry Alert Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Expired Card */}
        <button
          onClick={() => setActiveTab('expired')}
          className={`text-left p-4 rounded-2xl border transition-all relative overflow-hidden group ${
            activeTab === 'expired'
              ? 'bg-rose-950/40 border-rose-500/80 ring-2 ring-rose-500/30 shadow-lg shadow-rose-950/50'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-rose-400">Expired / Aaj</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight tabular-nums">
            {stats.expired}
          </div>
          <div className="text-[11px] text-rose-300/80 mt-1">Urgently call & renew</div>
        </button>

        {/* Next 7 Days Card */}
        <button
          onClick={() => setActiveTab('next7')}
          className={`text-left p-4 rounded-2xl border transition-all relative overflow-hidden group ${
            activeTab === 'next7'
              ? 'bg-amber-950/40 border-amber-500/80 ring-2 ring-amber-500/30 shadow-lg shadow-amber-950/50'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-amber-400">Agle 7 Din Me</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight tabular-nums">
            {stats.next7}
          </div>
          <div className="text-[11px] text-amber-300/80 mt-1">Send WhatsApp reminder</div>
        </button>

        {/* Next 30 Days Card */}
        <button
          onClick={() => setActiveTab('next30')}
          className={`text-left p-4 rounded-2xl border transition-all relative overflow-hidden group ${
            activeTab === 'next30'
              ? 'bg-yellow-950/30 border-yellow-500/80 ring-2 ring-yellow-500/30 shadow-lg shadow-yellow-950/50'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-yellow-400">Agle 30 Din Me</span>
            <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-400 group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight tabular-nums">
            {stats.next30}
          </div>
          <div className="text-[11px] text-yellow-300/80 mt-1">Upcoming renewal</div>
        </button>

        {/* Safe / Active Card */}
        <button
          onClick={() => setActiveTab('safe')}
          className={`text-left p-4 rounded-2xl border transition-all relative overflow-hidden group ${
            activeTab === 'safe'
              ? 'bg-emerald-950/30 border-emerald-500/80 ring-2 ring-emerald-500/30 shadow-lg shadow-emerald-950/50'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-emerald-400">Safe / Active</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight tabular-nums">
            {stats.safe}
          </div>
          <div className="text-[11px] text-emerald-300/80 mt-1">&gt; 30 days remaining</div>
        </button>

        {/* Total Vehicles Card */}
        <button
          onClick={() => setActiveTab('all')}
          className={`col-span-2 md:col-span-1 text-left p-4 rounded-2xl border transition-all relative overflow-hidden group ${
            activeTab === 'all'
              ? 'bg-blue-950/40 border-blue-500/80 ring-2 ring-blue-500/30 shadow-lg shadow-blue-950/50'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-blue-400">Total Vehicles</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight tabular-nums">
            {stats.total}
          </div>
          <div className="text-[11px] text-blue-300/80 mt-1">Total registered records</div>
        </button>

      </div>

      {/* Financial & Commission Summary Strip */}
      {(financials.premium > 0 || financials.commission > 0) && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <IndianRupee className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Business Financial Summary</h4>
              <p className="text-[11px] text-slate-400">Total premium & estimated commission across current list</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div>
              <span className="text-xs text-slate-400 block">Total Premium:</span>
              <span className="text-base font-bold text-white tabular-nums">₹{financials.premium.toLocaleString('en-IN')}</span>
            </div>
            <div className="border-l border-slate-800 pl-6">
              <span className="text-xs text-slate-400 block">Total Commission:</span>
              <span className="text-base font-bold text-emerald-400 tabular-nums">₹{financials.commission.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
