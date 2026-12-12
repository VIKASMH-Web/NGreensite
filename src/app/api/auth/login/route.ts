import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ensureSeeded } from '@/lib/seedData';
import { UserModel } from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const { email, password, role } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const user = await UserModel.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+passwordHash'
    );

    if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (role && user.role !== role) {
      return NextResponse.json(
        { success: false, message: `Account does not have ${role} access.` },
        { status: 403 }
      );
    }

    const secret = process.env.JWT_SECRET || 'greensite_dev_fallback_secret';
    const token = jwt.sign(
      { id: user._id.toString(), role: user.role, email: user.email },
      secret,
      { expiresIn: '7d' }
    );

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
        sites: user.sites,
      },
    });

    response.cookies.set('greensite_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Login failed';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete('greensite_token');
  return response;
}
