export interface SensorData {
  pm25: number;
  pm10: number;
  aqi: number;
  timestamp: Date;
  temperature: number;
  humidity: number;
  windSpeed: number;
}

export interface ConstructionSite {
  id: string;
  name: string;
  contractor: string;
  address: string;
  lat: number;
  lng: number;
  city: string;
  state: string;
  type: 'residential' | 'commercial' | 'infrastructure' | 'industrial';
  status: 'active' | 'paused' | 'completed';
  startDate: string;
  estimatedEndDate: string;
  currentAQI: number;
  pm25: number;
  pm10: number;
  complianceScore: number;
  isCertified: boolean;
  certificationDate?: string;
  violations: number;
  lastInspection: string;
  suggestions: Suggestion[];
  sensorHistory: SensorReading[];
  monthlyReports: MonthlyReport[];
}

export interface SensorReading {
  timestamp: string;
  pm25: number;
  pm10: number;
  aqi: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
}

export interface Suggestion {
  id: string;
  type: 'water_sprinkling' | 'cover_materials' | 'green_nets' | 'equipment_maintenance' | 'scheduling' | 'barrier';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  estimatedReduction: number;
}

export interface MonthlyReport {
  month: string;
  year: number;
  avgAQI: number;
  maxAQI: number;
  minAQI: number;
  violationDays: number;
  complianceRate: number;
  suggestions: number;
  suggestionsCompleted: number;
}

export interface Alert {
  id: string;
  siteId: string;
  siteName: string;
  type: 'aqi_exceeded' | 'violation' | 'certification_expiry' | 'inspection_due';
  message: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: string;
  read: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'contractor' | 'admin' | 'public';
  company?: string;
  sites?: string[];
}

export type AQICategory = 'good' | 'moderate' | 'unhealthy_sensitive' | 'unhealthy' | 'very_unhealthy' | 'hazardous';

export interface Certificate {
  id: string;
  siteId: string;
  siteName: string;
  issuedDate: string;
  expiryDate: string;
  complianceScore: number;
  rating: 'A+' | 'A' | 'B+' | 'B' | 'C';
  status: 'active' | 'expired' | 'revoked';
}
