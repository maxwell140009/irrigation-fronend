'use client';

import React, { useState, useEffect } from 'react';
import { Droplets, Power, ShieldCheck, Play, Square, Settings2, Layers, Clock } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function PumpsPage() {
  const [pumpActive, setPumpActive] = useState(false);
  const [modeAuto, setModeAuto] = useState(true);
  const [plots, setPlots] = useState<any[]>([]);
  const [selectedPlotId, setSelectedPlotId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [dureeMinutes, setDureeMinutes] = useState<number>(10); // Durée paramétrable

  // Charger la liste des parcelles pour cibler la bonne électrovanne/pompe
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/parcelles`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlots(data);
          const firstId = data[0].Id_parcelle || data[0].id_parcelle || data[0].id;
          setSelectedPlotId(Number(firstId));
        }
      })
      .catch((err) => console.error("Erreur chargement parcelles:", err));
  }, []);

  // Fonction pour envoyer le signal d'allumage/extinction vers le backend (qui transmet à l'ESP32)
  const handleTogglePump = async () => {
    if (!selectedPlotId) {
      alert("Veuillez sélectionner une parcelle cible.");
      return;
    }

    const nextState = !pumpActive;
    setLoading(true);

    try {
      const endpoint = nextState ? `${API_BASE_URL}/api/irrigation/manual` : `${API_BASE_URL}/api/irrigation/stop`;
      
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id_parcelle: selectedPlotId, 
          duree: dureeMinutes // Utilisation de la durée dynamique
        }),
      });

      if (res.ok) {
        setPumpActive(nextState);
      } else {
        const errData = await res.json();
        alert("Erreur lors de la communication avec l'ESP32 : " + (errData.message || 'Erreur serveur'));
      }
    } catch (err) {
      console.error("Erreur réseau :", err);
      alert("Impossible de joindre le serveur de commande.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      
      {/* Header & Sélection de Parcelle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold tracking-wide mb-2">
            <Droplets className="w-3.5 h-3.5" />
            Actionneurs &amp; Vanneurs • ITRA
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Gestion des Pompes &amp; Électrovannes</h1>
          <p className="text-sm text-slate-400 mt-1">Contrôle manuel direct et transmission du signal d'activation vers l'ESP32.</p>
        </div>

        <div className="flex items-center gap-4">
          {plots.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-2xl">
              <Layers className="w-4 h-4 text-emerald-600" />
              <select
                value={selectedPlotId || ''}
                onChange={(e) => setSelectedPlotId(Number(e.target.value))}
                className="bg-transparent font-extrabold text-slate-800 text-xs focus:outline-none cursor-pointer"
              >
                {plots.map((p) => {
                  const id = p.Id_parcelle || p.id_parcelle || p.id;
                  const name = p.nom_zone || p.nomZone;
                  return (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <span className={`px-4 py-2 rounded-2xl text-xs font-bold ${pumpActive ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
            Statut : {pumpActive ? 'EN MARCHE' : 'ARRÊTÉE'}
          </span>
        </div>
      </div>

      {/* Panneau de contrôle principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Contrôle direct */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xs flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Power className="w-5 h-5 text-emerald-600" /> Commande Directe ESP32
            </h3>
            <p className="text-xs text-slate-400 mt-1">Envoi d'une trame de commande instantanée vers la vanne.</p>
          </div>

          <div className="my-2 text-center">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center transition-all shadow-xl ${
              pumpActive ? 'bg-emerald-600 text-white shadow-emerald-200 animate-bounce' : 'bg-slate-100 text-slate-400'
            }`}>
              <Droplets className="w-10 h-10" />
            </div>
            <p className="text-sm font-bold mt-4 text-slate-700">{pumpActive ? `Signal actif (${dureeMinutes} min)` : 'Pompe en veille'}</p>
          </div>

          {/* Réglage rapide de la durée d'arrosage manuel */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-600" /> Durée du cycle manuel (min)
            </label>
            <input 
              type="number" 
              min="1" 
              max="60"
              value={dureeMinutes} 
              onChange={(e) => setDureeMinutes(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <button 
            onClick={handleTogglePump}
            disabled={loading}
            className={`w-full py-4 rounded-2xl font-bold text-sm tracking-wider uppercase text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
              pumpActive ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-200' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-200'
            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {pumpActive ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{loading ? 'Transmission...' : pumpActive ? "Arrêter la pompe" : "Démarrer l'irrigation"}</span>
          </button>
        </div>

        {/* Configuration Automatique */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-emerald-600" /> Paramètres d'Automatisation ITRA
              </h3>
              <button 
                onClick={() => setModeAuto(!modeAuto)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  modeAuto ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {modeAuto ? 'Mode Automatique Actif' : 'Mode Manuel'}
              </button>
            </div>
            <p className="text-xs text-slate-400">Règles de déclenchement selon l'humidité critique mesurée par l'ESP32 sur la parcelle.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Seuil critique d'irrigation</span>
                <span className="text-emerald-600">&lt; 40%</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full w-[40%]" />
              </div>
              <p className="text-[10px] text-slate-400">Déclenchement automatique dès que le sol s'assèche.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Durée maximale par cycle</span>
                <span className="text-emerald-600">15 minutes</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full w-[75%]" />
              </div>
              <p className="text-[10px] text-slate-400">Sécurité anti-engorgement des sols expérimentaux.</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Protection thermique moteur active
            </span>
            <span>Liaison API / ESP32 Opérationnelle</span>
          </div>
        </div>

      </div>

    </div>
  );
}