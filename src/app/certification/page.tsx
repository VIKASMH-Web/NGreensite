'use client';

import React, { useState } from 'react';
import { constructionSites, certificates, getAQICategory, formatDate, getComplianceColor } from '@/lib/data';
import {
  Leaf, Award, CheckCircle2, XCircle, Shield, Download,
  Star, ChevronRight, Search, ArrowLeft, TrendingUp, Building2,
  Calendar
} from 'lucide-react';
import Link from 'next/link';

export default function CertificationPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCert, setSelectedCert] = useState<string | null>(null);

  const filteredCerts = certificates.filter(c =>
    c.siteName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const allSites = constructionSites;
  const certifiedSites = allSites.filter(s => s.isCertified);
  const pendingSites = allSites.filter(s => !s.isCertified && s.complianceScore >= 60);
  const failedSites = allSites.filter(s => !s.isCertified && s.complianceScore < 60);

  const selectedCertData = selectedCert ? certificates.find(c => c.id === selectedCert) : null;
  const selectedSiteData = selectedCertData ? allSites.find(s => s.id === selectedCertData.siteId) : null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      {/* Navbar */}
      <nav style={{
        padding: '0 24px',
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-color)',
        position: 'sticky', top: 0, zIndex: 30,
      }}>
        <div style={{
          maxWidth: 1400, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          height: 64,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Link href="/" style={{
              display: 'flex', alignItems: 'center', gap: 8,
              color: 'var(--text-secondary)', textDecoration: 'none',
              fontSize: 14, fontWeight: 500,
            }}>
              <ArrowLeft size={16} />
              Back
            </Link>
            <div style={{ width: 1, height: 24, background: 'var(--border-color)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg, #22c55e, #059669)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Award size={20} color="white" />
              </div>
              <h1 style={{ fontSize: 17, fontWeight: 800 }}>
                <span className="gradient-text">GreenSite</span> Certification
              </h1>
            </div>
          </div>
          <Link href="/login" className="btn-primary" style={{ padding: '8px 18px', fontSize: 13 }}>
            Apply Now
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        padding: '60px 24px',
        background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.04), rgba(5, 150, 105, 0.02))',
        textAlign: 'center',
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, #22c55e, #15803d)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px', color: 'white',
          boxShadow: '0 8px 30px rgba(34, 197, 94, 0.3)',
        }}>
          <Award size={36} />
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, letterSpacing: -1, marginBottom: 12 }}>
          GreenSite Certification Program
        </h1>
        <p style={{
          fontSize: 16, color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto',
          lineHeight: 1.7,
        }}>
          Digital certification for construction sites that maintain air quality within safe limits.
          Earn your green badge and build responsibly.
        </p>

        {/* Stats */}
        <div style={{
          display: 'flex', gap: 32, justifyContent: 'center', marginTop: 32,
          flexWrap: 'wrap',
        }}>
          {[
            { value: certifiedSites.length, label: 'Certified Sites', color: '#22c55e' },
            { value: pendingSites.length, label: 'Near Eligible', color: '#f59e0b' },
            { value: failedSites.length, label: 'Not Eligible', color: '#ef4444' },
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Certificates Grid */}
      <section style={{ padding: '40px 24px', maxWidth: 1400, margin: '0 auto' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 24, flexWrap: 'wrap', gap: 12,
        }}>
          <h2 style={{ fontSize: 22, fontWeight: 800 }}>Active Certificates</h2>
          <div style={{ position: 'relative', width: 280 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text" placeholder="Search certificates..."
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="input-field" style={{ paddingLeft: 36, fontSize: 13 }}
            />
          </div>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 20,
        }}>
          {filteredCerts.map((cert, i) => {
            const site = allSites.find(s => s.id === cert.siteId);
            return (
              <div
                key={cert.id}
                className="card animate-fade-in"
                style={{
                  animationDelay: `${i * 0.1}s`, opacity: 0,
                  cursor: 'pointer',
                  border: selectedCert === cert.id
                    ? '2px solid #22c55e'
                    : '1px solid var(--border-color)',
                }}
                onClick={() => setSelectedCert(selectedCert === cert.id ? null : cert.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <CheckCircle2 size={16} color="#22c55e" />
                      <span className="badge badge-certified" style={{ fontSize: 10 }}>CERTIFIED</span>
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{cert.siteName}</h3>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>ID: {cert.id.toUpperCase()}</p>
                  </div>
                  <div style={{
                    fontSize: 28, fontWeight: 900,
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}>
                    {cert.rating}
                  </div>
                </div>

                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  gap: 10, marginBottom: 16,
                }}>
                  <div style={{
                    padding: 12, borderRadius: 10,
                    background: 'var(--bg-secondary)', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Score</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#22c55e' }}>{cert.complianceScore}%</div>
                  </div>
                  <div style={{
                    padding: 12, borderRadius: 10,
                    background: 'var(--bg-secondary)', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Current AQI</div>
                    <div style={{
                      fontSize: 22, fontWeight: 800,
                      color: site ? getAQICategory(Math.round(site.currentAQI)).color : '#22c55e',
                    }}>
                      {site ? Math.round(site.currentAQI) : 'N/A'}
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: 11, color: 'var(--text-muted)',
                }}>
                  <span>Issued: {formatDate(cert.issuedDate)}</span>
                  <span>Expires: {formatDate(cert.expiryDate)}</span>
                </div>

                {/* Expanded Detail */}
                {selectedCert === cert.id && (
                  <div className="animate-slide-down" style={{
                    marginTop: 16, padding: 16, borderRadius: 12,
                    background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.04), rgba(5, 150, 105, 0.02))',
                    border: '1px solid rgba(34, 197, 94, 0.15)',
                  }}>
                    <div className="certificate" style={{
                      padding: 28, textAlign: 'center', marginBottom: 12,
                    }}>
                      <div className="certificate-seal" style={{ margin: '0 auto 12px', width: 56, height: 56 }}>
                        <Award size={28} />
                      </div>
                      <h4 style={{ fontSize: 18, fontWeight: 800, color: '#15803d', marginBottom: 4 }}>
                        GreenSite Certified ✓
                      </h4>
                      <p style={{ fontSize: 14, color: '#166534', fontWeight: 600 }}>{cert.siteName}</p>
                      <p style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>
                        Certificate ID: GS-{cert.id.split('-')[1]}-2026
                      </p>
                    </div>
                    {site && (
                      <div style={{ fontSize: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Contractor</span>
                          <span style={{ fontWeight: 600 }}>{site.contractor}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Location</span>
                          <span style={{ fontWeight: 600 }}>{site.city}, {site.state}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Total Violations</span>
                          <span style={{ fontWeight: 600, color: site.violations > 3 ? '#f59e0b' : '#22c55e' }}>{site.violations}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Certification Criteria */}
      <section style={{
        padding: '60px 24px',
        background: 'var(--bg-card)',
      }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>
            Certification Criteria
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 36, fontSize: 15 }}>
            Sites must meet all the following requirements to qualify for GreenSite Certification
          </p>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
          }}>
            {[
              { icon: <TrendingUp size={24} />, title: 'AQI Below 100', desc: 'Monthly average AQI must remain within safe limits' },
              { icon: <Shield size={24} />, title: 'Compliance ≥ 75%', desc: 'Compliance score must be above 75% consistently' },
              { icon: <Star size={24} />, title: 'Max 5 Violations', desc: 'No more than 5 violation days per month' },
              { icon: <Calendar size={24} />, title: 'Regular Inspection', desc: 'Monthly inspections must be completed on time' },
            ].map((item, i) => (
              <div key={i} style={{
                padding: 24, borderRadius: 16,
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 14px',
                }}>
                  {item.icon}
                </div>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{item.title}</h4>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '30px 24px', textAlign: 'center',
        borderTop: '1px solid var(--border-color)',
        fontSize: 13, color: 'var(--text-muted)',
      }}>
        © 2026 GreenSite × HDMC Certification Program. Hubli-Dharwad Municipal Corporation. All rights reserved.
      </footer>
    </div>
  );
}
