'use client';

import React, { useState } from 'react';
import { Cpu, Wifi, Battery, Thermometer, Droplets, Activity, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function SensorsPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const sensors = [
    { id: 'ESP32-01', name: 'Capteur Sol - Zone Nord', type: 'Humidité & Température', moisture: '67%', temp: '28.4°C', battery: '94%', signal: 'Stable (-68 dBm)', status: 'Actif' },
    { id: 'ESP32-02', name: 'Capteur Sol - Zone Sud', type: 'Humidité & Température', moisture: '42%', temp: '29.1°C', battery: '88%', signal: 'Stable (-72 dBm)', status: 'Actif' },
    { id: 'ESP32-03', name: 'Station Météo Ambiante', type: 'DHT22 / Anémomètre', moisture: '58% (Air)', temp: '31.0°C', battery: '100% (Solaire)', signal: 'Excellent (-55 dBm)', status: 'Actif' },
    { id: 'ESP32-04', name: 'Contrôleur Vanne Pédologie', type: 'Relais & Débitmètre', moisture: '71%', temp: '27.8°C', battery: '15% (Alerte)', signal: 'Faible (-85 dBm)', status: 'Attention' },
  ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      
      {/* Header de la page */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold tracking-wide mb-2">
            <Cpu className="w-3.5 h-3.5" />
            Réseau IoT &amp; Telemetry
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Capteurs &amp; Matériel ESP32</h1>
          <p className="text-sm text-slate-400 mt-1">Supervision de l'état des modules connectés en temps réel sur le terrain.</p>
        </div>

        <button 
          onClick={handleRefresh}
          className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 transition-all cursor-pointer active:scale-95"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Actualiser les données</span>
        </button>
      </div>

      {/* Grille des capteurs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sensors.map((sensor, idx) => (
          <div key={idx} className="bg-white rounded-[2.5rem] p-8 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{sensor.id}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                  sensor.status === 'Actif' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {sensor.status === 'Actif' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  {sensor.status}
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">{sensor.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{sensor.type}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 my-6 p-5 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Mesure Sol / Air</p>
                <p className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-emerald-600" /> {sensor.moisture}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Température</p>
                <p className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4 text-emerald-600" /> {sensor.temp}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-xs font-semibold text-slate-400">
              <div className="flex items-center gap-1.5">
                <Battery className="w-4 h-4 text-emerald-600" />
                <span>Batterie : {sensor.battery}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wifi className="w-4 h-4 text-emerald-600" />
                <span>{sensor.signal}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}