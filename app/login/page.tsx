// src/app/login/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'technicien' | 'utilisateur'>('utilisateur');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Utilisation d'une URL de secours explicite si process.env n'est pas chargé
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la connexion');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role || role);
      
      if (role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Impossible de joindre le serveur backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      
      {/* SECTION GAUCHE : FORMULAIRE DE CONNEXION */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 md:p-16 lg:p-20">
        
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-100">
            🌱
          </div>
          <div>
            <h1 className="font-extrabold text-slate-900 text-lg tracking-tight">AGRI-ITRA</h1>
            <p className="text-xs text-slate-400 font-medium">Smart Irrigation</p>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto my-auto py-8">
          <div className="mb-6">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Sign In</h2>
            <p className="text-base text-slate-500 mt-2 font-medium">Sélectionnez votre rôle et connectez-vous</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* SÉLECTION DU RÔLE */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Rôle de connexion</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'admin' | 'technicien' | 'utilisateur')}
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-base font-medium text-slate-900 focus:outline-none focus:border-emerald-600 shadow-sm transition-all cursor-pointer appearance-none"
                >
                  <option value="utilisateur">Utilisateur</option>
                  <option value="technicien">Technicien</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </span>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@itra.tg"
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-base font-medium text-slate-900 focus:outline-none focus:border-emerald-600 shadow-sm transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-bold text-slate-700">Password</label>
                <Link href="/forgot-password" className="text-xs font-bold text-emerald-600 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </span>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-12 py-4 text-base font-medium text-slate-900 focus:outline-none focus:border-emerald-600 shadow-sm transition-all"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 px-8 rounded-2xl font-bold text-base text-white bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-200 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

        </div>

        <p className="text-xs text-slate-400 font-medium text-center">
          AGRI-ITRA • Plateforme d'irrigation intelligente sous contrat ITRA.
        </p>

      </div>

      {/* SECTION DROITE : PREVIEW VISUEL */}
      <div className="hidden lg:flex lg:w-1/2 bg-emerald-600 p-12 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-emerald-700 opacity-90" />
        
        <div className="relative z-10 w-full max-w-2xl bg-white/90 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/40 text-slate-900">
          <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold">
                🌱
              </div>
              <span className="font-extrabold text-lg text-slate-900">Greenhouse Monitoring</span>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              Live Preview
            </span>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-2xl flex items-center justify-between shadow-lg">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Modélisation ETc</p>
                <p className="text-3xl font-black mt-1">Actif (ITRA)</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-emerald-400 font-bold bg-emerald-950 px-3 py-1 rounded-full border border-emerald-500/30">
                  Optimal
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow-sm">
                <p className="text-xs uppercase font-bold text-emerald-100">Humidité Sol</p>
                <p className="text-3xl font-extrabold mt-2">67%</p>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                <p className="text-xs uppercase font-bold text-slate-400">Pompe ESP32</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-2">Auto</p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}