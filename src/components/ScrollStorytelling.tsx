'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Award,
  CheckCircle2,
  CloudRain,
  Droplets,
  Gauge,
  ShieldCheck,
  TreePine,
  Wind,
  AlertTriangle,
} from 'lucide-react';
import { ConstructionSite } from '@/lib/types';
import { getAQICategory } from '@/lib/data';

interface StoryChapter {
  id: number;
  stage: string;
  title: string;
  body: string;
  metricLabel: string;
  metricValue: string;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: 0,
    stage: 'Urban Dust Footprint',
    title: 'Uncovered excavation spikes neighborhood particulate matter within minutes.',
    body: 'Construction earthwork, dry concrete mixing, and open gravel stockpiles release fine PM2.5 and coarse PM10 dust across surrounding homes and schools. Without continuous site-level tracking, municipal teams only hear about violations days later.',
    metricLabel: 'Peak Unmitigated Site AQI',
    metricValue: '215 AQI',
  },
  {
    id: 1,
    stage: 'Continuous Telemetry',
    title: 'IoT sensors stream live PM2.5, PM10, and wind-dispersion readings.',
    body: 'Every registered Hubli-Dharwad construction zone reports particulate concentration, humidity, and wind speed directly to GreenSite—persisted in MongoDB for trend auditing and instant HDMC threshold alerts.',
    metricLabel: 'Municipal Safe Threshold',
    metricValue: '≤ 100 AQI',
  },
  {
    id: 2,
    stage: 'Field Mitigation',
    title: 'Targeted dust controls drop hazardous AQI back into the safe zone.',
    body: 'Instead of blind penalties, contractors receive prioritized interventions—water sprinkling schedules, 35 GSM green perimeter nets, and tarpaulin stockpile covers—with estimated AQI reduction impacts.',
    metricLabel: 'Combined Mitigation Potential',
    metricValue: 'Up to -75%',
  },
  {
    id: 3,
    stage: 'Verified Certification',
    title: 'Compliant builders earn an auditable GreenSite PUC Seal.',
    body: 'Sites maintaining AQI below 100, fewer than 5 monthly violation days, and a compliance score of 75% or higher qualify for a public HDMC-verified GreenSite Certificate.',
    metricLabel: 'Certification Eligibility',
    metricValue: '≥ 75% Score',
  },
];

const SIMULATOR_CONTROLS = [
  {
    id: 'sprinkling',
    label: '2-Hour Water Sprinkling',
    reduction: 25,
    icon: CloudRain,
    detail: 'Suppresses dry soil & haul-road dust',
  },
  {
    id: 'nets',
    label: '35 GSM Green Perimeter Nets',
    reduction: 30,
    icon: TreePine,
    detail: 'Captures airborne concrete & mortar particulates',
  },
  {
    id: 'covers',
    label: 'Tarpaulin Stockpile Covers',
    reduction: 20,
    icon: ShieldCheck,
    detail: 'Prevents wind erosion on sand & aggregate piles',
  },
];

export default function ScrollStorytelling({ sites }: { sites: ConstructionSite[] }) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [enabledControls, setEnabledControls] = useState<string[]>(['sprinkling']);

  const highDustSite =
    sites.find((s) => s.currentAQI > 150) || sites[1] || sites[0];
  const safeSite =
    sites.find((s) => s.isCertified && s.currentAQI <= 70) || sites[0];

  const baseSimAqi = Math.round(highDustSite?.currentAQI || 178);
  const totalReductionPct = enabledControls.reduce((sum, id) => {
    const found = SIMULATOR_CONTROLS.find((c) => c.id === id);
    return sum + (found ? found.reduction : 0);
  }, 0);
  const simulatedAqi = Math.max(
    28,
    Math.round(baseSimAqi * (1 - Math.min(75, totalReductionPct) / 100))
  );
  const simCategory = getAQICategory(simulatedAqi);

  const toggleControl = (id: string) => {
    setEnabledControls((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="story"
      className="relative border-y border-[var(--border-color)] bg-slate-50/92 dark:bg-slate-900/90 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="max-w-2xl mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight text-balance">
            From Dust Plumes to Verified Clean Construction
          </h2>
          <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed">
            Follow the four stages of how GreenSite turns raw construction-zone
            particulate readings into accountable municipal compliance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Narrative Chapters */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-20 lg:py-6">
            {CHAPTERS.map((chapter) => {
              const isActive = activeChapter === chapter.id;
              return (
                <motion.div
                  key={chapter.id}
                  onViewportEnter={() => setActiveChapter(chapter.id)}
                  viewport={{ amount: 0.55 }}
                  onClick={() => setActiveChapter(chapter.id)}
                  className={`cursor-pointer rounded-2xl p-6 border transition-all duration-300 ${
                    isActive
                      ? 'bg-[var(--bg-card)] border-emerald-700/40 dark:border-emerald-400/50 shadow-lg'
                      : 'bg-[var(--bg-card)]/40 border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <span className="text-xs font-bold tracking-wide text-emerald-700 dark:text-emerald-400">
                    {chapter.stage}
                  </span>
                  <h3 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug text-balance">
                    {chapter.title}
                  </h3>
                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {chapter.body}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[var(--border-color)] flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-muted)]">
                      {chapter.metricLabel}
                    </span>
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {chapter.metricValue}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right Sticky Visual Stage */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-xl overflow-hidden">
              {/* Stage Header Bar */}
              <div className="px-6 py-4 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-secondary)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                  <Activity className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>{CHAPTERS[activeChapter]?.stage} — Live Visual</span>
                </div>
                <div className="flex items-center gap-2">
                  {CHAPTERS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChapter(ch.id)}
                      aria-label={`Jump to ${ch.stage}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        activeChapter === ch.id
                          ? 'w-7 bg-emerald-700 dark:bg-emerald-400'
                          : 'w-2.5 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Animated Visual Stage Content */}
              <div className="p-6 sm:p-8 min-h-[420px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {activeChapter === 0 && (
                    <motion.div
                      key="scene-0"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                            Uncontrolled Site Alert
                          </span>
                          <h4 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                            {highDustSite?.name || 'High-Dust Construction Zone'}
                          </h4>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            {highDustSite?.address}, {highDustSite?.city}
                          </p>
                        </div>
                        <div className="px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5 shrink-0 font-mono">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {Math.round(highDustSite?.currentAQI || 215)} AQI
                        </div>
                      </div>

                      <div className="space-y-4 pt-2">
                        {[
                          {
                            label: 'PM2.5 Fine Respirable Dust',
                            val: `${(highDustSite?.pm25 || 88.4).toFixed(1)} µg/m³`,
                            pct: Math.min(100, Math.round(((highDustSite?.pm25 || 88.4) / 100) * 100)),
                            color: 'bg-rose-500',
                          },
                          {
                            label: 'PM10 Coarse Construction Dust',
                            val: `${(highDustSite?.pm10 || 132.1).toFixed(1)} µg/m³`,
                            pct: Math.min(100, Math.round(((highDustSite?.pm10 || 132.1) / 150) * 100)),
                            color: 'bg-amber-500',
                          },
                          {
                            label: 'Safe Compliant Benchmark (Baseline)',
                            val: `${(safeSite?.pm25 || 18.2).toFixed(1)} µg/m³`,
                            pct: 22,
                            color: 'bg-emerald-500',
                          },
                        ].map((bar) => (
                          <div key={bar.label} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="text-[var(--text-secondary)]">{bar.label}</span>
                              <span className="font-bold text-[var(--text-primary)] tabular-nums">
                                {bar.val}
                              </span>
                            </div>
                            <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${bar.pct}%` }}
                                transition={{ duration: 0.7, ease: 'easeOut' }}
                                className={`h-full rounded-full ${bar.color}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-[var(--text-muted)] pt-2">
                        Fine PM2.5 particles penetrate deep into lungs and travel hundreds of
                        meters downwind from unshielded excavation zones.
                      </p>
                    </motion.div>
                  )}

                  {activeChapter === 1 && (
                    <motion.div
                      key="scene-1"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                            24-Hour Sensor Telemetry Stream
                          </span>
                          <h4 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                            Continuous Particulate &amp; Weather Sensing
                          </h4>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          <span className="w-2 h-2 rounded-full bg-emerald-600" />
                          Synced to MongoDB
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                          <div className="flex items-center gap-1.5 text-xs text-blue-700 dark:text-blue-400 font-semibold">
                            <Wind className="w-4 h-4" />
                            PM2.5
                          </div>
                          <p className="mt-2 text-2xl font-extrabold font-mono tabular-nums">
                            {(safeSite?.pm25 || 24.8).toFixed(1)}
                          </p>
                          <p className="text-xs text-[var(--text-muted)]">µg/m³ live</p>
                        </div>
                        <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                          <div className="flex items-center gap-1.5 text-xs text-violet-700 dark:text-violet-400 font-semibold">
                            <Droplets className="w-4 h-4" />
                            PM10
                          </div>
                          <p className="mt-2 text-2xl font-extrabold font-mono tabular-nums">
                            {(safeSite?.pm10 || 38.2).toFixed(1)}
                          </p>
                          <p className="text-xs text-[var(--text-muted)]">µg/m³ live</p>
                        </div>
                        <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                          <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                            <Gauge className="w-4 h-4" />
                            Compliance
                          </div>
                          <p className="mt-2 text-2xl font-extrabold font-mono tabular-nums">
                            {safeSite?.complianceScore || 92}%
                          </p>
                          <p className="text-xs text-[var(--text-muted)]">HDMC index</p>
                        </div>
                      </div>

                      {/* Mini Spark Bars from actual sensorHistory */}
                      <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-3">
                          <span>Hourly AQI Waveform (Safe Site)</span>
                          <span>Safe Limit: 100 AQI</span>
                        </div>
                        <div className="flex items-end gap-1.5 h-24">
                          {(safeSite?.sensorHistory || []).slice(-18).map((pt, idx) => {
                            const h = Math.max(18, Math.min(100, Math.round((pt.aqi / 150) * 100)));
                            return (
                              <motion.div
                                key={idx}
                                initial={{ height: 0 }}
                                animate={{ height: `${h}%` }}
                                transition={{ delay: idx * 0.025, duration: 0.35 }}
                                className={`flex-1 rounded-t ${
                                  pt.aqi <= 100 ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}
                                title={`AQI: ${pt.aqi}`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeChapter === 2 && (
                    <motion.div
                      key="scene-2"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                            Interactive Dust Mitigation Simulator
                          </span>
                          <h4 className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                            Toggle site controls to preview AQI impact
                          </h4>
                        </div>
                        <div
                          className="px-4 py-2 rounded-xl border text-right"
                          style={{
                            borderColor: `${simCategory.color}55`,
                            background: `${simCategory.color}14`,
                          }}
                        >
                          <div
                            className="text-2xl font-black tabular-nums leading-none"
                            style={{ color: simCategory.color }}
                          >
                            {simulatedAqi}
                          </div>
                          <div
                            className="text-[11px] font-bold uppercase mt-1"
                            style={{ color: simCategory.color }}
                          >
                            {simCategory.label}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {SIMULATOR_CONTROLS.map((ctrl) => {
                          const Icon = ctrl.icon;
                          const active = enabledControls.includes(ctrl.id);
                          return (
                            <button
                              key={ctrl.id}
                              type="button"
                              onClick={() => toggleControl(ctrl.id)}
                              className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                                active
                                  ? 'border-emerald-500 bg-emerald-500/10'
                                  : 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-slate-400'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                                    active
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                                    {ctrl.label}
                                  </p>
                                  <p className="text-xs text-[var(--text-muted)]">
                                    {ctrl.detail}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs font-bold text-emerald-600 tabular-nums whitespace-nowrap">
                                -{ctrl.reduction}% AQI
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <p className="text-xs text-[var(--text-muted)]">
                        Baseline unmitigated AQI: <strong>{baseSimAqi}</strong> → Projected with
                        active measures: <strong>{simulatedAqi} AQI</strong> (-
                        {Math.min(75, totalReductionPct)}%).
                      </p>
                    </motion.div>
                  )}

                  {activeChapter === 3 && (
                    <motion.div
                      key="scene-3"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-5"
                    >
                      <div className="certificate p-6 sm:p-8 text-center">
                        <div className="certificate-seal mx-auto mb-4">
                          <Award className="w-9 h-9" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-bold tracking-wider uppercase mb-3">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          HDMC Verified GreenSite PUC
                        </span>
                        <h4 className="text-2xl font-black text-emerald-900">
                          {safeSite?.name || 'Vidyanagar Green Residences'}
                        </h4>
                        <p className="text-xs font-medium text-emerald-800 mt-1">
                          Contractor: {safeSite?.contractor || 'Deshpande Construction Co.'}
                        </p>

                        <div className="mt-6 grid grid-cols-3 gap-3 bg-white/80 rounded-xl p-4">
                          <div>
                            <p className="text-[11px] text-slate-500">Compliance</p>
                            <p className="text-xl font-extrabold text-emerald-700 tabular-nums">
                              {safeSite?.complianceScore || 92}%
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-500">Live AQI</p>
                            <p className="text-xl font-extrabold text-emerald-700 tabular-nums">
                              {Math.round(safeSite?.currentAQI || 62)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-500">Rating</p>
                            <p className="text-xl font-extrabold text-amber-600">A+</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
