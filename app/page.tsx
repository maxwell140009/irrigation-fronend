// src/app/page.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sprout, Cpu, Droplets, BarChart3 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-emerald-600 selection:text-white">
      
      {/* HEADER / NAVIGATION */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-lg sm:text-xl font-bold shadow-lg shadow-emerald-100">
            🌱
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight truncate">AGRI-ITRA</h1>
            <p className="text-[11px] sm:text-xs text-slate-400 font-medium truncate">Plateforme d'irrigation intelligente</p>
          </div>
        </div>

        <Link 
          href="/login" 
          className="shrink-0 px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all flex items-center gap-1.5 sm:gap-2"
        >
          <span>Connexion</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      {/* HERO SECTION */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 items-center">
        
        <div className="space-y-6 sm:space-y-8">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-emerald-100 text-emerald-700 text-[11px] sm:text-xs font-bold tracking-wide">
            <Sprout className="w-4 h-4 shrink-0" />
            <span>Partenariat ITRA · Pépinière de maïs</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            L'irrigation intelligente au service de l'agriculture moderne.
          </h2>

          <p className="text-base sm:text-lg text-slate-500 font-medium leading-relaxed max-w-prose">
            Suivez l'humidité du sol, automatisez la pompe et analysez les données climatiques en temps réel. Une solution pensée pour la culture de précision et l'optimisation des rendements en recherche agronomique.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2 sm:pt-4">
            <Link 
              href="/login" 
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-bold text-sm sm:text-base text-white bg-slate-900 hover:bg-slate-800 shadow-2xl shadow-slate-200 flex items-center justify-center gap-3 transition-all"
            >
              <span>Accéder à la plateforme</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-6 sm:pt-8 border-t border-slate-200">
            <div>
              <p className="text-lg sm:text-2xl font-black text-slate-900">ESP32</p>
              <p className="text-[10px] sm:text-xs text-slate-400 font-semibold mt-1">Capteurs IoT</p>
            </div>
            <div>
              <p className="text-lg sm:text-2xl font-black text-slate-900">ETc</p>
              <p className="text-[10px] sm:text-xs text-slate-400 font-semibold mt-1">Modèle hydrique</p>
            </div>
            <div>
              <p className="text-lg sm:text-2xl font-black text-emerald-600">100%</p>
              <p className="text-[10px] sm:text-xs text-slate-400 font-semibold mt-1">Automatisé</p>
            </div>
          </div>
        </div>

        {/* VISUAL PREVIEW CARD AVEC IMAGE DE FOND */}
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-600 rounded-3xl blur-3xl opacity-20 -rotate-3" />
          
          <div className="relative rounded-[1.75rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl p-5 sm:p-8 border border-white/10 text-white">
            {/* Image de fond */}
            <div 
              className="absolute inset-0 bg-cover bg-center z-0 scale-105 transform transition-transform duration-1000"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop')` }}
            />
            {/* Overlay sombre pour la lisibilité */}
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[2px] z-10" />

            {/* Contenu de la carte */}
            <div className="relative z-20 space-y-4 sm:space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4 gap-2">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-lg">
                    🌱
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-white text-xs sm:text-sm truncate">AGRI-ITRA Core</h4>
                    <p className="text-[11px] sm:text-xs text-slate-300 truncate">Télémétrie en direct</p>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 sm:px-3.5 py-1 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] sm:text-xs font-bold rounded-full">
                  Actif
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10">
                  <div className="flex items-center justify-between text-slate-300 mb-2">
                    <Cpu className="w-5 h-5 text-emerald-400" />
                    <span className="text-[11px] sm:text-xs font-bold text-emerald-400">En ligne</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-300 font-bold">Humidité du sol</p>
                  <p className="text-xl sm:text-2xl font-black text-white mt-1">67%</p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10">
                  <div className="flex items-center justify-between text-slate-300 mb-2">
                    <Droplets className="w-5 h-5 text-blue-400" />
                    <span className="text-[11px] sm:text-xs font-bold text-blue-400">Auto</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-300 font-bold">État de la pompe</p>
                  <p className="text-xl sm:text-2xl font-black text-white mt-1">En marche</p>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 flex items-center justify-between gap-3 shadow-lg">
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs text-slate-300 font-bold">Moteur de décision</p>
                  <p className="text-sm sm:text-base font-bold mt-1 text-white">Irrigation optimale calculée</p>
                </div>
                <BarChart3 className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-slate-400">
        <p>© 2026 AGRI-ITRA · Tous droits réservés.</p>
        <p className="font-medium">Plateforme d'irrigation intelligente pour la recherche agronomique</p>
      </footer>

    </div>
  );
}