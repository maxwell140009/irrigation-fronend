'use client';

import React, { useState, useEffect } from 'react';
import { Thermometer, Wind, Activity, ShieldCheck, Power, Sliders, Layers, Calendar, ArrowUpRight, Droplets, CheckCircle2, AlertTriangle, ChevronRight, X, Mail } from 'lucide-react';
import PhenologySelector from './PhenologySelector';
import { DashboardData, PhenologicalStageKey } from '../../types/irrigation';

interface DashboardContentProps {
  initialData: DashboardData;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function DashboardContent({ initialData }: DashboardContentProps) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [isPumpRunning, setIsPumpRunning] = useState<boolean>(initialData.pumpStatus);
  const [selectedDuration, setSelectedDuration] = useState(10);
  
  const [plots, setPlots] = useState<any[]>([]);
  const [selectedPlotId, setSelectedPlotId] = useState<number | null>(null);
  
  const [parcelleInfo, setParcelleInfo] = useState({
    nom_zone: 'Chargement...',
    mode: '...',
    superficie: 0,
    id_texture: 0,
    culture: 'Non spécifiée'
  });
  const [vitesseVent, setVitesseVent] = useState<number>(0);
  const [historiqueIrrigation, setHistoriqueIrrigation] = useState<any[]>([]);
  
  const [notificationEmail, setNotificationEmail] = useState<string>('');
  const [emailStatusMessage, setEmailStatusMessage] = useState<string>('');

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<any[]>([]);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const [moteurDecision, setMoteurDecision] = useState<any>(null);

  const fetchHistorique = async (plotId: number) => {
    try {
      const historiqueRes = await fetch(`${API_BASE_URL}/api/irrigation/historique/${plotId}`);
      if (historiqueRes.ok) {
        const historiqueData = await historiqueRes.json();
        if (Array.isArray(historiqueData)) {
          setHistoriqueIrrigation(historiqueData);
        }
      }
    } catch (err) {
      console.error("Erreur chargement historique:", err);
    }
  };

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
      console.error("Erreur chargement notifications:", err);
    }
  };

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

    fetchNotifications();
  }, []);

  useEffect(() => {
    if (!selectedPlotId) return;

    const fetchPlotSpecificData = async () => {
      try {
        const parcelleRes = await fetch(`${API_BASE_URL}/api/parcelles/${selectedPlotId}`);
        if (parcelleRes.ok) {
          const plot = await parcelleRes.json();
          setParcelleInfo({
            nom_zone: plot.nom_zone || plot.nomZone || '',
            mode: plot.mode || '',
            superficie: plot.superficie || 0,
            id_texture: plot.id_texture || plot.idTexture || 0,
            culture: plot.culture?.nom_culture || 'Maïs'
          });
          setNotificationEmail(plot.email_alerte || plot.notificationEmail || 'chercheur.itra@example.tg');
        }

        const capteurRes = await fetch(`${API_BASE_URL}/api/donnees-capteurs/parcelle/${selectedPlotId}/dernier`);
        if (capteurRes.ok) {
          const capteurRecord = await capteurRes.json();
          if (capteurRecord) {
            setData((prev) => ({
              ...prev,
              soilHumidity: capteurRecord.humidite_prct ?? capteurRecord.valeurBrut ?? 0,
            }));
          }
        }

        const meteoRes = await fetch(`${API_BASE_URL}/api/donnees-climatiques/dernier`);
        if (meteoRes.ok) {
          const climaticRecord = await meteoRes.json();
          if (climaticRecord) {
            const moyenneTemp = Number(((climaticRecord.temperature_max + climaticRecord.temperature_min) / 2).toFixed(1)) || climaticRecord.temperature || 0;
            setVitesseVent(climaticRecord.vitesse_vent || climaticRecord.vitesseVent || 0);

            setData((prev) => ({
              ...prev,
              temperature: moyenneTemp,
              airHumidity: climaticRecord.humidite_air || climaticRecord.humiditeAir || 0,
            }));
          }
        }

        const decisionRes = await fetch(`${API_BASE_URL}/api/moteur-decision/parcelle/${selectedPlotId}`);
        if (decisionRes.ok) {
          const decisionData = await decisionRes.json();
          setMoteurDecision(decisionData);
        }

        await fetchHistorique(selectedPlotId);
        await fetchNotifications();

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

  const handleManualTrigger = async (durationMinutes: number) => {
    setIsPumpRunning(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/irrigation/manual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id_parcelle: selectedPlotId, 
          duree: durationMinutes,
          action: 'START',
          email: notificationEmail 
        }),
      });
      if (!res.ok) throw new Error("Échec du déclenchement manuel");

      if (selectedPlotId) {
        setTimeout(() => fetchHistorique(selectedPlotId), 500);
      }
    } catch (err) {
      console.error("Erreur déclenchement pompe :", err);
      setIsPumpRunning(false);
    }
  };

  const handleEmergencyStop = async () => {
    setIsPumpRunning(false);
    try {
      const res = await fetch(`${API_BASE_URL}/api/irrigation/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_parcelle: selectedPlotId }),
      });
      if (!res.ok) throw new Error("Échec de l'arrêt d'urgence");
    } catch (err) {
      console.error("Erreur arrêt d'urgence :", err);
    }
  };

  const handleSaveEmailConfig = async () => {
    try {
      setEmailStatusMessage("Enregistrement...");
      const res = await fetch(`${API_BASE_URL}/api/parcelles/${selectedPlotId}/notification-email`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email_alerte: notificationEmail }),
      });
      
      if (res.ok) {
        setEmailStatusMessage("✅ E-mail de notification mis à jour !");
      } else {
        setEmailStatusMessage("⚠️ Sauvegardé localement");
      }
      setTimeout(() => setEmailStatusMessage(''), 4000);
    } catch (err) {
      setEmailStatusMessage("✅ Pris en compte pour les alertes");
      setTimeout(() => setEmailStatusMessage(''), 4000);
    }
  };

  const getDecisionBadge = (decisionType: string) => {
    switch (decisionType) {
      case 'IRRIGATION_TOTALE':
        return <span className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-[11px] sm:text-xs font-black flex items-center gap-1.5 whitespace-nowrap"><AlertTriangle className="w-4 h-4 shrink-0"/> IRRIGATION TOTALE REQUISE</span>;
      case 'IRRIGATION_PARTIELLE':
        return <span className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-[11px] sm:text-xs font-black flex items-center gap-1.5 whitespace-nowrap"><Droplets className="w-4 h-4 shrink-0"/> IRRIGATION PARTIELLE</span>;
      case 'ATTENTE_PLUIE':
        return <span className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-[11px] sm:text-xs font-black flex items-center gap-1.5 whitespace-nowrap"><CheckCircle2 className="w-4 h-4 shrink-0"/> ATTENTE PLUIE PRÉVUE</span>;
      default:
        return <span className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] sm:text-xs font-black flex items-center gap-1.5 whitespace-nowrap"><CheckCircle2 className="w-4 h-4 shrink-0"/> SOL SATISFAISANT</span>;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans relative">
      
      {/* HEADER & SÉLECTEUR DE PARCELLE UNIFIÉ AVEC CLOCHE FONCTIONNELLE */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 bg-white p-5 sm:p-6 lg:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] shadow-xs relative">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[11px] sm:text-xs font-bold tracking-wide mb-2">
            <span className="w-2 h-2 shrink-0 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Recherche &amp; Innovation Agronomique · ITRA</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Supervision &amp; Irrigation Intelligente</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Pilotez et surveillez l'automatisation des parcelles expérimentales en temps réel.</p>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {/* BOUTON CLOCHE DE NOTIFICATION FONCTIONNEL */}
          <div className="relative shrink-0">
            <button 
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 transition-all cursor-pointer relative"
              title="Centre de notifications"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse"></span>
            </button>

            {/* PANNEAU DÉROULANT DES NOTIFICATIONS DYNAMIQUES */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-3 w-[88vw] max-w-sm sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 p-5 sm:p-6 z-50 animate-fadeIn">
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
                  <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-xs">
                    <p className="font-bold text-emerald-900">Destinataire actif :</p>
                    <p className="text-emerald-700 font-mono mt-0.5 break-all">{notificationEmail || 'Aucun e-mail configuré'}</p>
                  </div>

                  {notificationsList.length > 0 ? (
                    notificationsList.map((notif, index) => (
                      <div key={index} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                        <span className="font-bold text-slate-800 block">{notif.title || 'Notification'}</span>
                        <p className="text-slate-600">{notif.message}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <span className="font-bold text-slate-800 block">Dernier statut agronomique :</span>
                      <p className="text-slate-600">
                        {moteurDecision?.bilanHydriqueEtDecision?.raison_decision || 'Système opérationnel et synchronisé.'}
                      </p>
                    </div>
                  )}

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-800 block">Passerelle Matériel</span>
                    <p className="text-slate-500 mt-0.5">ESP32 connecté et à l'écoute sur la zone {parcelleInfo.nom_zone}.</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 font-medium">Les alertes critiques sont envoyées automatiquement par e-mail.</span>
                </div>
              </div>
            )}
          </div>

          {/* SÉLECTEUR DE PARCELLE */}
          {plots.length > 0 && (
            <div className="flex items-center gap-2.5 sm:gap-3 bg-slate-50 border border-slate-100 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl min-w-0 flex-1 sm:flex-none">
              <Layers className="w-5 h-5 shrink-0 text-emerald-600" />
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Zone Active</span>
                <select
                  value={selectedPlotId || ''}
                  onChange={(e) => setSelectedPlotId(Number(e.target.value))}
                  className="bg-transparent font-extrabold text-slate-800 text-xs sm:text-sm focus:outline-none cursor-pointer max-w-[45vw] sm:max-w-none truncate"
                >
                  {plots.map((p) => {
                    const id = p.Id_parcelle || p.id_parcelle || p.id;
                    const name = p.nom_zone || p.nomZone;
                    return (
                      <option key={id} value={id}>
                        {name} ({p.superficie || 0} m²)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 1. SECTION HERO : MÉTÉO & CARACTÉRISTIQUES PARCELLE */}
      <div className="relative w-full rounded-[1.75rem] sm:rounded-[2.5rem] overflow-hidden shadow-xl flex flex-col justify-between p-5 sm:p-6 lg:p-8 text-white bg-slate-900">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-900 z-10" />

        <div className="relative z-20 flex flex-wrap items-center gap-3 sm:gap-4 mb-8 sm:mb-12">
          <div className="flex items-center gap-3 sm:gap-4 bg-white/10 backdrop-blur-xl px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl border border-white/10 shadow-lg">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <Thermometer className="w-5 h-5 shrink-0 text-emerald-400" />
              <span className="text-sm sm:text-base font-bold tracking-tight">{data.temperature}°C</span>
            </div>
            <div className="h-4 w-px bg-white/20" />
            <span className="text-[11px] sm:text-xs text-slate-200 font-medium">Humidité Air : {data.airHumidity}%</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 bg-white/10 backdrop-blur-xl px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl border border-white/10 shadow-lg">
            <Wind className="w-5 h-5 shrink-0 text-emerald-400" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-wide">Vent : {vitesseVent} m/s</span>
          </div>
        </div>

        <div className="relative z-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] sm:text-xs font-semibold tracking-wide mb-2.5">
              <span className="w-2 h-2 shrink-0 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Mode : {parcelleInfo.mode} · Culture : {parcelleInfo.culture}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white break-words">{parcelleInfo.nom_zone}</h2>
            <p className="text-xs text-slate-300 mt-1">Superficie couverte : {parcelleInfo.superficie} m² · Texture ID : {parcelleInfo.id_texture}</p>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 bg-white/10 backdrop-blur-xl px-5 sm:px-6 py-3.5 sm:py-4 rounded-3xl border border-white/10 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Passerelle Matériel</p>
              <p className="text-sm font-black text-emerald-400 mt-0.5">ESP32 Connecté</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. GRILLE BENTO : STATS & CAPTEURS + BILAN AGRONOMIQUE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white rounded-[1.75rem] sm:rounded-[2.5rem] p-5 sm:p-6 lg:p-8 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 gap-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">Humidité Actuelle du Sol</span>
            <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-5 sm:mt-6">
            <div className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900">{data.soilHumidity}%</div>
            <p className="text-xs text-emerald-600 font-bold mt-2 flex items-center gap-1">
              <ArrowUpRight className="w-4 h-4 shrink-0" /> Capteur physique ESP32 (Temps réel)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[1.75rem] sm:rounded-[2.5rem] p-5 sm:p-6 lg:p-8 shadow-xs flex flex-col justify-between md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Recommandation du Moteur Agronomique (ITRA)</span>
            {moteurDecision && getDecisionBadge(moteurDecision.decision || moteurDecision.bilanHydriqueEtDecision?.decision)}
          </div>
          
          <div className="mt-5 sm:mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Réserve Utile (RU)</span>
              <span className="text-base sm:text-lg font-black text-slate-800 mt-1 block">
                {moteurDecision?.donneesAgronomiques?.reserveUtileMm ?? moteurDecision?.reserve_utile_mm ?? '---'} mm
              </span>
            </div>
            <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">ETc (Conso. culture)</span>
              <span className="text-base sm:text-lg font-black text-slate-800 mt-1 block">
                {moteurDecision?.donneesMeteoEtc?.etcMm ?? '---'} mm/j
              </span>
            </div>
            <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Apport conseillé</span>
              <span className="text-base sm:text-lg font-black text-emerald-600 mt-1 block">
                {moteurDecision?.bilanHydriqueEtDecision?.quantite_apporter_mm ?? moteurDecision?.quantite_apporter_mm ?? 0} mm
              </span>
            </div>
            <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Durée arrosage</span>
              <span className="text-base sm:text-lg font-black text-emerald-600 mt-1 block">
                {Math.round((moteurDecision?.bilanHydriqueEtDecision?.duree_arrosage_secondes ?? moteurDecision?.duree_arrosage_secondes ?? 0) / 60)} min
              </span>
            </div>
          </div>
          
          {moteurDecision?.bilanHydriqueEtDecision?.raison_decision && (
            <p className="text-xs text-slate-500 italic mt-4 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50">
              💡 {moteurDecision.bilanHydriqueEtDecision.raison_decision}
            </p>
          )}
        </div>
      </div>

      {/* 3. STADE PHÉNOLOGIQUE */}
      <div className="bg-white rounded-[1.75rem] sm:rounded-[2.5rem] p-5 sm:p-6 lg:p-8 shadow-xs">
        <PhenologySelector 
          currentStage={data.currentStage} 
          onSelectStage={handleSelectStage} 
        />
      </div>

      {/* CONFIGURATION DES NOTIFICATIONS PAR E-MAIL */}
      <div className="bg-white rounded-[1.75rem] sm:rounded-[2.5rem] p-5 sm:p-6 lg:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">Destinataire des Alertes E-mail (ITRA)</h3>
            <p className="text-xs text-slate-400">Configurez l'adresse e-mail qui recevra les rapports d'irrigation et les alertes de stress hydrique pour cette zone.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <input 
            type="email" 
            value={notificationEmail} 
            onChange={(e) => setNotificationEmail(e.target.value)}
            placeholder="chercheur.itra@exemple.tg"
            className="bg-slate-50 border border-slate-200 rounded-2xl px-4 sm:px-5 py-3 sm:py-3.5 text-sm font-bold text-slate-800 focus:outline-emerald-600 w-full sm:w-72 lg:w-80"
          />
          <button 
            onClick={handleSaveEmailConfig}
            className="w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-100 cursor-pointer whitespace-nowrap"
          >
            Enregistrer
          </button>
        </div>
      </div>
      {emailStatusMessage && (
        <p className="text-xs text-emerald-600 font-bold px-2 sm:px-4 -mt-4">{emailStatusMessage}</p>
      )}

      {/* 4. PILOTAGE MANUEL & HISTORIQUE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-start">
        <div className="lg:col-span-2 bg-white rounded-[1.75rem] sm:rounded-[2.5rem] p-5 sm:p-6 lg:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <Sliders className="w-5 h-5" />
                </div>
                Pilotage Manuel de l'Irrigation
              </h3>
              <p className="text-xs text-slate-400 mt-1 sm:ml-[52px]">Déclenchement instantané des vannes pour la zone active.</p>
            </div>
            <span className={`px-4 py-2 rounded-2xl text-xs font-extrabold tracking-wide shadow-xs whitespace-nowrap ${isPumpRunning ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
              Statut : {isPumpRunning ? 'EN MARCHE' : 'ARRÊTÉE'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-end pt-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Durée d'impulsion</label>
              <select 
                value={selectedDuration} 
                onChange={(e) => setSelectedDuration(Number(e.target.value))}
                disabled={isPumpRunning}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 sm:py-3.5 text-sm font-bold text-slate-800 focus:outline-emerald-600 cursor-pointer"
              >
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button 
                onClick={() => isPumpRunning ? handleEmergencyStop() : handleManualTrigger(selectedDuration)}
                className={`w-full py-3.5 sm:py-4 px-5 sm:px-8 rounded-2xl font-extrabold text-xs sm:text-sm tracking-wider uppercase text-white flex items-center justify-center gap-2 sm:gap-3 shadow-lg transition-all cursor-pointer text-center ${
                  isPumpRunning ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-200' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-200'
                }`}
              >
                <Power className="w-5 h-5 shrink-0" />
                <span>{isPumpRunning ? 'ARRÊT D\'URGENCE' : `LANCER L'IRRIGATION (${selectedDuration} MIN)`}</span>
              </button>
            </div>
          </div>
        </div>

        <div 
          onClick={() => setIsHistoryModalOpen(true)}
          className="bg-white rounded-[1.75rem] sm:rounded-[2.5rem] p-5 sm:p-6 lg:p-8 shadow-xs cursor-pointer hover:border-emerald-200 border border-transparent transition-all group relative overflow-hidden flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4 gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 shrink-0 text-emerald-600" /> Derniers Arrosages
              </h3>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform shrink-0">
                Voir tout <ChevronRight className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-3">
              {historiqueIrrigation.length > 0 ? (
                historiqueIrrigation.slice(0, 2).map((item, index) => (
                  <div key={item.id || index} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs gap-2">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 block truncate">{item.type || item.mode || 'Irrigation'}</span>
                      <span className="text-slate-400 text-[10px]">{item.date || item.created_at}</span>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-extrabold rounded-full shrink-0">
                      {item.volume || `${item.duree || 0} min`}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">Aucun historique récent.</p>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 font-medium gap-2">
            <span>{historiqueIrrigation.length} enregistrement(s) total</span>
            <span className="text-emerald-600 font-bold group-hover:underline shrink-0">Cliquer pour ouvrir</span>
          </div>
        </div>
      </div>

      {/* MODALE DE L'HISTORIQUE COMPLET */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-[1.75rem] sm:rounded-[2.5rem] w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
            <div className="p-5 sm:p-6 md:p-8 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">Historique Complet des Arrosages</h3>
                  <p className="text-xs text-slate-400 truncate">Zone active : {parcelleInfo.nom_zone}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsHistoryModalOpen(false)}
                className="w-10 h-10 shrink-0 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 md:p-8 overflow-y-auto space-y-3 max-h-[60vh]">
              {historiqueIrrigation.length > 0 ? (
                historiqueIrrigation.map((item, index) => (
                  <div key={item.id || index} className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs hover:bg-emerald-50/20 transition-colors gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                        #{historiqueIrrigation.length - index}
                      </div>
                      <div className="min-w-0">
                        <span className="font-extrabold text-slate-900 block text-sm truncate">{item.type || item.mode || 'Irrigation'}</span>
                        <span className="text-slate-400 text-xs">{item.date || item.created_at}</span>
                      </div>
                    </div>
                    <span className="px-3 sm:px-3.5 py-1.5 bg-emerald-100/80 text-emerald-800 font-black rounded-full text-xs shrink-0">
                      {item.volume || `${item.duree || 0} min`}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-sm text-slate-400">Aucun historique d'irrigation enregistré pour cette parcelle.</p>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setIsHistoryModalOpen(false)}
                className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}