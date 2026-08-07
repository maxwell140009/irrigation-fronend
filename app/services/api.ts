// src/services/api.ts
import { DashboardData } from '../types/irrigation';

// URL de ton backend NestJS (à configurer dans un fichier .env plus tard)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Fonction pour récupérer toutes les données du dashboard
export async function fetchDashboardData(): Promise<DashboardData> {
  try {
    const response = await fetch(`${API_BASE_URL}/irrigation/status`, {
      // Important pour l'IoT : on ne veut pas de cache, on veut les données en temps réel
      cache: 'no-store', 
      next: { tags: ['irrigation'] } // Pour rafraîchir les données à la demande avec Next.js
    });

    if (!response.ok) {
      throw new Error(`Erreur API : ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur lors du fetchDashboardData:', error);
    // En attendant le backend, on peut retourner des données simulées ici pour tester le front
    throw error; 
  }
}

// Fonction pour commander la pompe (démarrer ou arrêter)
export async function controlPump(action: 'start' | 'stop', durationMinutes?: number): Promise<{ status: string, message: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/irrigation/pump`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        action, 
        durationMinutes: durationMinutes || 10 // Par défaut 10 minutes si non spécifié
      }),
    });

    if (!response.ok) {
      throw new Error(`Erreur lors de la commande de la pompe : ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur lors de controlPump:', error);
    throw error;
  }
}