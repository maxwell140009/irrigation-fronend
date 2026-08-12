// src/services/api.ts
import { DashboardData } from '../types/irrigation';

// URL de base de votre backend sur Railway (avec valeur de secours en production)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://irrigation-backend-production-b29d.up.railway.app';

// Fonction pour récupérer toutes les données du dashboard
export async function fetchDashboardData(): Promise<DashboardData> {
  try {
    // 👈 Ajout de '/api' devant '/irrigation/status'
    const response = await fetch(`${API_BASE_URL}/api/irrigation/status`, {
      cache: 'no-store',
      next: { tags: ['irrigation'] } 
    });

    if (!response.ok) {
      throw new Error(`Erreur API : ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur lors du fetchDashboardData:', error);
    throw error;
  }
}

// Fonction pour commander la pompe (démarrer ou arrêter)
export async function controlPump(action: 'start' | 'stop', durationMinutes?: number): Promise<{ status: string; message: string }> {
  try {
    // 👈 Ajout de '/api' devant '/irrigation/pump'
    const response = await fetch(`${API_BASE_URL}/api/irrigation/pump`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action,
        durationMinutes,
      }),
    });

    if (!response.ok) {
      throw new Error(`Erreur API : ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur lors du controlPump:', error);
    throw error;
  }
}