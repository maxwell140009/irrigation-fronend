// src/app/dashboard/Sidebar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Cpu, Droplets, Sprout, Settings, LogOut } from 'lucide-react';

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const menuItems = [
    { name: 'Vue d\'ensemble', icon: <LayoutDashboard className="w-6 h-6" />, href: '/dashboard' },
    { name: 'Capteurs & IoT', icon: <Cpu className="w-6 h-6" />, href: '/dashboard/sensors' },
    { name: 'Gestion Pompes', icon: <Droplets className="w-6 h-6" />, href: '/dashboard/pumps' },
    { name: 'Parcelles ITRA', icon: <Sprout className="w-6 h-6" />, href: '/dashboard/crops' },
    { name: 'Paramètres', icon: <Settings className="w-6 h-6" />, href: '/dashboard/settings' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <>
      {/* SIDEBAR DESKTOP / TABLETTE (inchangée, visible à partir de md) */}
      <aside className="w-24 lg:w-72 bg-white flex-col justify-between hidden md:flex transition-all">
        <div>
          {/* Logo sans bordure */}
          <div className="h-20 px-8 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-xl font-bold shadow-md shadow-emerald-100">
              🌱
            </div>
            <div className="hidden lg:block">
              <h1 className="font-extrabold text-slate-900 text-base tracking-tight">AGRI-ITRA</h1>
              <p className="text-sm text-slate-400 font-medium">Smart Irrigation</p>
            </div>
          </div>

          {/* Menu Links */}
          <nav className="p-6 space-y-3">
            {menuItems.map((item, index) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={index}
                  href={item.href}
                  className={`flex items-center gap-4 px-5 py-4 rounded-2xl text-base font-semibold transition-all ${
                    isActive 
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span className="hidden lg:inline">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Sidebar & Logout */}
        <div className="p-6 space-y-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-base font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all cursor-pointer"
          >
            <LogOut className="w-6 h-6 text-rose-600" />
            <span className="hidden lg:inline">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* BARRE DE NAVIGATION MOBILE (nouvelle, visible uniquement en dessous de md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 flex items-center justify-around px-1 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
        {menuItems.map((item, index) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={index}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-xl min-w-[56px] transition-all ${
                isActive ? 'text-emerald-600' : 'text-slate-400'
              }`}
            >
              <span className={isActive ? 'text-emerald-600' : 'text-slate-400'}>
                {React.cloneElement(item.icon, { className: 'w-5 h-5' })}
              </span>
              <span className="text-[9px] font-bold text-center leading-tight">
                {item.name.split(' ')[0]}
              </span>
            </Link>
          );
        })}

        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-xl min-w-[56px] text-rose-500"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[9px] font-bold">Sortir</span>
        </button>
      </nav>
    </>
  );
}