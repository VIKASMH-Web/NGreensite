import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToMongoDB } from '@/lib/mongodb';

export async function GET() {
  try {
    await connectToMongoDB();
    return NextResponse.json({
      success: true,
      service: 'GreenSite API',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      dbName: mongoose.connection.name,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database connection failed';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
