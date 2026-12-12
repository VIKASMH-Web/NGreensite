import mongoose, { Schema, Model } from 'mongoose';
import type { Certificate } from '@/lib/types';

export interface CertificateDocument extends Omit<Certificate, 'id'>, mongoose.Document {
  certId: string;
}

const CertificateSchema = new Schema<CertificateDocument>(
  {
    certId: { type: String, required: true, unique: true, index: true },
    siteId: { type: String, required: true, index: true },
    siteName: { type: String, required: true },
    issuedDate: { type: String, required: true },
    expiryDate: { type: String, required: true },
    complianceScore: { type: Number, required: true },
    rating: { type: String, enum: ['A+', 'A', 'B+', 'B', 'C'], required: true },
    status: { type: String, enum: ['active', 'expired', 'revoked'], default: 'active' },
  },
  { timestamps: true }
);

export const CertificateModel: Model<CertificateDocument> =
  mongoose.models.Certificate ||
  mongoose.model<CertificateDocument>('Certificate', CertificateSchema);
