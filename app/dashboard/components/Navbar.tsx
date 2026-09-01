// src/app/dashboard/components/Navbar.tsx
'use client';

import React from 'react';
import { Bell, Wifi, ShieldCheck, Search } from 'lucide-react';

interface NavbarProps {
  systemStatus?: 'online' | 'offline';
}

export default function Navbar({ systemStatus = 'online' }: NavbarProps) {
  return (
    <header className="min-h-16 sm:h-20 bg-white border-b border-slate-200/80 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-0 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-xs">
      <div className="min-w-0">
        <h2 className="text-sm sm:text-lg font-extrabold text-slate-900 flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          <span className="truncate">Tableau de Bord Agronomique</span>
          <span className="text-[10px] sm:text-[11px] px-2 sm:px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold shrink-0">
            v2.4 Live
          </span>
        </h2>
        <p className="hidden sm:block text-xs text-slate-500 mt-0.5">Suivi hydrique dynamique et pilotage ESP32 (Pépinière ITRA)</p>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {/* Barre de recherche discrète */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-2xl text-slate-400 text-xs w-56 lg:w-64 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input 
            type="text" 
            placeholder="Rechercher un capteur, parcelle..." 
            className="bg-transparent border-none outline-none text-slate-700 placeholder:text-slate-400 w-full text-xs font-medium"
          />
        </div>

        {/* Indicateur de connexion ESP32 */}
        <div className="hidden sm:flex items-center gap-2 px-3 lg:px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <Wifi className={`w-3.5 h-3.5 shrink-0 ${systemStatus === 'online' ? 'text-emerald-600 animate-pulse' : 'text-rose-500'}`} />
          <span className="text-slate-700 font-semibold whitespace-nowrap">
            {systemStatus === 'online' ? 'ESP32 Connecté' : 'Hors ligne'}
          </span>
        </div>

        {/* Mode Sécurisé */}
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Sécurisé</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 sm:p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-emerald-600 hover:border-emerald-200 transition-all shrink-0">
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500"></span>
        </button>

        {/* Profil rapide */}
        <div className="flex items-center gap-3 pl-1 sm:pl-2 sm:border-l border-slate-200 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shadow-md shadow-emerald-600/20 shrink-0">
            IT
          </div>
        </div>
      </div>
    </header>
  );
}