import mongoose, { Schema, Model } from 'mongoose';
import type { Alert } from '@/lib/types';

export interface AlertDocument extends Omit<Alert, 'id'>, mongoose.Document {
  alertId: string;
}

const AlertSchema = new Schema<AlertDocument>(
  {
    alertId: { type: String, required: true, unique: true, index: true },
    siteId: { type: String, required: true, index: true },
    siteName: { type: String, required: true },
    type: {
      type: String,
      enum: ['aqi_exceeded', 'violation', 'certification_expiry', 'inspection_due'],
      required: true,
    },
    message: { type: String, required: true },
    severity: { type: String, enum: ['critical', 'warning', 'info'], required: true },
    timestamp: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const AlertModel: Model<AlertDocument> =
  mongoose.models.Alert || mongoose.model<AlertDocument>('Alert', AlertSchema);
