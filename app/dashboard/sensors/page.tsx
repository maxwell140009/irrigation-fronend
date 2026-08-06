'use client';

import React, { useState, useEffect } from 'react';
import { Cpu, Wifi, MapPin, Radio, RefreshCw, CheckCircle2, Plus, X, Layers, AlertCircle, Trash2 } from 'lucide-react';

export default function SensorsPage() {
  const [sensors, setSensors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // État pour l'enregistrement d'un nouveau capteur physique
  const [newSensor, setNewSensor] = useState({
    id_gateway: '',
    broche_capteur: '',
    intervalle_mesure: 60, // en minutes par défaut
    position: 'Nord'
  });

  const fetchSensors = () => {
    setIsRefreshing(true);
    fetch('http://localhost:5000/noeuds-capteurs')
      .then((res) => res.json())
      .then((data) => {
        setSensors(Array.isArray(data) ? data : []);
        setLoading(false);
        setIsRefreshing(false);
      })
      .catch((err) => {
        console.error("Erreur chargement capteurs:", err);
        setLoading(false);
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    fetchSensors();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewSensor((prev) => ({
      ...prev,
      [name]: ['id_gateway', 'broche_capteur', 'intervalle_mesure'].includes(name)
        ? (value === '' ? '' : Number(value))
        : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/noeuds-capteurs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSensor),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setNewSensor({ id_gateway: '', broche_capteur: '', intervalle_mesure: 60, position: 'Nord' });
        fetchSensors();
      } else {
        const errData = await res.json();
        alert("Erreur lors de l'enregistrement : " + (errData.message || 'Erreur serveur'));
      }
    } catch (err) {
      console.error(err);
      alert("Erreur de connexion avec le serveur.");
    }
  };

  // Fonction pour supprimer un capteur
  const handleDelete = async (idNoeud: number) => {
    if (!confirm(`Voulez-vous vraiment supprimer le nœud capteur #${idNoeud} ?`)) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/noeuds-capteurs/${idNoeud}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchSensors();
      } else {
        const errData = await res.json();
        alert("Erreur lors de la suppression : " + (errData.message || 'Erreur serveur'));
      }
    } catch (err) {
      console.error(err);
      alert("Erreur de connexion avec le serveur.");
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      
      {/* Header de la page */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold tracking-wide mb-2">
            <Cpu className="w-3.5 h-3.5" />
            Réseau IoT &amp; Matériel Terrain
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Inventaire des Capteurs &amp; ESP32</h1>
          <p className="text-sm text-slate-400 mt-1">Gestion des boîtiers passerelles, broches et affectations aux parcelles.</p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={fetchSensors}
            className="px-5 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Enregistrer un capteur</span>
          </button>
        </div>
      </div>

      {/* Grille des capteurs enregistrés */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 font-medium">Chargement du parc matériel...</div>
      ) : sensors.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200 space-y-3">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
            <Radio className="w-6 h-6" />
          </div>
          <p className="text-slate-800 font-bold text-lg">Aucun capteur enregistré dans la base de données.</p>
          <p className="text-slate-400 text-xs max-w-sm mx-auto">
            Enregistrez vos boîtiers ESP32 et capteurs d'humidité pour pouvoir les assigner par la suite à vos parcelles de test.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Ajouter mon premier capteur
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sensors.map((sensor) => {
            const idNoeud = sensor.id_noeud || sensor.Id_Noeud;
            const isAssigned = Boolean(sensor.id_parcelle);

            return (
              <div key={idNoeud} className="bg-white rounded-[2.5rem] p-8 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Nœud #{idNoeud}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${isAssigned ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {isAssigned ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {isAssigned ? 'Assigné' : 'Libre (En stock)'}
                      </span>
                      <button
                        onClick={() => handleDelete(idNoeud)}
                        className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                        title="Supprimer le capteur"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-extrabold text-slate-900">ESP32 - Gateway #{sensor.id_gateway}</h3>
                  <p className="text-xs text-emerald-600 font-semibold mt-1">
                    Broche / Pin : GPIO {sensor.broche_capteur}
                  </p>
                </div>

                <div className="my-6 space-y-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Intervalle de mesure :</span>
                    <span className="font-bold text-slate-800">{sensor.intervalle_mesure} min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Parcelle liée :</span>
                    <span className="font-bold text-slate-800">
                      {isAssigned ? (sensor.parcelle?.nom_zone || `Parcelle #${sensor.id_parcelle}`) : 'Aucune'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Position géographique :</span>
                    <span className="font-bold text-emerald-700">{sensor.position || 'Non définie'}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-emerald-600" /> Matériel opérationnel
                  </span>
                  <span className="text-slate-500 font-bold">Système ITRA</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modale d'enregistrement d'un nouveau capteur */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-xl space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <Cpu className="w-6 h-6 text-emerald-600" /> Enregistrer un Capteur
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">ID de la Gateway ESP32 (`id_gateway`)</label>
                <input
                  type="number"
                  name="id_gateway"
                  required
                  placeholder="Ex: 10"
                  value={newSensor.id_gateway}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Numéro de Broche / Pin (`broche_capteur`)</label>
                <input
                  type="number"
                  name="broche_capteur"
                  required
                  placeholder="Ex: 32 (Analog Pin)"
                  value={newSensor.broche_capteur}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Intervalle de mesure (en minutes)</label>
                <input
                  type="number"
                  name="intervalle_mesure"
                  required
                  value={newSensor.intervalle_mesure}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-3 rounded-2xl bg-slate-100 text-slate-600 font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer shadow-sm"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}