'use client';

import React, { useState } from 'react';
import { Settings, Server, Bell, Shield, Check, User } from 'lucide-react';

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold tracking-wide mb-2">
            <Settings className="w-3.5 h-3.5" />
            Configuration Système
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Paramètres de la Plateforme</h1>
          <p className="text-sm text-slate-400 mt-1">Gestion des accès API, connexions ESP32 et préférences du compte.</p>
        </div>

        <button 
          onClick={handleSave}
          className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 transition-all cursor-pointer active:scale-95"
        >
          {saved ? <Check className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
          <span>{saved ? 'Modifications enregistrées' : 'Enregistrer'}</span>
        </button>
      </div>

      {/* Blocs de configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Connexion Backend API */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Passerelle Backend NestJS</h3>
              <p className="text-xs text-slate-400">Configuration des points de terminaison IoT</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">URL du Serveur API</label>
              <input 
                type="text" 
                defaultValue="http://192.168.0.29:5000/api/v1" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Clé d'authentification JWT</label>
              <input 
                type="password" 
                defaultValue="************************" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>
        </div>

        {/* Sécurité et Notifications */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Sécurité &amp; Alertes</h3>
              <p className="text-xs text-slate-400">Notifications automatiques en cas de panne capteur</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <p className="text-sm font-bold text-slate-800">Alertes SMS / Telegram</p>
                <p className="text-xs text-slate-400">Alerter si l'humidité descend sous 30%</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-emerald-600 rounded cursor-pointer" />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <p className="text-sm font-bold text-slate-800">Redémarrage automatique ESP32</p>
                <p className="text-xs text-slate-400">En cas de perte de signal prolongée (&gt;10 min)</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-emerald-600 rounded cursor-pointer" />
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
