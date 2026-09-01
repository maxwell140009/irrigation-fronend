// src/app/register/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l'inscription");
      }

      // Redirection vers la page de connexion après succès
      router.push('/login');
    } catch (err: any) {
      setError(err.message || 'Impossible de joindre le serveur backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      
      {/* SECTION GAUCHE : FORMULAIRE D'INSCRIPTION */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-8 md:p-16 lg:p-20">
        
        {/* En-tête avec Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-lg sm:text-xl font-bold shadow-lg shadow-emerald-100">
            🌱
          </div>
          <div>
            <h1 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">AGRI-ITRA</h1>
            <p className="text-[11px] sm:text-xs text-slate-400 font-medium">Irrigation intelligente</p>
          </div>
        </div>

        {/* Corps du formulaire */}
        <div className="max-w-md w-full mx-auto my-auto py-8 sm:py-10">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Créer un compte</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2 font-medium">Rejoignez AGRI-ITRA pour gérer vos cultures et votre sol</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Nom complet</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </span>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kokou Maxime Akoussan"
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 sm:py-4 text-base font-medium text-slate-900 focus:outline-none focus:border-emerald-600 shadow-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Adresse e-mail</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </span>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maxime.akoussan@gmail.com"
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 sm:py-4 text-base font-medium text-slate-900 focus:outline-none focus:border-emerald-600 shadow-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Mot de passe</label>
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
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-12 py-3.5 sm:py-4 text-base font-medium text-slate-900 focus:outline-none focus:border-emerald-600 shadow-sm transition-all"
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
              className="w-full py-3.5 sm:py-4 px-8 rounded-2xl font-bold text-base text-white bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-200 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>S'inscrire</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-6 sm:my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-slate-50 px-4 text-slate-400 font-bold tracking-wider">OU</span>
            </div>
          </div>

          <button 
            type="button"
            className="w-full py-3.5 sm:py-4 px-8 rounded-2xl font-bold text-base text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm flex items-center justify-center gap-3 transition-all"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.17 21.31 7.22 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.6H1.18C.43 8.12 0 9.83 0 12s.43 3.88 1.18 5.4l4.09-3.16z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.17 2.69 1.18 6.6l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            <span>S'inscrire avec Google</span>
          </button>

          <p className="text-center text-sm text-slate-500 mt-6 sm:mt-8 font-medium">
            Vous avez déjà un compte ?{' '}
            <Link href="/login" className="font-bold text-emerald-600 hover:underline">
              Se connecter
            </Link>
          </p>
        </div>

        {/* Footer info */}
        <p className="text-xs text-slate-400 font-medium text-center">
          En vous inscrivant, vous acceptez nos Conditions d'utilisation et notre Politique de confidentialité.
        </p>

      </div>

      {/* SECTION DROITE : PREVIEW VISUEL (masquée sur mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-emerald-600 p-12 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-emerald-700 opacity-90" />
        
        <div className="relative z-10 w-full max-w-2xl bg-white/90 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/40 text-slate-900">
          <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold">
                🌱
              </div>
              <span className="font-extrabold text-lg text-slate-900">Suivi de la serre</span>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              Aperçu en direct
            </span>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-2xl flex items-center justify-between shadow-lg">
              <div>
                <p className="text-xs text-slate-400 font-bold">Température serre</p>
                <p className="text-4xl font-black mt-1">22°C</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-emerald-400 font-bold bg-emerald-950 px-3 py-1 rounded-full border border-emerald-500/30">
                  Optimal
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow-sm">
                <p className="text-xs font-bold text-emerald-100">Humidité du sol</p>
                <p className="text-3xl font-extrabold mt-2">67%</p>
              </div>
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                <p className="text-xs font-bold text-slate-400">Vent extérieur</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-2">2 m/s</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}