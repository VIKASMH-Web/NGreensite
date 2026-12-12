import mongoose, { Schema, Model } from 'mongoose';
import type { ConstructionSite } from '@/lib/types';

export interface SiteDocument extends Omit<ConstructionSite, 'id'>, mongoose.Document {
  siteId: string;
}

const SuggestionSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['water_sprinkling', 'cover_materials', 'green_nets', 'equipment_maintenance', 'scheduling', 'barrier'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], required: true },
    status: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
    estimatedReduction: { type: Number, required: true },
  },
  { _id: false }
);

const SensorReadingSchema = new Schema(
  {
    timestamp: { type: String, required: true },
    pm25: { type: Number, required: true },
    pm10: { type: Number, required: true },
    aqi: { type: Number, required: true },
    temperature: { type: Number, required: true },
    humidity: { type: Number, required: true },
    windSpeed: { type: Number, required: true },
  },
  { _id: false }
);

const MonthlyReportSchema = new Schema(
  {
    month: { type: String, required: true },
    year: { type: Number, required: true },
    avgAQI: { type: Number, required: true },
    maxAQI: { type: Number, required: true },
    minAQI: { type: Number, required: true },
    violationDays: { type: Number, required: true },
    complianceRate: { type: Number, required: true },
    suggestions: { type: Number, required: true },
    suggestionsCompleted: { type: Number, required: true },
  },
  { _id: false }
);

const SiteSchema = new Schema<SiteDocument>(
  {
    siteId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    contractor: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    city: { type: String, required: true, index: true },
    state: { type: String, required: true },
    type: {
      type: String,
      enum: ['residential', 'commercial', 'infrastructure', 'industrial'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed'],
      default: 'active',
    },
    startDate: { type: String, required: true },
    estimatedEndDate: { type: String, required: true },
    currentAQI: { type: Number, required: true },
    pm25: { type: Number, required: true },
    pm10: { type: Number, required: true },
    complianceScore: { type: Number, required: true, min: 0, max: 100 },
    isCertified: { type: Boolean, default: false },
    certificationDate: { type: String },
    violations: { type: Number, default: 0 },
    lastInspection: { type: String, required: true },
    suggestions: { type: [SuggestionSchema], default: [] },
    sensorHistory: { type: [SensorReadingSchema], default: [] },
    monthlyReports: { type: [MonthlyReportSchema], default: [] },
  },
  { timestamps: true }
);

export const SiteModel: Model<SiteDocument> =
  mongoose.models.Site || mongoose.model<SiteDocument>('Site', SiteSchema);
