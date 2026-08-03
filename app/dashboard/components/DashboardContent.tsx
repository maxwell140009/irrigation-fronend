'use client';

import React, { useState, useEffect } from 'react';
import { Thermometer, Wind, Activity, Wifi, ShieldCheck, Power, Sliders, Cpu, Sprout, Server } from 'lucide-react';
import PhenologySelector from './PhenologySelector';
import { DashboardData, PhenologicalStageKey } from '@/types/irrigation';

interface DashboardContentProps {
  initialData: DashboardData;
}

export default function DashboardContent({ initialData }: DashboardContentProps) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [isPumpRunning, setIsPumpRunning] = useState<boolean>(initialData.pumpStatus);
  const [selectedDuration, setSelectedDuration] = useState(10);
  
  // États pour la gestion des parcelles dynamiques
  const [plots, setPlots] = useState<any[]>([]);
  const [selectedPlotId, setSelectedPlotId] = useState<number | null>(null);
  
  // États pour les données affichées
  const [parcelleInfo, setParcelleInfo] = useState({
    nom_zone: 'Sélectionnez une parcelle',
    mode: 'AUTOMATIQUE',
    superficie: 0,
    id_texture: 1
  });
  const [vitesseVent, setVitesseVent] = useState<number>(0);

  // 1. Charger la liste des parcelles au démarrage
  useEffect(() => {
    fetch('http://localhost:5000/api/parcelles')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlots(data);
          // Sélectionner la première parcelle par défaut
          const firstId = data[0].Id_parcelle || data[0].id_parcelle || data[0].id;
          setSelectedPlotId(Number(firstId));
        }
      })
      .catch((err) => console.error("Erreur chargement parcelles:", err));
  }, []);

  // 2. Mettre à jour les données dès que la parcelle sélectionnée change
  useEffect(() => {
    if (!selectedPlotId) return;

    const fetchPlotSpecificData = async () => {
      try {
        // Récupérer les détails de la parcelle active
        const parcelleRes = await fetch(`http://localhost:5000/api/parcelles/${selectedPlotId}`);
        if (parcelleRes.ok) {
          const plot = await parcelleRes.json();
          setParcelleInfo({
            nom_zone: plot.nom_zone || plot.nomZone || 'Parcelle sans nom',
            mode: plot.mode || 'AUTOMATIQUE',
            superficie: plot.superficie || 0,
            id_texture: plot.id_texture || plot.idTexture || 1
          });
        }

        // Récupérer les derniers relevés de capteurs pour cette parcelle
        const capteurRes = await fetch(`http://localhost:5000/api/donnees-capteurs/parcelle/${selectedPlotId}/dernier`);
        if (capteurRes.ok) {
          const capteurRecord = await capteurRes.json();
          if (capteurRecord && (capteurRecord.humidite_prct !== undefined || capteurRecord.valeur_brut !== undefined)) {
            setData((prev) => ({
              ...prev,
              soilHumidity: capteurRecord.humidite_prct ?? capteurRecord.valeurBrut ?? 0,
            }));
          }
        }

        // Récupérer les données climatiques associées au site ou à la zone
        const meteoRes = await fetch(`http://localhost:5000/api/donnees-climatiques/dernier`);
        if (meteoRes.ok) {
          const climaticRecord = await meteoRes.json();
          if (climaticRecord) {
            const moyenneTemp = Number(((climaticRecord.temperature_max + climaticRecord.temperature_min) / 2).toFixed(1)) || climaticRecord.temperature || 28;
            setVitesseVent(climaticRecord.vitesse_vent || climaticRecord.vitesseVent || 0);

            setData((prev) => ({
              ...prev,
              temperature: moyenneTemp,
              airHumidity: climaticRecord.humidite_air || climaticRecord.humiditeAir || 65,
            }));
          }
        }

      } catch (error) {
        console.error("Erreur lors de la synchronisation des données de la parcelle :", error);
      }
    };

    fetchPlotSpecificData();
    const interval = setInterval(fetchPlotSpecificData, 10000);
    return () => clearInterval(interval);
  }, [selectedPlotId]);

  const handleSelectStage = (stage: PhenologicalStageKey) => {
    setData((prev) => ({ ...prev, currentStage: stage }));
  };

  const handleManualTrigger = (durationMinutes: number) => {
    setIsPumpRunning(true);
    // Appel API optionnel pour déclencher la pompe sur la parcelle `selectedPlotId`
  };

  const handleEmergencyStop = () => {
    setIsPumpRunning(false);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 flex flex-col justify-between font-sans">
      
      <div className="space-y-8">
        
        {/* Sélecteur de Parcelle en Haut du Dashboard */}
        {plots.length > 0 && (
          <div className="bg-white p-4 rounded-2xl shadow-xs flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Parcelle active :</span>
            <select
              value={selectedPlotId || ''}
              onChange={(e) => setSelectedPlotId(Number(e.target.value))}
              className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl font-bold text-slate-800 text-sm focus:outline-emerald-600"
            >
              {plots.map((p) => {
                const id = p.Id_parcelle || p.id_parcelle || p.id;
                const name = p.nom_zone || p.nomZone;
                return (
                  <option key={id} value={id}>
                    {name} (Superficie: {p.superficie || 0} m²)
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {/* 1. SECTION HERO */}
        <div className="relative w-full h-[340px] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col justify-between p-8 text-white">
          <div 
            className="absolute inset-0 bg-cover bg-center z-0 scale-105 transform transition-transform duration-1000"
            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1586771107445-d3ca888129ff?q=80&w=1600&auto=format&fit=crop')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent z-10" />

          {/* Météo */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-xl px-5 py-3 rounded-2xl border border-white/10 shadow-lg">
              <div className="flex items-center gap-2.5">
                <Thermometer className="w-5 h-5 text-emerald-400" />
                <span className="text-base font-bold tracking-tight">{data.temperature}°C</span>
              </div>
              <div className="h-4 w-px bg-white/20" />
              <span className="text-xs text-slate-200 font-medium">Humidité Air : {data.airHumidity}%</span>
            </div>

            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xl px-5 py-3 rounded-2xl border border-white/10 shadow-lg">
              <Wind className="w-5 h-5 text-emerald-400" />
              <span className="text-xs font-semibold tracking-wide">Vent : {vitesseVent} m/s</span>
            </div>
          </div>

          {/* Infos Parcelle Active */}
          <div className="relative z-20 bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold tracking-wide mb-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Mode : {parcelleInfo.mode}
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white">{parcelleInfo.nom_zone}</h2>
              <p className="text-xs text-slate-300 mt-1">Superficie : {parcelleInfo.superficie} m²</p>
            </div>

            <div className="flex items-center gap-6 bg-black/20 px-6 py-3.5 rounded-2xl border border-white/5">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Statut Connexion</p>
                <p className="text-base font-black text-emerald-400 mt-0.5">Synchronisé</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. GRILLE BENTO : STATS & CAPTEURS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-[2rem] p-7 shadow-xs flex flex-col justify-between group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">Humidité Sol (Capteur)</span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-6">
              <div className="text-4xl font-black tracking-tight text-slate-900">{data.soilHumidity}%</div>
              <p className="text-xs text-emerald-600 font-semibold mt-1.5">Donnée temps réel de la parcelle</p>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-7 shadow-xs flex flex-col justify-between group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">Microcontrôleur ESP32</span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Cpu className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-6">
              <div className="text-4xl font-black tracking-tight text-slate-900">Actif</div>
              <p className="text-xs text-slate-400 font-medium mt-1.5">Collecte sol en cours</p>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-7 shadow-xs flex flex-col justify-between group">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">Alimentation Système</span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-6">
              <div className="text-4xl font-black tracking-tight text-slate-900">OK</div>
              <p className="text-xs text-slate-400 font-medium mt-1.5">Solaire + Batterie secours</p>
            </div>
          </div>
        </div>

        {/* 3. STADE PHÉNOLOGIQUE */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xs">
          <PhenologySelector 
            currentStage={data.currentStage} 
            onSelectStage={handleSelectStage} 
          />
        </div>

        {/* 4. PILOTAGE MANUEL */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <Sliders className="w-5 h-5" />
                </div>
                Pilotage Manuel de l'Irrigation
              </h3>
              <p className="text-xs text-slate-400 mt-1 ml-13">Déclenchement direct des vannes pour la parcelle active.</p>
            </div>
            <span className={`px-4 py-2 rounded-2xl text-xs font-bold tracking-wide shadow-xs ${isPumpRunning ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
              Statut Pompe : {isPumpRunning ? 'EN MARCHE' : 'ARRÊTÉE'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Durée de l'impulsion</label>
              <select 
                value={selectedDuration} 
                onChange={(e) => setSelectedDuration(Number(e.target.value))}
                disabled={isPumpRunning}
                className="w-full bg-slate-50 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-4">
              <button 
                onClick={() => isPumpRunning ? handleEmergencyStop() : handleManualTrigger(selectedDuration)}
                className={`flex-1 py-4 px-8 rounded-2xl font-bold text-sm tracking-wider uppercase text-white flex items-center justify-center gap-3 shadow-xl transition-all ${
                  isPumpRunning ? 'bg-rose-600 hover:bg-rose-500' : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                <Power className="w-5 h-5" />
                {isPumpRunning ? 'ARRÊT D\'URGENCE' : `LANCER L'IRRIGATION (${selectedDuration} MIN)`}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}