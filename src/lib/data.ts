import { ConstructionSite, Alert, SensorReading, MonthlyReport, Suggestion, Certificate } from './types';

// Helper to generate sensor readings for the past 24 hours
function generateSensorHistory(baseAQI: number): SensorReading[] {
  const readings: SensorReading[] = [];
  const now = new Date();
  for (let i = 24; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
    const variance = Math.sin(i * 0.5) * 20 + (Math.random() - 0.5) * 15;
    const aqi = Math.max(10, Math.min(300, baseAQI + variance));
    const pm25 = aqi * 0.4 + Math.random() * 10;
    const pm10 = aqi * 0.6 + Math.random() * 15;
    readings.push({
      timestamp: timestamp.toISOString(),
      pm25: Math.round(pm25 * 10) / 10,
      pm10: Math.round(pm10 * 10) / 10,
      aqi: Math.round(aqi),
      temperature: 28 + Math.random() * 8,
      humidity: 40 + Math.random() * 30,
      windSpeed: 5 + Math.random() * 15,
    });
  }
  return readings;
}

// Helper to generate monthly reports
function generateMonthlyReports(baseAQI: number): MonthlyReport[] {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const reports: MonthlyReport[] = [];
  
  for (let i = 5; i >= 0; i--) {
    const monthIndex = (currentMonth - i + 12) % 12;
    // If the month index is greater than current month, it belongs to the previous year
    const year = monthIndex > currentMonth ? currentYear - 1 : currentYear;
    const variance = (Math.random() - 0.3) * 30;
    const avgAQI = Math.max(20, Math.min(250, baseAQI + variance));
    const complianceRate = avgAQI <= 100 ? 85 + Math.random() * 15 : 40 + Math.random() * 40;
    reports.push({
      month: months[monthIndex],
      year,
      avgAQI: Math.round(avgAQI),
      maxAQI: Math.round(avgAQI + 30 + Math.random() * 50),
      minAQI: Math.round(Math.max(10, avgAQI - 30 - Math.random() * 20)),
      violationDays: avgAQI > 100 ? Math.floor(Math.random() * 15) + 3 : Math.floor(Math.random() * 3),
      complianceRate: Math.round(complianceRate),
      suggestions: Math.floor(Math.random() * 8) + 2,
      suggestionsCompleted: Math.floor(Math.random() * 6) + 1,
    });
  }
  return reports;
}

function generateSuggestions(aqi: number): Suggestion[] {
  const allSuggestions: Suggestion[] = [
    {
      id: 's1', type: 'water_sprinkling', title: 'Increase Water Sprinkling',
      description: 'Deploy water tankers to spray water on exposed surfaces every 2 hours to suppress dust particles.',
      priority: aqi > 150 ? 'high' : 'medium', status: 'pending', estimatedReduction: 25,
    },
    {
      id: 's2', type: 'cover_materials', title: 'Cover Construction Materials',
      description: 'Use tarpaulin sheets to cover sand, gravel, and cement stockpiles to prevent wind-blown dust.',
      priority: 'high', status: aqi < 100 ? 'completed' : 'pending', estimatedReduction: 20,
    },
    {
      id: 's3', type: 'green_nets', title: 'Install Green Safety Nets',
      description: 'Wrap building perimeter with green dust-control nets (min 35 GSM) to contain construction dust.',
      priority: aqi > 120 ? 'high' : 'medium', status: 'in_progress', estimatedReduction: 30,
    },
    {
      id: 's4', type: 'equipment_maintenance', title: 'Maintain Vehicle Emissions',
      description: 'Ensure all on-site vehicles have valid PUC certificates. Use emission-controlled machinery.',
      priority: 'medium', status: 'pending', estimatedReduction: 15,
    },
    {
      id: 's5', type: 'scheduling', title: 'Optimize Work Schedule',
      description: 'Schedule high-dust activities (demolition, earthwork) during early morning hours when wind speed is low.',
      priority: aqi > 100 ? 'high' : 'low', status: 'pending', estimatedReduction: 18,
    },
    {
      id: 's6', type: 'barrier', title: 'Install Wind Barriers',
      description: 'Set up temporary wind barriers around excavation areas to reduce dust dispersion to nearby areas.',
      priority: 'medium', status: aqi < 80 ? 'completed' : 'in_progress', estimatedReduction: 22,
    },
  ];
  
  return allSuggestions;
}

export const constructionSites: ConstructionSite[] = [
  {
    id: 'site-001',
    name: 'Vidyanagar Green Residences',
    contractor: 'Deshpande Construction Co.',
    address: 'Plot 12, Vidyanagar Main Road',
    lat: 15.4389,
    lng: 75.0078,
    city: 'Hubli',
    state: 'Karnataka',
    type: 'residential',
    status: 'active',
    startDate: '2025-06-15',
    estimatedEndDate: '2027-03-30',
    currentAQI: 62,
    pm25: 24.8,
    pm10: 38.2,
    complianceScore: 92,
    isCertified: true,
    certificationDate: '2026-03-01',
    violations: 1,
    lastInspection: '2026-04-05',
    suggestions: generateSuggestions(62),
    sensorHistory: generateSensorHistory(62),
    monthlyReports: generateMonthlyReports(62),
  },
  {
    id: 'site-002',
    name: 'Hubli-Dharwad BRTS Corridor Phase-II',
    contractor: 'Karnataka State Infra Ltd.',
    address: 'NH-4 Bypass, near Unkal Cross',
    lat: 15.3800,
    lng: 75.0147,
    city: 'Hubli',
    state: 'Karnataka',
    type: 'infrastructure',
    status: 'active',
    startDate: '2024-11-01',
    estimatedEndDate: '2028-06-30',
    currentAQI: 178,
    pm25: 72.5,
    pm10: 108.3,
    complianceScore: 38,
    isCertified: false,
    violations: 12,
    lastInspection: '2026-03-28',
    suggestions: generateSuggestions(178),
    sensorHistory: generateSensorHistory(178),
    monthlyReports: generateMonthlyReports(178),
  },
  {
    id: 'site-003',
    name: 'Gokul Road IT Park',
    contractor: 'BuildRight Infra Corp.',
    address: 'Gokul Road, near BVB College',
    lat: 15.4260,
    lng: 75.0230,
    city: 'Hubli',
    state: 'Karnataka',
    type: 'commercial',
    status: 'active',
    startDate: '2025-09-20',
    estimatedEndDate: '2027-08-15',
    currentAQI: 95,
    pm25: 38.2,
    pm10: 58.7,
    complianceScore: 75,
    isCertified: true,
    certificationDate: '2026-02-15',
    violations: 4,
    lastInspection: '2026-04-02',
    suggestions: generateSuggestions(95),
    sensorHistory: generateSensorHistory(95),
    monthlyReports: generateMonthlyReports(95),
  },
  {
    id: 'site-004',
    name: 'Tarihal Industrial Warehouse Complex',
    contractor: 'Hubli Steel Frame Builders',
    address: 'KIADB Industrial Area, Tarihal',
    lat: 15.3950,
    lng: 75.0580,
    city: 'Hubli',
    state: 'Karnataka',
    type: 'industrial',
    status: 'active',
    startDate: '2025-03-10',
    estimatedEndDate: '2026-12-30',
    currentAQI: 215,
    pm25: 88.4,
    pm10: 132.1,
    complianceScore: 22,
    isCertified: false,
    violations: 18,
    lastInspection: '2026-03-15',
    suggestions: generateSuggestions(215),
    sensorHistory: generateSensorHistory(215),
    monthlyReports: generateMonthlyReports(215),
  },
  {
    id: 'site-005',
    name: 'Navanagar Premium Villas',
    contractor: 'Patil Homes Pvt. Ltd.',
    address: 'Navanagar, 5th Cross',
    lat: 15.4475,
    lng: 74.9920,
    city: 'Hubli',
    state: 'Karnataka',
    type: 'residential',
    status: 'active',
    startDate: '2025-12-01',
    estimatedEndDate: '2027-11-30',
    currentAQI: 45,
    pm25: 18.2,
    pm10: 27.5,
    complianceScore: 97,
    isCertified: true,
    certificationDate: '2026-03-20',
    violations: 0,
    lastInspection: '2026-04-08',
    suggestions: generateSuggestions(45),
    sensorHistory: generateSensorHistory(45),
    monthlyReports: generateMonthlyReports(45),
  },
  {
    id: 'site-006',
    name: 'Keshwapur Commercial Complex',
    contractor: 'MegaBuild Karnataka',
    address: 'Keshwapur, near HDMC Office',
    lat: 15.4320,
    lng: 75.0350,
    city: 'Hubli',
    state: 'Karnataka',
    type: 'commercial',
    status: 'active',
    startDate: '2025-07-12',
    estimatedEndDate: '2027-04-30',
    currentAQI: 132,
    pm25: 54.1,
    pm10: 81.7,
    complianceScore: 55,
    isCertified: false,
    violations: 8,
    lastInspection: '2026-03-30',
    suggestions: generateSuggestions(132),
    sensorHistory: generateSensorHistory(132),
    monthlyReports: generateMonthlyReports(132),
  },
  {
    id: 'site-007',
    name: 'Dharwad Ring Road Flyover',
    contractor: 'Karnataka State Infra Ltd.',
    address: 'Dharwad-Belgaum Highway Junction',
    lat: 15.4600,
    lng: 74.9850,
    city: 'Dharwad',
    state: 'Karnataka',
    type: 'infrastructure',
    status: 'active',
    startDate: '2025-01-05',
    estimatedEndDate: '2026-09-30',
    currentAQI: 88,
    pm25: 35.6,
    pm10: 54.2,
    complianceScore: 79,
    isCertified: true,
    certificationDate: '2026-01-20',
    violations: 3,
    lastInspection: '2026-04-01',
    suggestions: generateSuggestions(88),
    sensorHistory: generateSensorHistory(88),
    monthlyReports: generateMonthlyReports(88),
  },
  {
    id: 'site-008',
    name: 'Unkal Lake View Apartments',
    contractor: 'Deshpande Construction Co.',
    address: 'Unkal, near Unkal Lake Garden',
    lat: 15.3900,
    lng: 75.0050,
    city: 'Hubli',
    state: 'Karnataka',
    type: 'residential',
    status: 'active',
    startDate: '2026-01-15',
    estimatedEndDate: '2028-02-28',
    currentAQI: 53,
    pm25: 21.3,
    pm10: 32.8,
    complianceScore: 89,
    isCertified: true,
    certificationDate: '2026-03-10',
    violations: 1,
    lastInspection: '2026-04-09',
    suggestions: generateSuggestions(53),
    sensorHistory: generateSensorHistory(53),
    monthlyReports: generateMonthlyReports(53),
  },
];

export const alerts: Alert[] = [
  {
    id: 'alert-001', siteId: 'site-004', siteName: 'Tarihal Industrial Warehouse Complex',
    type: 'aqi_exceeded', message: 'AQI exceeded 200! Immediate action required. Current level: 215. HDMC notice issued.',
    severity: 'critical', timestamp: new Date(Date.now() - 30 * 60000).toISOString(), read: false,
  },
  {
    id: 'alert-002', siteId: 'site-002', siteName: 'Hubli-Dharwad BRTS Corridor Phase-II',
    type: 'aqi_exceeded', message: 'AQI crossed unsafe threshold (150). Current level: 178. HDMC monitoring.',
    severity: 'critical', timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), read: false,
  },
  {
    id: 'alert-003', siteId: 'site-006', siteName: 'Keshwapur Commercial Complex',
    type: 'violation', message: 'Uncovered construction materials detected near HDMC office area. 3rd violation this month.',
    severity: 'warning', timestamp: new Date(Date.now() - 5 * 3600000).toISOString(), read: true,
  },
  {
    id: 'alert-004', siteId: 'site-003', siteName: 'Gokul Road IT Park',
    type: 'inspection_due', message: 'HDMC monthly inspection due in 3 days. Prepare compliance documents.',
    severity: 'info', timestamp: new Date(Date.now() - 12 * 3600000).toISOString(), read: true,
  },
  {
    id: 'alert-005', siteId: 'site-007', siteName: 'Dharwad Ring Road Flyover',
    type: 'certification_expiry', message: 'GreenSite certification expires in 15 days. Schedule HDMC renewal.',
    severity: 'warning', timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), read: false,
  },
];

export const certificates: Certificate[] = [
  { id: 'cert-001', siteId: 'site-001', siteName: 'Vidyanagar Green Residences', issuedDate: '2026-03-01', expiryDate: '2026-09-01', complianceScore: 92, rating: 'A+', status: 'active' },
  { id: 'cert-002', siteId: 'site-003', siteName: 'Gokul Road IT Park', issuedDate: '2026-02-15', expiryDate: '2026-08-15', complianceScore: 75, rating: 'B+', status: 'active' },
  { id: 'cert-003', siteId: 'site-005', siteName: 'Navanagar Premium Villas', issuedDate: '2026-03-20', expiryDate: '2026-09-20', complianceScore: 97, rating: 'A+', status: 'active' },
  { id: 'cert-004', siteId: 'site-007', siteName: 'Dharwad Ring Road Flyover', issuedDate: '2026-01-20', expiryDate: '2026-07-20', complianceScore: 79, rating: 'B', status: 'active' },
  { id: 'cert-005', siteId: 'site-008', siteName: 'Unkal Lake View Apartments', issuedDate: '2026-03-10', expiryDate: '2026-09-10', complianceScore: 89, rating: 'A', status: 'active' },
];

// Utility functions
export function getAQICategory(aqi: number): { label: string; color: string; textColor: string; bg: string; className: string } {
  if (aqi <= 50) return { label: 'Good', color: '#22c55e', textColor: '#15803d', bg: '#dcfce7', className: 'aqi-good' };
  if (aqi <= 100) return { label: 'Moderate', color: '#f59e0b', textColor: '#92400e', bg: '#fef3c7', className: 'aqi-moderate' };
  if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', color: '#f97316', textColor: '#9a3412', bg: '#ffedd5', className: 'aqi-unhealthy-sensitive' };
  if (aqi <= 200) return { label: 'Unhealthy', color: '#ef4444', textColor: '#b91c1c', bg: '#fee2e2', className: 'aqi-unhealthy' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: '#a855f7', textColor: '#6b21a8', bg: '#f3e8ff', className: 'aqi-very-unhealthy' };
  return { label: 'Hazardous', color: '#7f1d1d', textColor: '#7f1d1d', bg: '#fef2f2', className: 'aqi-hazardous' };
}

export function getComplianceColor(score: number): string {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#f59e0b';
  if (score >= 40) return '#f97316';
  return '#ef4444';
}

export function isSafe(aqi: number): boolean {
  return aqi <= 100;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function getTimeSince(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Simulate real-time data updates
export function simulateSensorUpdate(site: ConstructionSite): ConstructionSite {
  const variance = (Math.random() - 0.5) * 10;
  const newAQI = Math.max(10, Math.min(350, site.currentAQI + variance));
  const newPM25 = Math.max(5, site.pm25 + (Math.random() - 0.5) * 5);
  const newPM10 = Math.max(8, site.pm10 + (Math.random() - 0.5) * 8);
  
  return {
    ...site,
    currentAQI: Math.round(newAQI),
    pm25: Math.round(newPM25 * 10) / 10,
    pm10: Math.round(newPM10 * 10) / 10,
  };
}

// AI suggestion generator
export function generateAISuggestion(aqi: number, _pm25?: number, _pm10?: number): string {
  void _pm25;
  void _pm10;
  if (aqi > 200) {
    return "🚨 CRITICAL: AQI is dangerously high. Immediately halt dust-generating activities, deploy maximum water sprinklers, install anti-smog guns, and cover all exposed materials. Consider temporary work suspension for highest-dust operations.";
  }
  if (aqi > 150) {
    return "⚠️ WARNING: AQI is in the unhealthy range. Increase water sprinkling frequency to every hour, ensure all green nets are properly installed, cover idle materials, and schedule heavy machinery operations during low-wind periods.";
  }
  if (aqi > 100) {
    return "⚡ MODERATE: AQI is approaching unsafe levels. Maintain regular water sprinkling, check green net coverage, keep stockpiles covered, and monitor wind direction to adjust operations accordingly.";
  }
  if (aqi > 50) {
    return "✅ SATISFACTORY: AQI is within acceptable range. Continue current mitigation measures. Consider optimizing vehicle routes to reduce idle time and maintain equipment emissions standards.";
  }
  return "🌿 EXCELLENT: AQI is in the good range. Great work maintaining air quality! Continue current practices and document procedures for compliance certification.";
}
