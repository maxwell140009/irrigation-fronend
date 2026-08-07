// src/app/dashboard/page.tsx
import React from 'react';
import DashboardContent from './components/DashboardContent';
import { DashboardData } from '../types/irrigation';

// Données de secours (mock) si le backend NestJS n'est pas encore démarré
const fallbackData: DashboardData = {
  soilHumidity: 42.5,
  temperature: 28.4,
  airHumidity: 68.0,
  et0: 4.6,
  currentStage: 'floraison',
  pumpStatus: false,
  lastUpdate: new Date().toLocaleTimeString(),
};

export default async function DashboardPage() {
  let dashboardData: DashboardData = fallbackData;

  try {
    // Appel vers ton service API (si le backend est actif)
    // dashboardData = await fetchDashboardData();
  } catch (error) {
    console.warn("Backend injoignable, utilisation des données de secours mockées.");
  }

  return (
    <DashboardContent initialData={dashboardData} />
  );
}