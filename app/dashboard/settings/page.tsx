'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Server, Bell, Shield, Check, Printer, FileText, Layers, Sliders, Calendar, Filter, CheckSquare, Square } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  
  // États pour les parcelles et la sélection
  const [plots, setPlots] = useState<any[]>([]);
  const [selectedPlotId, setSelectedPlotId] = useState<number | null>(null);
  const [selectedPlotName, setSelectedPlotName] = useState<string>('');
  const [parcelleDetails, setParcelleDetails] = useState<any>(null);

  // États pour le paramétrage des notifications
  const [notificationConfig, setNotificationConfig] = useState({
    smsTelegramEnabled: true,
    espAutoRestart: true,
    humidityThreshold: 30,
    emailAlerts: true,
    recipientEmail: 'chercheur.itra@togo.agri',
    phoneNumber: '+228 90 00 00 00'
  });

  // États pour l'historique, le moteur de décision et les filtres de rapports
  const [historiqueIrrigation, setHistoriqueIrrigation] = useState<any[]>([]);
  const [moteurDecisionData, setMoteurDecisionData] = useState<any>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Filtres pour le rapport d'évolution
  const [dateRange, setDateRange] = useState<'all' | '7days' | '30days' | 'today'>('all');
  
  // Options d'affichage du rapport personnalisé
  const [reportOptions, setReportOptions] = useState({
    includePlotInfo: true,
    includeDecisionEngine: true,
    includeHistoryTable: true,
    includeSummaryStats: true,
  });

  // 1. Charger la liste des parcelles au démarrage
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/parcelles`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlots(data);
          const firstId = data[0].Id_parcelle || data[0].id_parcelle || data[0].id;
          setSelectedPlotId(Number(firstId));
          setSelectedPlotName(data[0].nom_zone || data[0].nomZone || 'Parcelle');
        }
      })
      .catch((err) => console.error("Erreur chargement parcelles:", err));
  }, []);

  // 2. Charger l'historique, les détails de la parcelle et le moteur de décision dès que la parcelle change
  useEffect(() => {
    if (!selectedPlotId) return;

    const currentPlot = plots.find(p => (p.Id_parcelle || p.id_parcelle || p.id) === selectedPlotId);
    if (currentPlot) {
      setSelectedPlotName(currentPlot.nom_zone || currentPlot.nomZone || 'Parcelle');
      setParcelleDetails(currentPlot);
    }

    setLoadingHistory(true);

    // Récupération de l'historique d'irrigation
    fetch(`${API_BASE_URL}/api/irrigation/historique/${selectedPlotId}`)
      .then((res) => res.json())
      .then((data) => {
        setHistoriqueIrrigation(Array.isArray(data) ? data : []);
        setLoadingHistory(false);
      })
      .catch((err) => {
        console.error("Erreur chargement historique:", err);
        setHistoriqueIrrigation([]);
        setLoadingHistory(false);
      });

    // Récupération des données du Moteur de Décision NestJS
    fetch(`${API_BASE_URL}/api/moteur-decision/parcelle/${selectedPlotId}`)
      .then((res) => res.json())
      .then((data) => {
        setMoteurDecisionData(data);
      })
      .catch((err) => {
        console.error("Erreur chargement moteur de décision:", err);
        setMoteurDecisionData(null);
      });

  }, [selectedPlotId, plots]);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePrintReport = () => {
    window.print();
  };

  // Filtrage de l'historique corrigé pour la comparaison locale (Aujourd'hui, 7j, 30j, Tout)
  const filteredHistory = historiqueIrrigation.filter((item) => {
    if (dateRange === 'all') return true;
    
    const itemDateStr = item.date || item.created_at;
    if (!itemDateStr) return false;
    
    const itemDate = new Date(itemDateStr);
    const now = new Date();
    
    if (dateRange === 'today') {
      // Comparaison stricte Année / Mois / Jour en heure locale pour éviter les décalages UTC
      return (
        itemDate.getDate() === now.getDate() &&
        itemDate.getMonth() === now.getMonth() &&
        itemDate.getFullYear() === now.getFullYear()
      );
    }
    
    const diffTime = Math.abs(now.getTime() - itemDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (dateRange === '7days') return diffDays <= 7;
    if (dateRange === '30days') return diffDays <= 30;
    
    return true;
  });

  // Calculs statistiques sur la sélection filtrée
  const totalDureeMinutes = filteredHistory.reduce((acc, curr) => acc + (Number(curr.duree) || 0), 0);

  const toggleReportOption = (key: keyof typeof reportOptions) => {
    setReportOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans print:bg-white print:p-0">
      
      {/* Header (masqué lors de l'impression) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-xs print:hidden">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold tracking-wide mb-2">
            <Settings className="w-3.5 h-3.5" />
            Configuration Système &amp; Rapports
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Paramètres &amp; Consommation d'Eau</h1>
          <p className="text-sm text-slate-400 mt-1">Gestion des seuils d'alerte, passerelle IoT et rapports agronomiques.</p>
        </div>

        <button 
          onClick={handleSave}
          className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 transition-all cursor-pointer active:scale-95"
        >
          {saved ? <Check className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
          <span>{saved ? 'Modifications enregistrées' : 'Enregistrer les paramètres'}</span>
        </button>
      </div>

      {/* Sélecteur de parcelle global */}
      {plots.length > 0 && (
        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Parcelle active pour les rapports et alertes</h3>
              <p className="text-xs text-slate-400">Sélectionnez la zone ciblée par ces configurations</p>
            </div>
          </div>

          <select
            value={selectedPlotId || ''}
            onChange={(e) => setSelectedPlotId(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 font-extrabold text-slate-800 text-sm px-5 py-3 rounded-2xl focus:outline-emerald-600 cursor-pointer"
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
      )}

      {/* Blocs de configuration (Masqués à l'impression) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:hidden">
        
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
                defaultValue={`${API_BASE_URL}/api`} 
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

        {/* Paramétrage des Notifications & Seuils */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Paramétrage des Notifications</h3>
              <p className="text-xs text-slate-400">Gestion des alertes de stress hydrique et pannes</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <p className="text-sm font-bold text-slate-800">Alertes SMS / Telegram</p>
                <p className="text-xs text-slate-400">Notifier en cas de seuil critique atteint</p>
              </div>
              <input 
                type="checkbox" 
                checked={notificationConfig.smsTelegramEnabled} 
                onChange={(e) => setNotificationConfig({...notificationConfig, smsTelegramEnabled: e.target.checked})}
                className="w-5 h-5 accent-emerald-600 rounded cursor-pointer" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Seuil critique d'humidité déclenchant l'alerte (%)</label>
              <input 
                type="number" 
                value={notificationConfig.humidityThreshold}
                onChange={(e) => setNotificationConfig({...notificationConfig, humidityThreshold: Number(e.target.value)})}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Destinataire des rapports email (ITRA)</label>
              <input 
                type="email" 
                value={notificationConfig.recipientEmail}
                onChange={(e) => setNotificationConfig({...notificationConfig, recipientEmail: e.target.value})}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>
        </div>

      </div>

      {/* SECTION CONFIGURATION DU RAPPORT D'ÉVOLUTION (Personnalisation & Filtres) */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-xs space-y-6 print:hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Filter className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Personnalisation du Rapport d'Évolution</h3>
            <p className="text-xs text-slate-400">Sélectionnez la période et les données à inclure dans votre rapport avant impression</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sélection de l'intervalle de temps */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Intervalle de temps du rapport</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setDateRange('today')}
                className={`py-3 px-4 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${dateRange === 'today' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
              >
                Aujourd'hui
              </button>
              <button
                onClick={() => setDateRange('7days')}
                className={`py-3 px-4 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${dateRange === '7days' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
              >
                7 derniers jours
              </button>
              <button
                onClick={() => setDateRange('30days')}
                className={`py-3 px-4 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${dateRange === '30days' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
              >
                30 derniers jours
              </button>
              <button
                onClick={() => setDateRange('all')}
                className={`py-3 px-4 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${dateRange === 'all' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
              >
                Tout l'historique
              </button>
            </div>
          </div>

          {/* Sélection des informations à inclure */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Informations incluses</label>
            <div className="space-y-2">
              <div 
                onClick={() => toggleReportOption('includePlotInfo')} 
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100/50 text-xs font-bold text-slate-700"
              >
                {reportOptions.includePlotInfo ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                <span>Caractéristiques de la parcelle &amp; Culture</span>
              </div>
              <div 
                onClick={() => toggleReportOption('includeDecisionEngine')} 
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100/50 text-xs font-bold text-slate-700"
              >
                {reportOptions.includeDecisionEngine ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                <span>Calculs du moteur de décision (ETc, RU, Apport)</span>
              </div>
              <div 
                onClick={() => toggleReportOption('includeHistoryTable')} 
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100/50 text-xs font-bold text-slate-700"
              >
                {reportOptions.includeHistoryTable ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                <span>Tableau détaillé des irrigations (Historique)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION RAPPORT D'HISTORIQUE ET CONSOMMATION EN EAU (Généré dynamiquement) */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-xs space-y-6 print:shadow-none print:p-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">Rapport d'Évolution &amp; Consommation</h3>
              <p className="text-xs text-slate-400">Zone analysée : <span className="font-bold text-emerald-600">{selectedPlotName}</span> ({dateRange === 'all' ? 'Tout l\'historique' : dateRange === 'today' ? 'Aujourd\'hui' : dateRange === '7days' ? '7 derniers jours' : '30 derniers jours'})</p>
            </div>
          </div>

          <button 
            onClick={handlePrintReport}
            className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer print:hidden shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimer / Exporter le Rapport PDF</span>
          </button>
        </div>

        {/* 1. Informations de la parcelle (Si activé) */}
        {reportOptions.includePlotInfo && parcelleDetails && (
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Nom de la Zone</span>
              <span className="text-sm font-black text-slate-800 mt-1 block">{parcelleDetails.nom_zone || parcelleDetails.nomZone}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Superficie</span>
              <span className="text-sm font-black text-slate-800 mt-1 block">{parcelleDetails.superficie || 0} m²</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Mode de gestion</span>
              <span className="text-sm font-black text-slate-800 mt-1 block">{parcelleDetails.mode || 'Automatique'}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Culture</span>
              <span className="text-sm font-black text-emerald-600 mt-1 block">{parcelleDetails.culture?.nom_culture || 'Maïs'}</span>
            </div>
          </div>
        )}

        {/* 2. Données du Moteur de Décision (Si activé) */}
        {reportOptions.includeDecisionEngine && moteurDecisionData && (
          <div className="bg-emerald-50/40 p-6 rounded-2xl border border-emerald-100 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-800 flex items-center gap-2">
              <Sliders className="w-4 h-4" /> Données et Calculs du Moteur de Décision (Dernier État)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-emerald-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Réserve Utile (RU)</span>
                <span className="text-base font-black text-slate-800 mt-0.5 block">
                  {moteurDecisionData?.donneesAgronomiques?.reserveUtileMm ?? moteurDecisionData?.reserve_utile_mm ?? '---'} mm
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">ETc (Consommation)</span>
                <span className="text-base font-black text-slate-800 mt-0.5 block">
                  {moteurDecisionData?.donneesMeteoEtc?.etcMm ?? '---'} mm/j
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Quantité conseillée</span>
                <span className="text-base font-black text-emerald-600 mt-0.5 block">
                  {moteurDecisionData?.bilanHydriqueEtDecision?.quantite_apporter_mm ?? moteurDecisionData?.quantite_apporter_mm ?? 0} mm
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Décision Agronomique</span>
                <span className="text-xs font-black text-emerald-700 mt-1 block truncate">
                  {moteurDecisionData?.bilanHydriqueEtDecision?.decision ?? 'OPTIMAL'}
                </span>
              </div>
            </div>
            {moteurDecisionData?.bilanHydriqueEtDecision?.raison_decision && (
              <p className="text-xs text-slate-600 italic">
                📝 Recommandation : {moteurDecisionData.bilanHydriqueEtDecision.raison_decision}
              </p>
            )}
          </div>
        )}

        {/* Résumé statistique */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Sessions filtrées</span>
            <p className="text-3xl font-black text-slate-900 mt-2">{filteredHistory.length}</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Durée Cumulée d'Arrosage</span>
            <p className="text-3xl font-black text-emerald-600 mt-2">{totalDureeMinutes} <span className="text-sm font-bold text-slate-500">minutes</span></p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Partenaire Institutionnel</span>
            <p className="text-lg font-extrabold text-slate-800 mt-3">ITRA (Recherche Agronomique)</p>
          </div>
        </div>

        {/* 3. Tableau détaillé de l'historique (Si activé) */}
        {reportOptions.includeHistoryTable && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase font-bold text-slate-400">
                  <th className="py-4 px-4">Parcelle / Zone</th>
                  <th className="py-4 px-4">Mode d'Irrigation</th>
                  <th className="py-4 px-4">Durée / Volume</th>
                  <th className="py-4 px-4">Date et Heure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
                {loadingHistory ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-400">Chargement de l'historique...</td>
                  </tr>
                ) : filteredHistory.length > 0 ? (
                  filteredHistory.map((item, index) => (
                    <tr key={item.id || index} className="hover:bg-slate-50/50">
                      <td className="py-4 px-4 font-bold text-slate-900">{selectedPlotName}</td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-extrabold">
                          {item.type || item.mode || 'Automatique / Manuel'}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-800">
                        {item.duree ? `${item.duree} minutes` : (item.volume || 'N/A')}
                      </td>
                      <td className="py-4 px-4 text-slate-400">{item.date || item.created_at || 'Récemment'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-400">Aucune donnée d'irrigation enregistrée pour cette période.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}