'use client';

import React, { useState, useEffect } from 'react';
import { constructionSites, getAQICategory, isSafe, formatDate } from '@/lib/data';
import { ConstructionSite } from '@/lib/types';
import {
  Leaf, Shield, BarChart3, MapPin, Search, ChevronRight, ArrowRight,
  Wind, Droplets, Thermometer, Eye, Award, Building2, AlertTriangle,
  CheckCircle2, XCircle, Menu, X, Sun, Moon, TrendingUp, Users, Globe,
  Activity, Zap, FileCheck
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('all');
  const [sites, setSites] = useState<ConstructionSite[]>(constructionSites);

  useEffect(() => {
    const interval = setInterval(() => {
      setSites(prev => prev.map(site => ({
        ...site,
        currentAQI: Math.max(10, Math.min(350, site.currentAQI + (Math.random() - 0.5) * 6)),
        pm25: Math.max(5, site.pm25 + (Math.random() - 0.5) * 3),
        pm10: Math.max(8, site.pm10 + (Math.random() - 0.5) * 4),
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  const filteredSites = sites.filter(site => {
    const matchesSearch = site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.contractor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = selectedCity === 'all' || site.city === selectedCity;
    return matchesSearch && matchesCity;
  });

  const safeSites = sites.filter(s => isSafe(Math.round(s.currentAQI))).length;
  const avgAQI = Math.round(sites.reduce((a, b) => a + b.currentAQI, 0) / sites.length);
  const certifiedCount = sites.filter(s => s.isCertified).length;

  const cities = [...new Set(sites.map(s => s.city))];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'all 0.3s ease' }}>
      {/* Navbar */}
      <nav className="glass" style={{
        position: 'sticky', top: 0, zIndex: 100,
        padding: '0 24px',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <div style={{
          maxWidth: 1400, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          height: 72,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'linear-gradient(135deg, #22c55e, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(34, 197, 94, 0.3)',
            }}>
              <Leaf size={24} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, letterSpacing: -0.5 }}>
                <span className="gradient-text">GreenSite</span>
              </h1>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, letterSpacing: 0.5 }}>
                PUC FOR CONSTRUCTION SITES
              </p>
            </div>
          </div>

          {/* Desktop nav links */}
          <div className="desktop-nav" style={{
            display: 'flex', alignItems: 'center', gap: 32,
          }}>
            <a href="#sites" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', textDecoration: 'none', transition: 'color 0.2s' }}>
              Nearby Sites
            </a>
            <Link href="/dashboard" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', textDecoration: 'none' }}>
              Contractor Portal
            </Link>
            <Link href="/admin" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', textDecoration: 'none' }}>
              HDMC Dashboard
            </Link>
            <Link href="/certification" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', textDecoration: 'none' }}>
              Certification
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setIsDark(!isDark)} style={{
              width: 40, height: 40, borderRadius: 10,
              border: '1px solid var(--border-color)',
              background: 'var(--bg-secondary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-secondary)',
            }}>
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link href="/login" className="btn-primary" style={{ padding: '10px 20px', fontSize: 13 }}>
              Sign In
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                display: 'none', width: 40, height: 40, borderRadius: 10,
                border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
                alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                color: 'var(--text-secondary)',
              }}
              className="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        padding: '80px 24px 60px',
        background: 'linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background decorations */}
        <div style={{
          position: 'absolute', top: -100, right: -100,
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34, 197, 94, 0.08) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: -150, left: -150,
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34, 197, 94, 0.05) 0%, transparent 70%)',
        }} />

        <div style={{ maxWidth: 1400, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', maxWidth: 800, margin: '0 auto' }}>
            <div className="animate-fade-in" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 16px', borderRadius: 30,
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(5, 150, 105, 0.1))',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              marginBottom: 24, fontSize: 13, fontWeight: 600, color: '#16a34a',
            }}>
              <Activity size={14} />
              Real-time AQI Monitoring Active
              <span className="status-dot status-dot-safe" style={{ width: 6, height: 6, marginLeft: 4 }} />
            </div>

            <h1 className="animate-fade-in stagger-1" style={{
              fontSize: 'clamp(36px, 5vw, 64px)',
              fontWeight: 900, lineHeight: 1.1,
              letterSpacing: -1.5,
              marginBottom: 20,
            }}>
              Making Construction Sites{' '}
              <span className="gradient-text">Breathable</span>
            </h1>

            <p className="animate-fade-in stagger-2" style={{
              fontSize: 18, color: 'var(--text-secondary)',
              lineHeight: 1.6, marginBottom: 36, maxWidth: 600, margin: '0 auto 36px',
            }}>
              Monitor dust pollution in real-time, get actionable suggestions, and earn green certification for your construction sites.
            </p>

            <div className="animate-fade-in stagger-3" style={{
              display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap',
            }}>
              <a href="#sites" className="btn-primary" style={{ padding: '14px 32px', fontSize: 15 }}>
                <Eye size={18} />
                Check Nearby Sites
              </a>
              <Link href="/login" className="btn-secondary" style={{ padding: '14px 32px', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                <Shield size={18} />
                Portal Access
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Stats Row */}
          <div className="animate-fade-in stagger-4" style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 20, marginTop: 60, maxWidth: 900, margin: '60px auto 0',
          }}>
            {[
              { icon: <Building2 size={22} />, value: sites.length, label: 'Sites Monitored', color: '#3b82f6' },
              { icon: <Wind size={22} />, value: avgAQI, label: 'Avg. AQI Index', color: getAQICategory(avgAQI).color },
              { icon: <CheckCircle2 size={22} />, value: safeSites, label: 'Safe Sites', color: '#22c55e' },
              { icon: <Award size={22} />, value: certifiedCount, label: 'Certified Sites', color: '#f59e0b' },
            ].map((stat, i) => (
              <div key={i} className="card" style={{
                textAlign: 'center', padding: '28px 20px',
                background: 'var(--bg-card)',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: `${stat.color}15`, color: stat.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                }}>
                  {stat.icon}
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: -1 }}>{stat.value}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500, marginTop: 4 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sites Section */}
      <section id="sites" style={{ padding: '60px 24px', maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, marginBottom: 8 }}>
            Nearby Construction Sites
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
            Check real-time pollution status of construction sites in Hubli-Dharwad
          </p>
        </div>

        {/* Search & Filters */}
        <div style={{
          display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap',
        }}>
          <div style={{ position: 'relative', flex: '1 1 300px' }}>
            <Search size={18} style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }} />
            <input
              type="text"
              placeholder="Search by site name, address, or contractor..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input-field"
              style={{ paddingLeft: 42 }}
            />
          </div>
          <select
            value={selectedCity}
            onChange={e => setSelectedCity(e.target.value)}
            className="input-field"
            style={{ width: 'auto', minWidth: 160 }}
          >
            <option value="all">All Cities</option>
            {cities.map(city => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>

        {/* Site Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: 20,
        }}>
          {filteredSites.map((site, index) => {
            const aqiInfo = getAQICategory(Math.round(site.currentAQI));
            const safe = isSafe(Math.round(site.currentAQI));
            return (
              <div
                key={site.id}
                className="card animate-fade-in"
                style={{ animationDelay: `${index * 0.08}s`, opacity: 0, cursor: 'pointer' }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span className={`status-dot ${safe ? 'status-dot-safe' : site.currentAQI > 150 ? 'status-dot-unsafe' : 'status-dot-moderate'}`} />
                      <span className={`badge ${safe ? 'badge-safe' : site.currentAQI > 150 ? 'badge-unsafe' : 'badge-moderate'}`} style={{ fontSize: 10 }}>
                        {safe ? 'SAFE' : site.currentAQI > 150 ? 'UNSAFE' : 'MODERATE'}
                      </span>
                      {site.isCertified && (
                        <span className="badge badge-certified" style={{ fontSize: 10 }}>
                          <Award size={10} /> CERTIFIED
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{site.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text-muted)' }}>
                      <MapPin size={12} />
                      {site.address}, {site.city}
                    </div>
                  </div>
                  {/* AQI Circle */}
                  <div style={{
                    width: 64, height: 64, borderRadius: '50%',
                    background: `${aqiInfo.color}15`,
                    border: `3px solid ${aqiInfo.color}`,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <span style={{ fontSize: 20, fontWeight: 800, color: aqiInfo.color, lineHeight: 1 }}>
                      {Math.round(site.currentAQI)}
                    </span>
                    <span style={{ fontSize: 8, fontWeight: 600, color: aqiInfo.color, textTransform: 'uppercase' }}>
                      AQI
                    </span>
                  </div>
                </div>

                {/* Metrics */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
                  gap: 12, marginBottom: 16,
                  padding: '12px 0',
                  borderTop: '1px solid var(--border-color)',
                  borderBottom: '1px solid var(--border-color)',
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 2 }}>PM2.5</div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{site.pm25.toFixed(1)}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>µg/m³</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 2 }}>PM10</div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{site.pm10.toFixed(1)}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>µg/m³</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 2 }}>Score</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: getAQICategory(100 - site.complianceScore + 50).color }}>
                      {site.complianceScore}%
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>compliance</div>
                  </div>
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    <span style={{ fontWeight: 500 }}>{site.contractor}</span>
                  </div>
                  <Link href={`/dashboard?site=${site.id}`} style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    fontSize: 13, fontWeight: 600, color: '#16a34a',
                    textDecoration: 'none',
                  }}>
                    Details <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {filteredSites.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            color: 'var(--text-muted)',
          }}>
            <Search size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
            <p style={{ fontSize: 16, fontWeight: 500 }}>No sites found matching your search</p>
          </div>
        )}
      </section>

      {/* How It Works */}
      <section style={{
        padding: '80px 24px',
        background: 'var(--bg-secondary)',
      }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: -0.5, marginBottom: 12 }}>
              How <span className="gradient-text">GreenSite</span> Works
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 600, margin: '0 auto' }}>
              A complete ecosystem for construction pollution management
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 24,
          }}>
            {[
              {
                icon: <Zap size={28} />, title: 'Real-Time Monitoring',
                desc: 'IoT sensors continuously measure PM2.5, PM10, and AQI levels at each construction site.',
                color: '#3b82f6',
              },
              {
                icon: <TrendingUp size={28} />, title: 'Smart Analysis',
                desc: 'AI-powered analysis suggests actionable steps to reduce dust pollution effectively.',
                color: '#8b5cf6',
              },
              {
                icon: <FileCheck size={28} />, title: 'Compliance Reports',
                desc: 'Automated monthly reports track violations, trends, and improvement progress.',
                color: '#f59e0b',
              },
              {
                icon: <Award size={28} />, title: 'Green Certification',
                desc: 'Sites meeting standards receive digital GreenSite certificates with compliance ratings.',
                color: '#22c55e',
              },
              {
                icon: <Users size={28} />, title: 'HDMC Oversight',
                desc: 'Hubli-Dharwad Municipal Corporation monitors all sites remotely, identifies violators, and enforces regulations efficiently.',
                color: '#ef4444',
              },
              {
                icon: <Globe size={28} />, title: 'Public Transparency',
                desc: 'Citizens can check pollution status of nearby sites anytime for public accountability.',
                color: '#06b6d4',
              },
            ].map((item, i) => (
              <div key={i} className="card animate-fade-in" style={{
                textAlign: 'center', padding: '32px 24px',
                animationDelay: `${i * 0.1}s`, opacity: 0,
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: `${item.color}12`, color: item.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AQI Scale Reference */}
      <section style={{ padding: '60px 24px', maxWidth: 1400, margin: '0 auto' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24, textAlign: 'center' }}>
          AQI Scale Reference
        </h2>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 12,
        }}>
          {[
            { range: '0-50', label: 'Good', color: '#22c55e', emoji: '🌿' },
            { range: '51-100', label: 'Moderate', color: '#f59e0b', emoji: '⚡' },
            { range: '101-150', label: 'Unhealthy (Sensitive)', color: '#f97316', emoji: '⚠️' },
            { range: '151-200', label: 'Unhealthy', color: '#ef4444', emoji: '🚨' },
            { range: '201-300', label: 'Very Unhealthy', color: '#a855f7', emoji: '☠️' },
            { range: '301+', label: 'Hazardous', color: '#7f1d1d', emoji: '💀' },
          ].map((item, i) => (
            <div key={i} style={{
              padding: '16px', borderRadius: 12,
              background: `${item.color}10`,
              border: `1px solid ${item.color}30`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.emoji}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: item.color }}>{item.range}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: item.color, marginTop: 4 }}>{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '40px 24px',
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
      }}>
        <div style={{
          maxWidth: 1400, margin: '0 auto',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #22c55e, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Leaf size={20} color="white" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16 }}>
              <span className="gradient-text">GreenSite</span>
            </span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            © 2026 GreenSite × HDMC. Making Hubli-Dharwad construction cleaner, one site at a time.
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Link href="/login" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>Sign In</Link>
            <Link href="/dashboard" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>Dashboard</Link>
            <Link href="/admin" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>Admin</Link>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
