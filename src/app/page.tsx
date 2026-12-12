'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { constructionSites, getAQICategory, isSafe } from '@/lib/data';
import { ConstructionSite } from '@/lib/types';
import {
  Leaf, Shield, MapPin, Search, ChevronRight, ArrowRight,
  Wind, Eye, Award, Building2, CheckCircle2, Menu, X, Sun, Moon,
  ArrowDown, Gauge, AlertTriangle, ShieldAlert, Skull, Flame
} from 'lucide-react';
import Link from 'next/link';
import ScrollStorytelling from '@/components/ScrollStorytelling';
import CertificateManager from '@/components/CertificateManager';
import SplitText from '@/components/SplitText';

const AQI_BANDS = [
  { range: '0–50', label: 'Good', color: '#22c55e', textColor: '#15803d', icon: Leaf },
  { range: '51–100', label: 'Moderate', color: '#f59e0b', textColor: '#92400e', icon: Wind },
  { range: '101–150', label: 'Sensitive', color: '#f97316', textColor: '#9a3412', icon: AlertTriangle },
  { range: '151–200', label: 'Unhealthy', color: '#ef4444', textColor: '#b91c1c', icon: ShieldAlert },
  { range: '201–300', label: 'Very Unhealthy', color: '#a855f7', textColor: '#6b21a8', icon: Flame },
  { range: '301+', label: 'Hazardous', color: '#7f1d1d', textColor: '#7f1d1d', icon: Skull },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'safe' | 'unsafe' | 'certified'>('all');
  const [sites, setSites] = useState<ConstructionSite[]>(constructionSites);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const refreshSites = useCallback(async () => {
    try {
      const res = await fetch('/api/sites', { cache: 'no-store' });
      const json = await res.json();
      if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
        setSites(json.data);
      }
    } catch {}
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/sites', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setSites(json.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  const filteredSites = sites.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.contractor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = selectedCity === 'all' || site.city === selectedCity;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'safe' && isSafe(Math.round(site.currentAQI))) ||
      (statusFilter === 'unsafe' && !isSafe(Math.round(site.currentAQI))) ||
      (statusFilter === 'certified' && site.isCertified);
    return matchesSearch && matchesCity && matchesStatus;
  });

  const safeSites = sites.filter((s) => isSafe(Math.round(s.currentAQI))).length;
  const avgAQI = sites.length
    ? Math.round(sites.reduce((a, b) => a + b.currentAQI, 0) / sites.length)
    : 0;
  const certifiedCount = sites.filter((s) => s.isCertified).length;
  const cities = [...new Set(sites.map((s) => s.city))];

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
      {/* Top Scroll Reading Progress */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-400 origin-left z-[120]"
      />

      {/* Full-Screen Hero + Navbar with Wind-Turbine Landscape Background */}
      <div className="relative min-h-screen flex flex-col overflow-hidden bg-slate-950">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-wind-bg.jpg"
            alt=""
            className="w-full h-full object-cover object-center scale-[1.02]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(110deg, rgba(4, 24, 17, 0.86) 0%, rgba(7, 34, 25, 0.72) 52%, rgba(9, 28, 38, 0.50) 100%)',
            }}
          />
        </div>

        {/* Navbar */}
        <nav className="sticky top-0 z-[100] bg-slate-950/65 backdrop-blur-md border-b border-white/15 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 no-underline shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-md shadow-emerald-700/30">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white block leading-none">
                GreenSite
              </span>
              <span className="text-[11px] font-semibold tracking-wider text-emerald-200 uppercase whitespace-nowrap">
                PUC for Construction
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200">
            <a href="#story" className="hover:text-emerald-300 transition-colors whitespace-nowrap">
              The Story
            </a>
            <a href="#sites" className="hover:text-emerald-300 transition-colors whitespace-nowrap">
              Live Sites
            </a>
            <a href="#certificates" className="hover:text-emerald-300 transition-colors whitespace-nowrap">
              Certificates
            </a>
            <Link href="/dashboard" className="hover:text-emerald-300 transition-colors whitespace-nowrap">
              Contractor Portal
            </Link>
            <Link href="/admin" className="hover:text-emerald-300 transition-colors whitespace-nowrap">
              HDMC Admin
            </Link>
            <Link href="/certification" className="hover:text-emerald-300 transition-colors whitespace-nowrap">
              Certification
            </Link>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              aria-label="Toggle theme"
              className="w-10 h-10 rounded-xl border border-white/20 bg-white/10 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link href="/login" className="btn-primary !py-2.5 !px-4 text-xs sm:text-sm whitespace-nowrap">
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden w-10 h-10 rounded-xl border border-white/20 bg-white/10 flex items-center justify-center text-white"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/15 bg-slate-950/95 px-6 py-4 flex flex-col gap-3 text-sm font-medium text-white">
            <a href="#story" onClick={() => setMobileMenuOpen(false)}>
              The Story
            </a>
            <a href="#sites" onClick={() => setMobileMenuOpen(false)}>
              Live Sites
            </a>
            <a href="#certificates" onClick={() => setMobileMenuOpen(false)}>
              Certificates
            </a>
            <Link href="/dashboard">Contractor Portal</Link>
            <Link href="/admin">HDMC Admin</Link>
            <Link href="/certification">Certification</Link>
          </div>
        )}
      </nav>

      {/* Full-Screen Atmospheric Hero */}
      <section className="relative z-10 flex-1 flex items-center py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <SplitText
              tag="h1"
              text="Every Construction Site Shapes the Air a Neighborhood Breathes."
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-white"
              effect="rise"
              splitType="words, chars"
              delay={8}
              duration={0.45}
              staggerFrom="start"
              trigger="load"
              hoverEffect="lift"
              accentColor="#4ade80"
              textAlign="left"
            />

            <p className="text-base sm:text-lg text-emerald-50/95 max-w-xl leading-relaxed">
              GreenSite is Hubli–Dharwad&apos;s digital Pollution Under Control (PUC) standard
              for active construction zones—monitoring PM2.5 and PM10 in real time, guiding
              dust mitigation, and certifying clean builders.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href="#story" className="btn-primary">
                Explore the Story
                <ArrowDown className="w-4 h-4" />
              </a>
              <a
                href="#sites"
                className="px-6 py-3 rounded-xl font-semibold text-sm text-white border border-white/30 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Eye className="w-4 h-4" />
                Inspect {sites.length} Live Sites
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-emerald-300 hover:text-emerald-200 whitespace-nowrap"
              >
                <Shield className="w-4 h-4" />
                Portal Access
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Live Telemetry Summary Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-white/20 bg-slate-950/75 backdrop-blur-md text-white p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Regional Air Snapshot
                  </p>
                  <p className="text-base font-bold mt-0.5 text-white">Hubli–Dharwad Active Zones</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Live DB
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    icon: Building2,
                    value: sites.length,
                    label: 'Sites Monitored',
                    color: '#93c5fd',
                  },
                  {
                    icon: Wind,
                    value: avgAQI,
                    label: 'Regional Avg AQI',
                    color: '#fcd34d',
                  },
                  {
                    icon: CheckCircle2,
                    value: safeSites,
                    label: 'Within Safe Limit',
                    color: '#6ee7b7',
                  },
                  {
                    icon: Award,
                    value: certifiedCount,
                    label: 'Green Certified',
                    color: '#fde68a',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="p-4 rounded-xl bg-white/8"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="w-4 h-4 shrink-0" style={{ color: item.color }} />
                        <span className="text-xs font-medium text-slate-200">
                          {item.label}
                        </span>
                      </div>
                      <p className="text-2xl font-extrabold font-mono tabular-nums text-white">{item.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/25 flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-100">
                  Scroll down for interactive mitigation walkthrough
                </span>
                <Gauge className="w-4 h-4 text-emerald-300 shrink-0" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      </div>

      {/* Sticky Scrollable Storytelling Section */}
      <ScrollStorytelling sites={sites} />

      {/* Live Sites Explorer (Holographic Pollution Blocks) */}
      <section className="bg-white/92 dark:bg-slate-950/90 backdrop-blur-md">
      <div id="sites" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">
              Nearby Construction Sites
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Live public accountability telemetry backed by MongoDB Atlas across Hubli and Dharwad
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'safe', 'unsafe', 'certified'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize border cursor-pointer transition-colors ${
                  statusFilter === status
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Search & City Filter */}
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by site name, address, or contractor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field !pl-10"
            />
          </div>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="input-field !w-auto min-w-[160px]"
          >
            <option value="all">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Site Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSites.map((site) => {
            const aqiInfo = getAQICategory(Math.round(site.currentAQI));
            const safe = isSafe(Math.round(site.currentAQI));
            return (
              <div
                key={site.id}
                className="card flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-3 mb-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <span
                          className={`badge ${
                            safe
                              ? 'badge-safe'
                              : site.currentAQI > 150
                              ? 'badge-unsafe'
                              : 'badge-moderate'
                          }`}
                        >
                          {safe ? 'SAFE' : site.currentAQI > 150 ? 'UNSAFE' : 'MODERATE'}
                        </span>
                        {site.isCertified && (
                          <span className="badge badge-certified">
                            <Award className="w-3 h-3" />
                            CERTIFIED
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold leading-snug text-balance">
                        {site.name}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-muted)] flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          {site.address}, {site.city}
                        </span>
                      </p>
                    </div>

                    <div
                      className="w-15 h-15 rounded-full flex flex-col items-center justify-center shrink-0 border-2"
                      style={{
                        borderColor: aqiInfo.color,
                        background: `${aqiInfo.color}14`,
                      }}
                    >
                      <span
                        className="text-lg font-extrabold font-mono leading-none tabular-nums"
                        style={{ color: aqiInfo.textColor }}
                      >
                        {Math.round(site.currentAQI)}
                      </span>
                      <span
                        className="text-[11px] font-bold uppercase leading-tight"
                        style={{ color: aqiInfo.textColor }}
                      >
                        AQI
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-[var(--border-color)] text-center">
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">PM2.5</p>
                      <p className="text-sm font-bold font-mono tabular-nums">
                        {site.pm25.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">PM10</p>
                      <p className="text-sm font-bold font-mono tabular-nums">
                        {site.pm10.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">Compliance</p>
                      <p className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        {site.complianceScore}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)] truncate pr-2">
                    {site.contractor}
                  </span>
                  <Link
                    href={`/dashboard?site=${site.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 shrink-0"
                  >
                    Inspect <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {filteredSites.length === 0 && (
          <div className="text-center py-14 text-[var(--text-muted)]">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">No sites match your search or filter.</p>
          </div>
        )}
      </div>
      </section>

      {/* Certificates CRUD Registry (Add, Update, Delete in MongoDB) */}
      <div className="border-t border-[var(--border-color)] bg-slate-50/92 dark:bg-slate-900/90 backdrop-blur-md">
        <CertificateManager sites={sites} onDataChange={refreshSites} sectionId="certificates" />
      </div>

      {/* Clean AQI Scale Reference (Lucide Icons) */}
      <section className="py-16 border-t border-[var(--border-color)] bg-white/92 dark:bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-center mb-8">
            AQI Compliance Scale
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {AQI_BANDS.map((band) => {
              const Icon = band.icon;
              return (
                <div
                  key={band.range}
                  className="p-4 rounded-xl border text-center"
                  style={{
                    background: `${band.color}10`,
                    borderColor: `${band.color}35`,
                  }}
                >
                  <Icon
                    className="w-5 h-5 mx-auto mb-2"
                    style={{ color: band.color }}
                  />
                  <div
                    className="text-base font-extrabold font-mono tabular-nums"
                    style={{ color: band.textColor }}
                  >
                    {band.range}
                  </div>
                  <div
                    className="text-xs font-semibold mt-0.5"
                    style={{ color: band.textColor }}
                  >
                    {band.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-[var(--border-color)] bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm text-emerald-800 dark:text-emerald-400">GreenSite × HDMC</span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Making Hubli–Dharwad construction cleaner, measurable, and certified.
          </p>
          <div className="flex items-center gap-5 text-xs font-medium text-[var(--text-secondary)]">
            <Link href="/login">Sign In</Link>
            <Link href="/dashboard">Contractor Portal</Link>
            <Link href="/admin">HDMC Admin</Link>
            <Link href="/certification">Certification</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
