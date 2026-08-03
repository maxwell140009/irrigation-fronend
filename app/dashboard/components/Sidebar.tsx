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
    <aside className="w-24 lg:w-72 bg-white flex flex-col justify-between hidden md:flex transition-all">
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
  );
}