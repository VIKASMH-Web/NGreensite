import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectToMongoDB } from '@/lib/mongodb';
import { UserModel } from '@/models/User';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('greensite_token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }

    const secret = process.env.JWT_SECRET || 'greensite_dev_fallback_secret';
    const decoded = jwt.verify(token, secret) as { id: string };

    await connectToMongoDB();
    const user = await UserModel.findById(decoded.id).lean();
    if (!user) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
        sites: user.sites,
      },
    });
  } catch {
    return NextResponse.json({ success: false, user: null }, { status: 401 });
  }
}
