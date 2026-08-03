'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Droplet, Users, UserCheck, Trash2, Edit, LogOut, RefreshCw, UserPlus, X } from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'irrigation' | 'users'>('irrigation');
  const [data, setData] = useState({ soilHumidity: 67, pumpStatus: 'Auto', mode: 'Actif (ITRA)' });
  
  // État des utilisateurs initialisé vide pour recevoir les données de la base de données
  const [users, setUsers] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  // États pour afficher ou cacher les modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Champs du formulaire de création d'utilisateur
  const [formData, setFormData] = useState({
    Nom_User: '',
    email: '',
    mot_de_passe: '',
    role: 'utilisateur',
    id_site: '',
  });

  // Champs du formulaire de modification d'utilisateur
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    Nom_User: '',
    email: '',
    mot_de_passe: '', // Laisser vide si on ne souhaite pas le changer
    role: 'utilisateur',
    id_site: '',
  });

  // Fonction utilitaire pour extraire l'ID d'un utilisateur de manière sécurisée peu importe le nom de la colonne
  const getUserId = (user: any) => {
    if (!user) return null;
    return user.id_user || user.id || user.idUser || user[Object.keys(user).find(k => k.toLowerCase().includes('id')) || ''];
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/irrigation/status`);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (error) {
      console.error("Erreur de connexion au backend", error);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour récupérer les utilisateurs depuis le backend NestJS (MySQL)
  const fetchUsers = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users`);
      if (response.ok) {
        const result = await response.json();
        setUsers(result);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des utilisateurs", error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchUsers(); // Chargement des utilisateurs au démarrage
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  // Fonction de suppression réelle via l'API NestJS
  const handleDeleteUser = async (userObj: any) => {
    const userId = getUserId(userObj);

    if (!userId || isNaN(Number(userId))) {
      alert("Erreur : Impossible d'identifier l'ID de cet utilisateur.");
      return;
    }

    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${userId}`, {
        method: 'DELETE',
      });
      const result = await response.json();

      if (response.ok && result.success !== false) {
        alert('Utilisateur supprimé avec succès !');
        fetchUsers(); // Rafraîchir la liste
      } else {
        alert(`Erreur : ${result.message || 'Impossible de supprimer l’utilisateur'}`);
      }
    } catch (error) {
      console.error("Erreur réseau lors de la suppression", error);
      alert("Erreur de communication avec le serveur backend.");
    }
  };

  // Ouvrir le modal d'édition pré-rempli
  const handleOpenEditModal = (user: any) => {
    setEditingUser(user);
    setEditFormData({
      Nom_User: user.Nom_User || '',
      email: user.email || '',
      mot_de_passe: '', // Vide par sécurité
      role: user.role || 'utilisateur',
      id_site: user.id_site !== null && user.id_site !== undefined ? user.id_site.toString() : '',
    });
    setShowEditModal(true);
  };

  // Soumission de la modification d'un utilisateur vers le backend NestJS
  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const userId = getUserId(editingUser);

    if (!userId || isNaN(Number(userId))) {
      alert("Erreur : ID utilisateur introuvable pour la modification.");
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...editFormData,
          id_site: editFormData.id_site ? parseInt(editFormData.id_site) : null,
          ...(editFormData.mot_de_passe.trim() === '' ? { mot_de_passe: undefined } : {}),
        }),
      });

      const result = await response.json();

      if (response.ok && result.success !== false) {
        alert('Utilisateur mis à jour avec succès !');
        setShowEditModal(false);
        setEditingUser(null);
        fetchUsers(); // Rafraîchir instantanément la liste
      } else {
        alert(`Erreur : ${result.message || 'Impossible de modifier l’utilisateur'}`);
      }
    } catch (error) {
      console.error("Erreur réseau lors de la modification", error);
      alert("Erreur de communication avec le serveur backend.");
    }
  };

  // Gestion de la soumission du formulaire de création vers le backend NestJS
  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          id_site: formData.id_site ? parseInt(formData.id_site) : null,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success !== false) {
        alert('Utilisateur créé avec succès dans MySQL !');
        setShowCreateModal(false);
        setFormData({ Nom_User: '', email: '', mot_de_passe: '', role: 'utilisateur', id_site: '' });
        fetchUsers(); 
      } else {
        alert(`Erreur : ${result.message || 'Impossible de créer l’utilisateur'}`);
      }
    } catch (error) {
      console.error("Erreur réseau lors de la création", error);
      alert("Erreur de communication avec le serveur backend.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 relative">
      {/* En-tête */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between mb-8 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-100">
            🌱
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">AGRI-ITRA Admin</h1>
            <p className="text-xs text-slate-400 font-medium">Panneau de Contrôle et Gestion</p>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('irrigation')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'irrigation' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Capteurs & Irrigation
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'users' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Gestion des Comptes
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleLogout}
            className="p-3 bg-rose-50 hover:bg-rose-100 rounded-2xl text-rose-600 transition-all flex items-center gap-2 text-sm font-bold"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Contenu selon l'onglet actif */}
      {activeTab === 'irrigation' ? (
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Modélisation ETc</span>
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="my-6">
              <p className="text-3xl font-black">{data.mode}</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full w-fit border border-emerald-500/30">
              Optimal (ITRA)
            </span>
          </div>

          <div className="bg-emerald-600 text-white p-6 rounded-3xl shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-emerald-100">Humidité du Sol</span>
              <Droplet className="w-6 h-6 text-white" />
            </div>
            <div className="my-6">
              <p className="text-4xl font-black">{data.soilHumidity}%</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-white px-3 py-1 rounded-full w-fit">
              Capteur ESP32 Actif
            </span>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400">Pompe ESP32</span>
              <RefreshCw onClick={fetchDashboardData} className={`w-5 h-5 text-emerald-600 cursor-pointer ${loading ? 'animate-spin' : ''}`} />
            </div>
            <div className="my-6">
              <p className="text-4xl font-extrabold text-slate-900">{data.pumpStatus}</p>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full w-fit">
              Mode Automatique
            </span>
          </div>
        </div>
      ) : (
        /* Section Gérer les comptes & Bouton Ajouter */
        <div className="max-w-7xl mx-auto bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Validation et Gestion des Comptes</h2>
              <p className="text-xs text-slate-400">Valider les inscriptions et administrer les accès utilisateurs</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-2xl text-xs font-bold shadow-lg shadow-emerald-100 transition-all"
              >
                <UserPlus className="w-4 h-4" />
                Créer un utilisateur
              </button>
              <Users className="w-6 h-6 text-emerald-600" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase font-bold">
                  <th className="py-3 px-4">Utilisateur</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Rôle</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400 text-xs">
                      Aucun utilisateur trouvé dans le système.
                    </td>
                  </tr>
                ) : (
                  users.map((u, index) => (
                    <tr key={getUserId(u) || index} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-4 font-bold text-slate-800">{u.Nom_User}</td>
                      <td className="py-4 px-4 text-slate-500">{u.email}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.role === 'admin' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>
                          {u.role || 'utilisateur'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        <button 
                          onClick={() => handleOpenEditModal(u)}
                          title="Modifier les infos / mot de passe"
                          className="p-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors inline-block"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(u)}
                          title="Supprimer le compte"
                          className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors inline-block"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal / Formulaire de création d'utilisateur */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Nouvel Utilisateur</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nom d'utilisateur (Nom_User)</label>
                <input 
                  type="text" 
                  required
                  value={formData.Nom_User}
                  onChange={(e) => setFormData({ ...formData, Nom_User: e.target.value })}
                  placeholder="Ex: Jean Kouassi"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input 
                  type="email" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Ex: jean@agri.tg"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mot de passe provisoire</label>
                <input 
                  type="password" 
                  required
                  value={formData.mot_de_passe}
                  onChange={(e) => setFormData({ ...formData, mot_de_passe: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rôle</label>
                  <select 
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  >
                    <option value="utilisateur">Utilisateur</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ID Site (Optionnel)</label>
                  <input 
                    type="number" 
                    value={formData.id_site}
                    onChange={(e) => setFormData({ ...formData, id_site: e.target.value })}
                    placeholder="Ex: 1"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-100 transition-all"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal / Formulaire de modification d'utilisateur */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Modifier l'utilisateur</h3>
              <button 
                onClick={() => setShowEditModal(false)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nom d'utilisateur (Nom_User)</label>
                <input 
                  type="text" 
                  required
                  value={editFormData.Nom_User}
                  onChange={(e) => setEditFormData({ ...editFormData, Nom_User: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input 
                  type="email" 
                  required
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nouveau mot de passe (laisser vide pour ne pas changer)</label>
                <input 
                  type="password" 
                  value={editFormData.mot_de_passe}
                  onChange={(e) => setEditFormData({ ...editFormData, mot_de_passe: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rôle</label>
                  <select 
                    value={editFormData.role}
                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  >
                    <option value="utilisateur">Utilisateur</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ID Site (Optionnel)</label>
                  <input 
                    type="number" 
                    value={editFormData.id_site}
                    onChange={(e) => setEditFormData({ ...editFormData, id_site: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-100 transition-all"
                >
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}