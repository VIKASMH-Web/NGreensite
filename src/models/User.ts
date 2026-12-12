import mongoose, { Schema, Model } from 'mongoose';

export interface UserDocument extends mongoose.Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'contractor' | 'admin' | 'public';
  company?: string;
  sites: string[];
}

const UserSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['contractor', 'admin', 'public'], default: 'contractor' },
    company: { type: String, default: '' },
    sites: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const UserModel: Model<UserDocument> =
  mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema);
