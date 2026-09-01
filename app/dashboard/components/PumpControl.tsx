// src/app/dashboard/components/PumpControl.tsx
'use client';

import React, { useState } from 'react';
import { Power, Sliders, CheckCircle2 } from 'lucide-react';

export default function PumpControl() {
  const [isPumpRunning, setIsPumpRunning] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(10);

  const handleManualTrigger = () => {
    setIsPumpRunning(true);
    console.log(`Impulsion lancée pour ${selectedDuration} minutes`);
  };

  const handleEmergencyStop = () => {
    setIsPumpRunning(false);
    console.log('Arrêt d\'urgence de la pompe');
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200/70">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 shrink-0 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Sliders className="w-4 h-4" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">Pilotage Manuel des Rafales d'Irrigation</h3>
          </div>
          <p className="text-xs text-slate-500 mt-1 sm:ml-10">Commande directe par API vers l'unité ESP32 installée sur le site de l'ITRA.</p>
        </div>
        
        <div className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold flex items-center gap-2 whitespace-nowrap ${
          isPumpRunning ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
        }`}>
          <span className={`w-2 h-2 shrink-0 rounded-full ${isPumpRunning ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}></span>
          Statut : {isPumpRunning ? 'POMPE EN MARCHE' : 'ARRÊTÉE'}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-6 items-center">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Durée de l'impulsion</label>
          <select 
            value={selectedDuration} 
            onChange={(e) => setSelectedDuration(Number(e.target.value))}
            disabled={isPumpRunning}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all disabled:opacity-50"
          >
            <option value={5}>5 minutes (Test rapide)</option>
            <option value={10}>10 minutes (Standard Pépinière)</option>
            <option value={15}>15 minutes (Cycle Max)</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <button 
            onClick={() => isPumpRunning ? handleEmergencyStop() : handleManualTrigger()}
            className={`w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-2xl font-bold text-white flex items-center justify-center gap-2 sm:gap-3 shadow-lg transition-all transform active:scale-[0.99] text-center ${
              isPumpRunning 
                ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20' 
                : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
            }`}
          >
            <Power className="w-5 h-5 shrink-0" />
            <span className="text-xs sm:text-sm">{isPumpRunning ? 'ARRÊT D\'URGENCE DE LA POMPE' : `LANCER LA RAFALE (${selectedDuration} MIN)`}</span>
          </button>
        </div>
      </div>

      {/* Bloc de dernière synchro */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-500">Dernière Synchro ESP32</span>
        <span className="text-xs font-mono font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
          Il y a 2 minutes
        </span>
      </div>
    </div>
  );
}