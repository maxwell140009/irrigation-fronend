// src/app/dashboard/components/PhenologySelector.tsx
'use client';

import React from 'react';
import { Activity } from 'lucide-react';
import { PhenologicalStageKey, CropStageInfo } from '../../types/irrigation';

interface PhenologySelectorProps {
  currentStage: PhenologicalStageKey;
  onSelectStage: (stage: PhenologicalStageKey) => void;
}

const CROP_STAGES_DATA: Record<PhenologicalStageKey, CropStageInfo> = {
  initial: { name: 'Initial', kc: 0.3, desc: 'Germination et levée' },
  developpement: { name: 'Développement', kc: 0.7, desc: 'Croissance végétative' },
  floraison: { name: 'Floraison', kc: 1.2, desc: 'Besoin hydrique max' },
  maturation: { name: 'Maturation', kc: 0.6, desc: 'Fin de cycle' },
};

export default function PhenologySelector({ currentStage, onSelectStage }: PhenologySelectorProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 shrink-0 text-emerald-600" />
        <h2 className="text-sm sm:text-base font-bold text-slate-900">Stade Phénologique du Maïs (Coefficient Kc)</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {Object.entries(CROP_STAGES_DATA).map(([key, stage]) => {
          const stageKey = key as PhenologicalStageKey;
          const isSelected = currentStage === stageKey;
          
          return (
            <button
              key={stageKey}
              onClick={() => onSelectStage(stageKey)}
              className={`text-left p-3.5 sm:p-4 rounded-2xl border transition-all ${
                isSelected 
                  ? 'bg-emerald-50 border-emerald-500 shadow-sm ring-1 ring-emerald-500' 
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`font-bold text-xs truncate ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                  {stage.name}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 ${isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  Kc: {stage.kc.toFixed(2)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">{stage.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}