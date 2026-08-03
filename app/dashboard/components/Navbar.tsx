// src/app/dashboard/components/Navbar.tsx
'use client';

import React from 'react';
import { Bell, Wifi, ShieldCheck, Search } from 'lucide-react';

interface NavbarProps {
  systemStatus?: 'online' | 'offline';
}

export default function Navbar({ systemStatus = 'online' }: NavbarProps) {
  return (
    <header className="h-20 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div>
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2.5">
          Tableau de Bord Agronomique
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
            v2.4 Live
          </span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">Suivi hydrique dynamique et pilotage ESP32 (Pépinière ITRA)</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Barre de recherche discrète */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-2xl text-slate-400 text-xs w-64 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all">
          <Search className="w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Rechercher un capteur, parcelle..." 
            className="bg-transparent border-none outline-none text-slate-700 placeholder:text-slate-400 w-full text-xs font-medium"
          />
        </div>

        {/* Indicateur de connexion ESP32 */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <Wifi className={`w-3.5 h-3.5 ${systemStatus === 'online' ? 'text-emerald-600 animate-pulse' : 'text-rose-500'}`} />
          <span className="text-slate-700 font-semibold">
            {systemStatus === 'online' ? 'ESP32 Connecté' : 'Hors ligne'}
          </span>
        </div>

        {/* Mode Sécurisé */}
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sécurisé</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-emerald-600 hover:border-emerald-200 transition-all">
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500"></span>
        </button>

        {/* Profil rapide */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
          <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shadow-md shadow-emerald-600/20">
            IT
          </div>
        </div>
      </div>
    </header>
  );
}