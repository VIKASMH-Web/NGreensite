'use client';

import React, { useState } from 'react';
import { Leaf, Mail, Lock, ArrowRight, Building2, Shield, Eye, EyeOff, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'contractor' | 'admin'>('contractor');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || 'Invalid credentials');
        setIsLoading(false);
        return;
      }

      if (json.user?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setErrorMsg('Unable to reach authentication server.');
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute', top: '10%', left: '10%',
        width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(34, 197, 94, 0.08) 0%, transparent 70%)',
      }} />
      <div style={{
        position: 'absolute', bottom: '10%', right: '10%',
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(34, 197, 94, 0.06) 0%, transparent 70%)',
      }} />

      {/* Left panel - Branding */}
      <div style={{
        flex: 1,
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px',
        position: 'relative',
      }} className="login-left">
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48, textDecoration: 'none' }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'linear-gradient(135deg, #22c55e, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 30px rgba(34, 197, 94, 0.3)',
          }}>
            <Leaf size={26} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: 'white', letterSpacing: -0.5 }}>GreenSite</h1>
            <p style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500, letterSpacing: 1 }}>PUC FOR CONSTRUCTION SITES</p>
          </div>
        </Link>

        <h2 style={{
          fontSize: 'clamp(28px, 3.5vw, 44px)',
          fontWeight: 900, color: 'white',
          lineHeight: 1.2, letterSpacing: -1,
          marginBottom: 20,
        }}>
          Monitor. Comply.{' '}
          <span style={{
            background: 'linear-gradient(135deg, #22c55e, #4ade80)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>Certify.</span>
        </h2>

        <p style={{
          fontSize: 16, color: '#94a3b8', lineHeight: 1.7,
          maxWidth: 440, marginBottom: 40,
        }}>
          Access your construction site&apos;s real-time pollution dashboard, track compliance metrics, and manage your GreenSite certification.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { icon: <Building2 size={18} />, text: 'Real-time AQI monitoring for all your sites' },
            { icon: <Shield size={18} />, text: 'Digital compliance certificates & ratings' },
            { icon: <Users size={18} />, text: 'HDMC-approved inspection reports' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              color: '#cbd5e1', fontSize: 14,
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'rgba(34, 197, 94, 0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#4ade80',
              }}>
                {item.icon}
              </div>
              {item.text}
            </div>
          ))}
        </div>
      </div>

      {/* Right panel - Login Form */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}>
        <div className="animate-scale-in" style={{
          width: '100%', maxWidth: 440,
          background: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(51, 65, 85, 0.4)',
          borderRadius: 24, padding: 40,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        }}>
          <h3 style={{ fontSize: 24, fontWeight: 800, color: 'white', marginBottom: 8 }}>Welcome back</h3>
          <p style={{ fontSize: 14, color: '#94a3b8', marginBottom: 28 }}>
            Sign in to access your dashboard
          </p>

          {/* Role Toggle */}
          <div style={{
            display: 'flex', gap: 8, marginBottom: 24,
            background: 'rgba(15, 23, 42, 0.5)',
            borderRadius: 14, padding: 4,
          }}>
            {(['contractor', 'admin'] as const).map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                style={{
                  flex: 1, padding: '10px 16px',
                  borderRadius: 10, border: 'none',
                  background: role === r ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'transparent',
                  color: role === r ? 'white' : '#94a3b8',
                  fontWeight: 600, fontSize: 13,
                  cursor: 'pointer', transition: 'all 0.3s ease',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}
              >
                {r === 'contractor' ? <Building2 size={14} /> : <Shield size={14} />}
                {r === 'contractor' ? 'Contractor' : 'HDMC Admin'}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin}>
            {errorMsg && (
              <div style={{
                marginBottom: 16, padding: '10px 14px', borderRadius: 10,
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#fca5a5', fontSize: 13, fontWeight: 500,
              }}>
                {errorMsg}
              </div>
            )}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', fontWeight: 500, marginBottom: 6 }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: '#64748b',
                }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder={role === 'contractor' ? 'contractor@company.com' : 'admin@hdmc.gov.in'}
                  style={{
                    width: '100%', padding: '12px 16px 12px 42px',
                    borderRadius: 12, border: '1px solid rgba(51, 65, 85, 0.5)',
                    background: 'rgba(15, 23, 42, 0.5)',
                    color: 'white', fontSize: 14, outline: 'none',
                    transition: 'border-color 0.3s',
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', fontWeight: 500, marginBottom: 6 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: '#64748b',
                }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{
                    width: '100%', padding: '12px 42px',
                    borderRadius: 12, border: '1px solid rgba(51, 65, 85, 0.5)',
                    background: 'rgba(15, 23, 42, 0.5)',
                    color: 'white', fontSize: 14, outline: 'none',
                    transition: 'border-color 0.3s',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: '#64748b', cursor: 'pointer',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%', padding: '14px',
                borderRadius: 12, border: 'none',
                background: isLoading ? '#166534' : 'linear-gradient(135deg, #22c55e, #16a34a)',
                color: 'white', fontWeight: 700, fontSize: 15,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 4px 20px rgba(34, 197, 94, 0.3)',
              }}
            >
              {isLoading ? (
                <div style={{
                  width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: 'white', borderRadius: '50%',
                  animation: 'spin-slow 1s linear infinite',
                }} />
              ) : (
                <>
                  Sign In as {role === 'contractor' ? 'Contractor' : 'HDMC Admin'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div style={{
            marginTop: 20, padding: '14px', borderRadius: 12,
            background: 'rgba(34, 197, 94, 0.08)',
            border: '1px solid rgba(34, 197, 94, 0.15)',
          }}>
            <p style={{ fontSize: 12, color: '#86efac', fontWeight: 500, textAlign: 'center', lineHeight: 1.6 }}>
              MongoDB Demo Accounts (Password: <strong>GreenSite123!</strong>)<br />
              Contractor: contractor@greensite.local • Admin: admin@hdmc.gov.in
            </p>
          </div>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#64748b' }}>
            <Link href="/" style={{ color: '#4ade80', textDecoration: 'none', fontWeight: 500 }}>
              ← Back to Home
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .login-left {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
