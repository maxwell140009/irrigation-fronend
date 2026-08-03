// src/app/dashboard/components/Header.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { Search, Bell, User } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-20 bg-white px-8 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4 w-96">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Rechercher capteur, parcelle, action..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        

        <button className="relative p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition-all cursor-pointer">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-600 rounded-full"></span>
        </button>

        {/* Lien cliquable vers les paramètres sans bordure gauche */}
        <Link 
          href="/dashboard/settings" 
          className="flex items-center gap-4 pl-4 group transition-all cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xs">
            <User className="w-5 h-5" />
          </div>
          <div className="hidden md:block text-left">
            <span className="block text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">Opérateur ITRA</span>
            <span className="block text-xs text-slate-400">Administrateur</span>
          </div>
        </Link>
      </div>
    </header>
  );
}