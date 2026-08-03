'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sprout, MapPin, ArrowUpRight, Plus, X } from 'lucide-react';

export default function CropsPage() {
  const [plots, setPlots] = useState<any[]>([]);
  const [textures, setTextures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // États pour le formulaire de création avec ajout de superficie
  const [newPlot, setNewPlot] = useState({
    nom_zone: '',
    id_site: 1,
    id_culture: 1,
    id_texture: 1,
    superficie: '',
    h_cc: 12, 
    h_pf: 4,
    mode: 'AUTOMATIQUE (Actif)'
  });

  const fetchData = () => {
    // 1. Récupérer les parcelles
    fetch('http://localhost:5000/api/parcelles')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setPlots(data);
      })
      .catch((err) => console.error("Erreur chargement parcelles:", err));

    // 2. Récupérer les textures de sol depuis la BDD (table type_sol)
    fetch('http://localhost:5000/api/parcelles/textures')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setTextures(data);
          if (data.length > 0) {
            const firstTex = data[0];
            const firstId = firstTex.Id_texture || firstTex.idTexture || firstTex.id;
            const ccDef = firstTex.valeur_h_cc_defaut ?? firstTex.valeurHCcDefaut ?? 0;
            const pfDef = firstTex.valeur_h_pf_defaut ?? firstTex.valeurHPfDefaut ?? 0;

            setNewPlot(prev => ({
              ...prev,
              id_texture: Number(firstId),
              h_cc: Number(ccDef),
              h_pf: Number(pfDef)
            }));
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur chargement textures:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Met à jour automatiquement h_cc et h_pf selon la texture sélectionnée
  const handleTextureChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = Number(e.target.value);
    const foundTexture = textures.find(t => {
      const id = t.Id_texture || t.idTexture || t.id;
      return Number(id) === selectedId;
    });

    if (foundTexture) {
      const ccDef = foundTexture.valeur_h_cc_defaut ?? foundTexture.valeurHCcDefaut ?? 0;
      const pfDef = foundTexture.valeur_h_pf_defaut ?? foundTexture.valeurHPfDefaut ?? 0;

      setNewPlot(prev => ({
        ...prev,
        id_texture: selectedId,
        h_cc: Number(ccDef),
        h_pf: Number(pfDef),
      }));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewPlot((prev) => ({ 
      ...prev, 
      [name]: ['id_site', 'id_culture', 'id_texture', 'superficie', 'h_cc', 'h_pf'].includes(name) 
        ? (value === '' ? '' : Number(value)) 
        : value 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/parcelles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPlot),
      });
      
      const textResponse = await res.text();
      let data;
      try {
        data = JSON.parse(textResponse);
      } catch {
        data = { message: textResponse };
      }

      if (res.ok) {
        setIsModalOpen(false);
        fetchData(); 
      } else {
        alert("Erreur lors de la création : " + (data.message || 'Erreur serveur'));
      }
    } catch (err) {
      console.error(err);
      alert("Erreur de connexion avec le serveur.");
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-[#F8FAFC] min-h-full text-slate-900 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold tracking-wide mb-2">
            <Sprout className="w-3.5 h-3.5" />
            Recherche &amp; Développement ITRA
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Parcelles &amp; Suivi Phénologique</h1>
          <p className="text-sm text-slate-400 mt-1">Gestion des blocs expérimentaux et calculs agronomiques connectés à la BDD.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3.5 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
        >
          <Plus className="w-5 h-5" /> Créer une parcelle
        </button>
      </div>

      {loading ? (
        <p className="text-center text-slate-500 py-10">Chargement des parcelles...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plots.map((plot, index) => {
            const plotId = plot.Id_parcelle || plot.id_parcelle || plot.idParcelle || plot.id || `plot-${index}`;
            const textureObj = textures.find(t => {
              const id = t.Id_texture || t.idTexture || t.id;
              return Number(id) === Number(plot.id_texture || plot.idTexture);
            });
            return (
              <div key={plotId} className="bg-white rounded-[2.5rem] p-8 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                      🌱
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                      {plot.mode || 'Actif'}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">{plot.nom_zone || plot.nomZone}</h3>
                  <p className="text-xs text-emerald-600 font-semibold mt-1">
                    Texture : {textureObj ? (textureObj.nom_texture || textureObj.nomTexture) : `ID ${plot.id_texture || plot.idTexture}`}
                  </p>
                </div>

                <div className="my-6 space-y-3 p-5 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Superficie :</span>
                    <span className="font-bold text-slate-800">
                      {plot.superficie ? `${plot.superficie} m²` : 'Non définie'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Capacité au champ (h_cc) :</span>
                    <span className="font-bold text-slate-800">{plot.h_cc ?? plot.hCc}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Point de flétrissement (h_pf) :</span>
                    <span className="font-bold text-slate-800">{plot.h_pf ?? plot.hPf}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Site ITRA #{plot.id_site ?? plot.idSite}</span>
                  <Link 
                    href={`/dashboard/crops/${plotId}`}
                    className="text-emerald-600 flex items-center gap-1 font-bold hover:underline cursor-pointer"
                  >
                    Détails <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modale de Création */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-xl space-y-6 max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-slate-300">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-black text-slate-900">Nouvelle Parcelle</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nom de la zone / Parcelle</label>
                <input
                  type="text"
                  name="nom_zone"
                  required
                  placeholder="Ex: Secteur C - Pépinière"
                  value={newPlot.nom_zone}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                />
              </div>

              {/* Champ Superficie */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Superficie (en m²)</label>
                <input
                  type="number"
                  step="any"
                  name="superficie"
                  placeholder="Ex: 500"
                  value={newPlot.superficie}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">ID du Site (`id_site`)</label>
                  <input
                    type="number"
                    name="id_site"
                    value={newPlot.id_site}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">ID de la Culture (`id_culture`)</label>
                  <input
                    type="number"
                    name="id_culture"
                    value={newPlot.id_culture}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                  />
                </div>
              </div>

              {/* Liste déroulante des textures de sol */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Texture du sol</label>
                <select
                  name="id_texture"
                  value={newPlot.id_texture}
                  onChange={handleTextureChange}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                >
                  {textures.length === 0 ? (
                    <option value="" disabled>Chargement des textures...</option>
                  ) : (
                    textures.map((t) => {
                      const idTex = t.Id_texture || t.idTexture || t.id;
                      const nomTex = t.nom_texture || t.nomTexture;
                      const ccDef = t.valeur_h_cc_defaut ?? t.valeurHCcDefaut ?? 0;
                      const pfDef = t.valeur_h_pf_defaut ?? t.valeurHPfDefaut ?? 0;
                      return (
                        <option key={idTex} value={idTex} className="text-slate-900 bg-white">
                          {nomTex} (CC : {ccDef}%, PF : {pfDef}%)
                        </option>
                      );
                    })
                  )}
                </select>
              </div>

              {/* Champs h_cc et h_pf verrouillés et synchronisés */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Capacité Champ (`h_cc`)</label>
                  <input
                    type="number"
                    step="any"
                    name="h_cc"
                    value={Number.isNaN(newPlot.h_cc) ? '' : newPlot.h_cc}
                    readOnly
                    className="w-full bg-slate-100 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-500 cursor-not-allowed select-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Point Flétrissement (`h_pf`)</label>
                  <input
                    type="number"
                    step="any"
                    name="h_pf"
                    value={Number.isNaN(newPlot.h_pf) ? '' : newPlot.h_pf}
                    readOnly
                    className="w-full bg-slate-100 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-500 cursor-not-allowed select-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Mode d'irrigation</label>
                <select
                  name="mode"
                  value={newPlot.mode}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-900 focus:outline-emerald-600"
                >
                  <option value="AUTOMATIQUE (Actif)">AUTOMATIQUE (Actif)</option>
                  <option value="MANUEL">MANUEL</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                </select>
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