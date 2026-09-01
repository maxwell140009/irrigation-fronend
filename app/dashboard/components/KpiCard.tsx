// src/app/dashboard/components/KpiCard.tsx
import React, { ReactNode } from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: ReactNode;
  trend?: {
    value: number;
    isGood: boolean;
  };
  children?: ReactNode; // Pour ajouter des infos supplémentaires en bas de la carte
}

export default function KpiCard({ title, value, unit, icon, trend, children }: KpiCardProps) {
  return (
    <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md overflow-hidden relative">
      {/* Icône en fond en filigrane */}
      <div className="absolute top-0 right-0 p-4 opacity-5 text-emerald-400">
        <div className="w-14 h-14 sm:w-16 sm:h-16">
          {icon}
        </div>
      </div>
      
      <div className="flex items-center justify-between gap-2 text-emerald-300/80 mb-3 relative z-10">
        <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider truncate">{title}</span>
        <div className="text-emerald-400 shrink-0">
          {icon}
        </div>
      </div>
      
      <div className="flex items-baseline gap-1 relative z-10 flex-wrap">
        <div className="text-2xl sm:text-3xl font-bold text-white">{value}</div>
        {unit && <div className="text-base sm:text-lg font-normal text-emerald-300/60">{unit}</div>}
      </div>

      {trend && (
        <div className={`mt-2 text-xs font-medium flex items-center gap-1 ${trend.isGood ? 'text-emerald-400' : 'text-amber-400'}`}>
          {trend.isGood ? '▲' : '▼'} {trend.value} {unit}
        </div>
      )}
      
      {children && <div className="mt-4 pt-3 border-t border-emerald-900/30 text-xs text-emerald-300/70 relative z-10">{children}</div>}
    </div>
  );
}