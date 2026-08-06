'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Droplets, Thermometer, Activity, Edit3, Save, X, Trash2, Maximize2, Cpu, Radio, Network, Calendar } from 'lucide-react';

export default function CropDetailPage() {
  const params = useParams();
  const router = useRouter();
  const plotId = params.id as string;
  
  const [plot, setPlot] = useState<any>(null);
  const [capteurs, setCapteurs] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!plotId) return;

    // 1. Charger la parcelle
    fetch(`http://localhost:5000/api/parcelles/${plotId}`)
      .then((res) => res.json())
      .then((data) => {
        setPlot(data);
        setFormData(data);
      })
      .catch((err) => console.error("Erreur chargement parcelle:", err));

    // 2. Charger les nœuds capteurs assignés à cette parcelle
    fetch(`http://localhost:5000/noeuds-capteurs/parcelle/${plotId}`)
      .then((res) => res.json())
      .then((data) => {
        setCapteurs(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur chargement capteurs de la parcelle:", err);
        setLoading(false);
      });
  }, [plotId]);

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Chargement des données...</div>;
  if (!plot) return <div className="p-8 text-center text-slate-500 font-medium">Parcelle introuvable</div>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ 
      ...prev, 
      [name]: ['h_cc', 'h_pf', 'superficie', 'id_site', 'id_culture', 'id_texture'].includes(name) 
        ? (value === '' ? '' : Number(value)) 
        : value 
    }));
  };

  const handleSave = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/parcelles/${plotId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        setPlot(formData);
        setIsEditing(false);
      } else {
        alert("Erreur lors de la mise à jour de la parcelle.");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur de connexion avec le serveur.");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Voulez-vous vraiment supprimer cette parcelle ?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/parcelles/${plotId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.push('/dashboard/crops');
      } else {
        alert("Erreur lors de la suppression de la parcelle.");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur de connexion avec le serveur.");
    }
  };

  // Fonction utilitaire pour formater joliment la date si elle existe
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Non définie';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-3 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer shadow-xs transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Fiche Technique Parcelle</span>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{plot.nom_zone || plot.nomZone}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!isEditing ? (
            <>
              <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white font-semibold rounded-2xl hover:bg-emerald-700 transition-all cursor-pointer shadow-sm">
                <Edit3 className="w-4 h-4" /> Modifier les paramètres
              </button>
              <button onClick={handleDelete} className="flex items-center gap-2 px-5 py-3 bg-red-600 text-white font-semibold rounded-2xl hover:bg-red-700 transition-all cursor-pointer shadow-sm">
                <Trash2 className="w-4 h-4" /> Supprimer
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <button onClick={() => { setFormData(plot); setIsEditing(false); }} className="px-4 py-3 bg-white border border-slate-200 text-slate-600 font-semibold rounded-2xl cursor-pointer hover:bg-slate-50">
                <X className="w-4 h-4 inline mr-1" /> Annuler
              </button>
              <button onClick={handleSave} className="px-5 py-3 bg-emerald-600 text-white font-semibold rounded-2xl hover:bg-emerald-700 cursor-pointer shadow-sm">
                <Save className="w-4 h-4 inline mr-1" /> Enregistrer
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cartes d'informations principales (Ajout de la Date de Semis ici) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4 border border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Maximize2 className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Superficie</p>
            {isEditing ? (
              <input type="number" step="any" name="superficie" value={formData.superficie ?? ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900" />
            ) : (
              <h4 className="text-xl font-extrabold text-slate-900">{plot.superficie ? `${plot.superficie} m²` : 'Non définie'}</h4>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4 border border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Droplets className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Capacité Champ (`h_cc`)</p>
            {isEditing ? (
              <input type="number" step="any" name="h_cc" value={formData.h_cc ?? ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900" />
            ) : (
              <h4 className="text-xl font-extrabold text-slate-900">{plot.h_cc ?? plot.hCc ?? 'Non défini'}</h4>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4 border border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Thermometer className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Point Flétrissement (`h_pf`)</p>
            {isEditing ? (
              <input type="number" step="any" name="h_pf" value={formData.h_pf ?? ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900" />
            ) : (
              <h4 className="text-xl font-extrabold text-slate-900">{plot.h_pf ?? plot.hPf ?? 'Non défini'}</h4>
            )}
          </div>
        </div>

        {/* CARTE : Date de Semis */}
        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4 border border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Date de Semis</p>
            {isEditing ? (
              <input type="date" name="date_semi" value={formData.date_semi ? formData.date_semi.split('T')[0] : ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900 text-sm" />
            ) : (
              <h4 className="text-base font-extrabold text-slate-900">{formatDate(plot.date_semi || plot.dateSemi)}</h4>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4 border border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Activity className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Mode d'irrigation</p>
            {isEditing ? (
              <select name="mode" value={formData.mode || ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900 text-sm">
                <option value="AUTOMATIQUE (Actif)">AUTOMATIQUE (Actif)</option>
                <option value="MANUEL">MANUEL</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </select>
            ) : (
              <h4 className="text-xl font-extrabold text-emerald-600">{plot.mode || 'Automatique'}</h4>
            )}
          </div>
        </div>
      </div>

      {/* SECTION : Capteurs rattachés à cette parcelle */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xs space-y-6 border border-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Capteurs rattachés sur le terrain</h3>
              <p className="text-xs text-slate-400">Nœuds ESP32 et passerelles associés à cette parcelle</p>
            </div>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100">
            {capteurs.length} capteur(s) assigné(s)
          </span>
        </div>

        {capteurs.length === 0 ? (
          <div className="p-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-slate-500 text-sm font-medium">Aucun capteur n'est actuellement rattaché à cette parcelle.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capteurs.map((capteur: any) => (
              <div key={capteur.Id_Noeud || capteur.id_noeud} className="p-6 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col justify-between gap-4 hover:border-emerald-200 transition-all">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100/70 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" /> Nœud Capteur #{capteur.Id_Noeud ?? capteur.id_noeud}
                  </span>
                  <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                    Position : <span className="text-emerald-600">{capteur.position || 'Non spécifiée'}</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200/60">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Network className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Gateway ID</p>
                      <p className="text-base font-extrabold text-slate-900">Passerelle #{capteur.id_gateway}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Radio className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Broche Capteur</p>
                      <p className="text-base font-extrabold text-slate-900">GPIO {capteur.broche_capteur}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Informations techniques */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xs space-y-6 border border-slate-100">
        <h3 className="text-lg font-bold text-slate-900">Informations techniques de la zone</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
            <span className="text-slate-400 font-medium">Nom de la Zone :</span>
            {isEditing ? (
              <input type="text" name="nom_zone" value={formData.nom_zone || ''} onChange={handleChange} className="bg-white border border-slate-300 px-3 py-1.5 rounded-xl font-bold text-slate-900" />
            ) : (
              <span className="font-bold text-slate-800">{plot.nom_zone || plot.nomZone}</span>
            )}
          </div>
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
            <span className="text-slate-400 font-medium">Superficie :</span>
            {isEditing ? (
              <input type="number" step="any" name="superficie" value={formData.superficie ?? ''} onChange={handleChange} className="bg-white border border-slate-300 px-3 py-1.5 rounded-xl font-bold text-slate-900" />
            ) : (
              <span className="font-bold text-slate-800">{plot.superficie ? `${plot.superficie} m²` : 'Non définie'}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}