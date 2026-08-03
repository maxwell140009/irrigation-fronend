// src/types/irrigation.ts

// Les clés possibles pour les stades phénologiques
export type PhenologicalStageKey = 'initial' | 'developpement' | 'floraison' | 'maturation';

// Structure d'un stade cultural
export interface CropStageInfo {
  name: string;  // Nom affiché (ex: "Floraison")
  kc: number;    // Coefficient cultural (ex: 1.2)
  desc: string;  // Description courte
}

// Structure des données du sol
export interface SoilData {
  ru: number;             // Réserve Utile (mm)
  rfu: number;            // Réserve Facilement Utilisable (mm)
  currentDeficit: number; // Déficit hydrique actuel (mm)
}

// Structure globale des données reçues du backend pour le dashboard
export interface DashboardData {
  soilHumidity: number;      // Pourcentage d'humidité (ex: 42.5)
  temperature: number;       // Température de l'air (°C)
  airHumidity: number;       // Humidité de l'air (%)
  et0: number;               // Évapotranspiration de référence (mm/jour)
  currentStage: PhenologicalStageKey; // Stade actuel
  pumpStatus: boolean;       // true = en marche, false = arrêté
  lastUpdate: string;        // Timestamp de la dernière mesure
}