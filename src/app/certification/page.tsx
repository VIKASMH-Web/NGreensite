'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { constructionSites, certificates } from '@/lib/data';
import { ConstructionSite, Certificate } from '@/lib/types';
import {
  Award, Shield,
  Star, ArrowLeft, TrendingUp,
  Calendar
} from 'lucide-react';
import Link from 'next/link';
import CertificateManager from '@/components/CertificateManager';

export default function CertificationPage() {
  const [allSites, setAllSites] = useState<ConstructionSite[]>(constructionSites);
  const [certsList, setCertsList] = useState<Certificate[]>(certificates);

  const refreshData = useCallback(async () => {
    try {
      const [sitesRes, certsRes] = await Promise.all([
        fetch('/api/sites', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/certificates', { cache: 'no-store' }).then((r) => r.json()),
      ]);
      if (sitesRes?.success && Array.isArray(sitesRes.data) && sitesRes.data.length > 0) {
        setAllSites(sitesRes.data);
      }
      if (certsRes?.success && Array.isArray(certsRes.data)) {
        setCertsList(certsRes.data);
      }
    } catch {}
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/sites', { cache: 'no-store' }).then((r) => r.json()),
      fetch('/api/certificates', { cache: 'no-store' }).then((r) => r.json()),
    ])
      .then(([sitesRes, certsRes]) => {
        if (cancelled) return;
        if (sitesRes?.success && Array.isArray(sitesRes.data) && sitesRes.data.length > 0) {
          setAllSites(sitesRes.data);
        }
        if (certsRes?.success && Array.isArray(certsRes.data)) {
          setCertsList(certsRes.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const certifiedSites = allSites.filter(s => s.isCertified);
  const pendingSites = allSites.filter(s => !s.isCertified && s.complianceScore >= 60);
  const failedSites = allSites.filter(s => !s.isCertified && s.complianceScore < 60);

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

      {/* Certificates CRUD Registry */}
      <CertificateManager
        sites={allSites}
        initialCertificates={certsList}
        onDataChange={refreshData}
        sectionId="certificates"
      />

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
