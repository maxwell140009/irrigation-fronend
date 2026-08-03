'use client';

import React, { useState } from 'react';
import { Droplets, Power, Clock, ShieldCheck, Play, Square, Settings2 } from 'lucide-react';

export default function PumpsPage() {
  const [pumpActive, setPumpActive] = useState(false);
  const [modeAuto, setModeAuto] = useState(true);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold tracking-wide mb-2">
            <Droplets className="w-3.5 h-3.5" />
            Actionneurs &amp; Vanneurs
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Gestion des Pompes &amp; Électrovannes</h1>
          <p className="text-sm text-slate-400 mt-1">Contrôle manuel et automatisation basée sur les modèles d'évapotranspiration ($ET_c$).</p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`px-4 py-2 rounded-2xl text-xs font-bold ${pumpActive ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
            Statut : {pumpActive ? 'EN MARCHE' : 'ARRÊTÉE'}
          </span>
        </div>
      </div>

      {/* Panneau de contrôle principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Contrôle direct */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Power className="w-5 h-5 text-emerald-600" /> Commande Directe
            </h3>
            <p className="text-xs text-slate-400 mt-1">Forcer l'ouverture des électrovannes à distance.</p>
          </div>

          <div className="my-8 text-center">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center transition-all shadow-xl ${
              pumpActive ? 'bg-emerald-600 text-white shadow-emerald-200 animate-bounce' : 'bg-slate-100 text-slate-400'
            }`}>
              <Droplets className="w-10 h-10" />
            </div>
            <p className="text-sm font-bold mt-4 text-slate-700">{pumpActive ? 'Débit actif : 12 L/min' : 'Pompe en veille'}</p>
          </div>

          <button 
            onClick={() => setPumpActive(!pumpActive)}
            className={`w-full py-4 rounded-2xl font-bold text-sm tracking-wider uppercase text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
              pumpActive ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-200' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-200'
            }`}
          >
            {pumpActive ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{pumpActive ? 'Arrêter la pompe' : 'Démarrer la pompe'}</span>
          </button>
        </div>

        {/* Configuration Automatique */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-emerald-600" /> Paramètres d'Automatisation $ET_c$
              </h3>
              <button 
                onClick={() => setModeAuto(!modeAuto)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  modeAuto ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {modeAuto ? 'Mode Automatique Actif' : 'Mode Manuel'}
              </button>
            </div>
            <p className="text-xs text-slate-400">Règles de déclenchement selon l'humidité critique mesurée par l'ESP32.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Seuil critique d'irrigation</span>
                <span className="text-emerald-600">&lt; 40%</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full w-[40%]" />
              </div>
              <p className="text-[10px] text-slate-400">Déclenchement automatique dès que le sol s'assèche.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Durée maximale par cycle</span>
                <span className="text-emerald-600">15 minutes</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full w-[75%]" />
              </div>
              <p className="text-[10px] text-slate-400">Sécurité anti-engorgement des sols argilo-limoneux.</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Protection thermique moteur active
            </span>
            <span>Dernier cycle : Il y a 2 heures</span>
          </div>
        </div>

      </div>

    </div>
  );
}