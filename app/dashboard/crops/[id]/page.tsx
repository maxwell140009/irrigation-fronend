'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Droplets, Thermometer, Activity, Edit3, Save, X, Trash2, Maximize2 } from 'lucide-react';

export default function CropDetailPage() {
  const params = useParams();
  const router = useRouter();
  const plotId = params.id as string;
  
  const [plot, setPlot] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!plotId) return;
    fetch(`http://localhost:5000/api/parcelles/${plotId}`)
      .then((res) => res.json())
      .then((data) => {
        setPlot(data);
        setFormData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur chargement parcelle:", err);
        setLoading(false);
      });
  }, [plotId]);

  if (loading) return <div className="p-8 text-center text-slate-500">Chargement...</div>;
  if (!plot) return <div className="p-8 text-center text-slate-500">Parcelle introuvable</div>;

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
      
      const textResponse = await res.text();
      let data;
      try {
        data = JSON.parse(textResponse);
      } catch {
        data = { message: textResponse };
      }

      if (res.ok) {
        setPlot(formData);
        setIsEditing(false);
      } else {
        alert("Erreur lors de la mise à jour : " + (data.message || 'Erreur serveur'));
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
        router.push('/dashboard/crops'); // Redirection vers la liste après suppression
      } else {
        alert("Erreur lors de la suppression de la parcelle.");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur de connexion avec le serveur.");
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-3 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer shadow-xs">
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
              <button onClick={() => { setFormData(plot); setIsEditing(false); }} className="px-4 py-3 bg-white border border-slate-200 text-slate-600 font-semibold rounded-2xl cursor-pointer">
                <X className="w-4 h-4 inline mr-1" /> Annuler
              </button>
              <button onClick={handleSave} className="px-5 py-3 bg-emerald-600 text-white font-semibold rounded-2xl hover:bg-emerald-700 cursor-pointer shadow-sm">
                <Save className="w-4 h-4 inline mr-1" /> Enregistrer
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cartes d'informations (Ajout de la carte Superficie) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4">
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

        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Droplets className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Capacité Champ (`h_cc`)</p>
            {isEditing ? (
              <input type="number" step="any" name="h_cc" value={formData.h_cc ?? ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900" />
            ) : (
              <h4 className="text-xl font-extrabold text-slate-900">{plot.h_cc ?? plot.hCc}</h4>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Thermometer className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Point Flétrissement (`h_pf`)</p>
            {isEditing ? (
              <input type="number" step="any" name="h_pf" value={formData.h_pf ?? ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900" />
            ) : (
              <h4 className="text-xl font-extrabold text-slate-900">{plot.h_pf ?? plot.hPf}</h4>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Activity className="w-6 h-6" />
          </div>
          <div className="w-full">
            <p className="text-xs text-slate-400 font-medium">Mode d'irrigation</p>
            {isEditing ? (
              <select name="mode" value={formData.mode || ''} onChange={handleChange} className="w-full mt-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-900">
                <option value="AUTOMATIQUE (Actif)">AUTOMATIQUE (Actif)</option>
                <option value="MANUEL">MANUEL</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </select>
            ) : (
              <h4 className="text-xl font-extrabold text-emerald-600">{plot.mode}</h4>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-xs space-y-6">
        <h3 className="text-lg font-bold text-slate-900">Paramètres de la BDD</h3>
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

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
            <span className="text-slate-400 font-medium">Mode :</span>
            {isEditing ? (
              <select name="mode" value={formData.mode || ''} onChange={handleChange} className="bg-white border border-slate-300 px-3 py-1.5 rounded-xl font-bold text-slate-900">
                <option value="AUTOMATIQUE (Actif)">AUTOMATIQUE (Actif)</option>
                <option value="MANUEL">MANUEL</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </select>
            ) : (
              <span className="font-bold text-emerald-600">{plot.mode}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}