// src/app/dashboard/components/Header.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bell, User } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function Header() {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<any[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Charger les notifications dynamiques depuis le backend au montage
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/notifications`);
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            setNotificationsList(json.data);
          }
        }
      } catch (err) {
        console.error("Erreur chargement notifications du header:", err);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <header className="min-h-16 sm:h-20 bg-white px-3 sm:px-6 lg:px-8 py-2.5 sm:py-0 flex items-center justify-between gap-2 sm:gap-4 shrink-0 relative z-40">
      
      {/* BARRE DE RECHERCHE : plein écran sur mobile via une icône, visible directement à partir de sm */}
      <div className="hidden sm:flex items-center gap-4 w-full max-w-xs md:max-w-sm lg:w-96">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Rechercher capteur, parcelle, action..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Icône de recherche seule sur mobile, ouvre une barre en overlay */}
      <button
        onClick={() => setIsSearchOpen(!isSearchOpen)}
        className="sm:hidden p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 shrink-0"
        title="Rechercher"
      >
        <Search className="w-5 h-5" />
      </button>

      {isSearchOpen && (
        <div className="sm:hidden absolute top-full left-0 right-0 bg-white p-3 border-b border-slate-100 shadow-lg z-40">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              autoFocus
              placeholder="Rechercher..." 
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 sm:gap-4 relative shrink-0">
        
        {/* BOUTON CLOCHE DE NOTIFICATION INTERACTIF */}
        <div className="relative">
          <button 
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all cursor-pointer"
            title="Centre de notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-600 rounded-full animate-pulse"></span>
          </button>

          {/* PANNEAU DÉROULANT DES NOTIFICATIONS */}
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-3 w-[88vw] max-w-sm sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 p-5 sm:p-6 z-50 animate-fadeIn text-slate-900">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  🔔 Centre d'Alertes ITRA
                </h3>
                <button 
                  onClick={() => setIsNotificationsOpen(false)}
                  className="text-xs text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
                >
                  Fermer
                </button>
              </div>

              <div className="py-4 space-y-3 max-h-72 overflow-y-auto">
                {notificationsList.length > 0 ? (
                  notificationsList.map((notif, index) => (
                    <div key={index} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <span className="font-bold text-slate-800 block">{notif.title || 'Notification'}</span>
                      <p className="text-slate-600">{notif.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <span className="font-bold text-slate-800 block">Statut du Système</span>
                    <p className="text-slate-600">Aucune nouvelle alerte critique. Tous les systèmes fonctionnent normalement.</p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-medium">Synchronisé en temps réel avec le serveur NestJS.</span>
              </div>
            </div>
          )}
        </div>

        {/* Lien cliquable vers les paramètres sans bordure gauche */}
        <Link 
          href="/dashboard/settings" 
          className="flex items-center gap-2 sm:gap-4 sm:pl-4 group transition-all cursor-pointer min-w-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xs">
            <User className="w-5 h-5" />
          </div>
          <div className="hidden md:block text-left min-w-0">
            <span className="block text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition-colors truncate">Opérateur ITRA</span>
            <span className="block text-xs text-slate-400 truncate">Administrateur</span>
          </div>
        </Link>
      </div>
    </header>
  );
}