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
    <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-2xl p-5 shadow-xl backdrop-blur-md overflow-hidden relative">
      {/* Icône en fond en filigrane */}
      <div className="absolute top-0 right-0 p-4 opacity-5 text-emerald-400">
        {React.cloneElement(icon as React.ReactElement, { className: 'w-16 h-16' })}
      </div>
      
      <div className="flex items-center justify-between text-emerald-300/80 mb-3 relative z-10">
        <span className="text-xs font-semibold uppercase tracking-wider">{title}</span>
        <div className="text-emerald-400">
          {icon}
        </div>
      </div>
      
      <div className="flex items-baseline gap-1 relative z-10">
        <div className="text-3xl font-bold text-white">{value}</div>
        {unit && <div className="text-lg font-normal text-emerald-300/60">{unit}</div>}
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