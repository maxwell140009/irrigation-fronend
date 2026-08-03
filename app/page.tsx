// src/app/page.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sprout, Cpu, Droplets, BarChart3 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-emerald-600 selection:text-white">
      
      {/* HEADER / NAVIGATION */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-100">
            🌱
          </div>
          <div>
            <h1 className="font-extrabold text-slate-900 text-lg tracking-tight">AGRI-ITRA</h1>
            <p className="text-xs text-slate-400 font-medium">Smart Irrigation Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link 
            href="/login" 
            className="px-6 py-3 rounded-2xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all flex items-center gap-2"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="w-full max-w-7xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold tracking-wide uppercase">
            <Sprout className="w-4 h-4" />
            Partenariat ITRA • Pépinière Maïs ($ET_c$)
          </div>

          <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Optimized Smart Irrigation for Modern Agriculture.
          </h2>

          <p className="text-lg text-slate-500 font-medium leading-relaxed">
            Monitor soil moisture, automate pump systems, and analyze climate data in real-time. Built specifically for high-precision nursery cultivation and research-driven yield optimization.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <Link 
              href="/login" 
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-base text-white bg-slate-900 hover:bg-slate-800 shadow-2xl shadow-slate-200 flex items-center justify-center gap-3 transition-all"
            >
              <span>Access Portal (Sign In)</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200">
            <div>
              <p className="text-2xl font-black text-slate-900">ESP32</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">IoT Sensors</p>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900">$ET_c$</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">Water Modeling</p>
            </div>
            <div>
              <p className="text-2xl font-black text-emerald-600">100%</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">Automated</p>
            </div>
          </div>
        </div>

        {/* VISUAL PREVIEW CARD AVEC IMAGE DE FOND */}
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-600 rounded-3xl blur-3xl opacity-20 -rotate-3" />
          
          <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl p-8 border border-white/10 text-white">
            {/* Image de fond */}
            <div 
              className="absolute inset-0 bg-cover bg-center z-0 scale-105 transform transition-transform duration-1000"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop')` }}
            />
            {/* Overlay sombre pour la lisibilité */}
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[2px] z-10" />

            {/* Contenu de la carte */}
            <div className="relative z-20 space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-lg">
                    🌱
                  </div>
                  <div>
                    <h4 className="font-extrabold text-white text-sm">AGRI-ITRA Core</h4>
                    <p className="text-xs text-slate-300">Live Telemetry System</p>
                  </div>
                </div>
                <span className="px-3.5 py-1 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold rounded-full">
                  Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10">
                  <div className="flex items-center justify-between text-slate-300 mb-2">
                    <Cpu className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-400">Online</span>
                  </div>
                  <p className="text-xs text-slate-300 font-bold uppercase tracking-wider">Soil Moisture</p>
                  <p className="text-2xl font-black text-white mt-1">67%</p>
                </div>

                <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10">
                  <div className="flex items-center justify-between text-slate-300 mb-2">
                    <Droplets className="w-5 h-5 text-blue-400" />
                    <span className="text-xs font-bold text-blue-400">Auto</span>
                  </div>
                  <p className="text-xs text-slate-300 font-bold uppercase tracking-wider">Pump Status</p>
                  <p className="text-2xl font-black text-white mt-1">Running</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 flex items-center justify-between shadow-lg">
                <div>
                  <p className="text-xs text-slate-300 uppercase font-bold tracking-wider">Moteur de Décision</p>
                  <p className="text-base font-bold mt-1 text-white">Irrigation optimale calculée</p>
                </div>
                <BarChart3 className="w-8 h-8 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
        <p>© 2026 AGRI-ITRA • All rights reserved.</p>
        <p className="mt-2 sm:mt-0 font-medium">Smart Irrigation Platform for Research & Agriculture</p>
      </footer>

    </div>
  );
}