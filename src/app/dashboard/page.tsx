'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  constructionSites, getAQICategory, isSafe, formatDate, getTimeSince,
  alerts as allAlerts, generateAISuggestion, getComplianceColor,
} from '@/lib/data';
import { ConstructionSite, Alert } from '@/lib/types';
import {
  Leaf, MapPin, Bell, LogOut, Home, FileText,
  Award, AlertTriangle, Wind, Droplets,
  CheckCircle2, XCircle,
  Lightbulb, Wrench, TreePine, Droplet, Timer, ShieldAlert, Activity,
  RefreshCw, Calendar, Zap, Menu,
  Sprout, CloudRain, Gauge
} from 'lucide-react';
import Link from 'next/link';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

function DashboardContent() {
  const searchParams = useSearchParams();
  const siteParam = searchParams.get('site');

  const contractorSites = constructionSites.filter(s =>
    ['site-001', 'site-003', 'site-005', 'site-008'].includes(s.id)
  );

  const [selectedSiteId, setSelectedSiteId] = useState(siteParam || contractorSites[0].id);
  const [sites, setSites] = useState<ConstructionSite[]>(constructionSites);
  const [alertsList, setAlertsList] = useState<Alert[]>(allAlerts);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/sites').then(r => r.json()),
      fetch('/api/alerts').then(r => r.json()),
    ])
      .then(([sitesRes, alertsRes]) => {
        if (sitesRes?.success && Array.isArray(sitesRes.data) && sitesRes.data.length > 0) {
          setSites(sitesRes.data);
        }
        if (alertsRes?.success && Array.isArray(alertsRes.data)) {
          setAlertsList(alertsRes.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleSuggestion = async (suggestionId: string, currentStatus: string) => {
    const nextStatus =
      currentStatus === 'pending'
        ? 'in_progress'
        : currentStatus === 'in_progress'
        ? 'completed'
        : 'pending';
    try {
      const res = await fetch(`/api/sites/${site.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suggestionId, suggestionStatus: nextStatus }),
      });
      const json = await res.json();
      if (json?.success && json.data) {
        setSites(prev => prev.map(s => (s.id === site.id ? json.data : s)));
      }
    } catch {}
  };

  const handleMarkAlertRead = async (alertId: string) => {
    try {
      const res = await fetch('/api/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, read: true }),
      });
      const json = await res.json();
      if (json?.success) {
        setAlertsList(prev => prev.map(a => (a.id === alertId ? { ...a, read: true } : a)));
      }
    } catch {}
  };

  const site = sites.find(s => s.id === selectedSiteId) || sites[0];
  const aqiInfo = getAQICategory(Math.round(site.currentAQI));
  const safe = isSafe(Math.round(site.currentAQI));
  const unreadAlerts = alertsList.filter(a => !a.read).length;

  // Real-time simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setSites(prev => prev.map(s => ({
        ...s,
        currentAQI: Math.max(10, Math.min(350, s.currentAQI + (Math.random() - 0.5) * 4)),
        pm25: Math.max(5, s.pm25 + (Math.random() - 0.5) * 2),
        pm10: Math.max(8, s.pm10 + (Math.random() - 0.5) * 3),
      })));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const chartData = site.sensorHistory.map(r => ({
    time: new Date(r.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    AQI: r.aqi,
    PM25: r.pm25,
    PM10: r.pm10,
  }));

  const suggestionIcons: Record<string, React.ReactNode> = {
    water_sprinkling: <Droplet size={18} />,
    cover_materials: <CloudRain size={18} />,
    green_nets: <TreePine size={18} />,
    equipment_maintenance: <Wrench size={18} />,
    scheduling: <Timer size={18} />,
    barrier: <ShieldAlert size={18} />,
  };

  const priorityColors: Record<string, string> = {
    high: '#ef4444', medium: '#f59e0b', low: '#22c55e',
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <Home size={18} /> },
    { id: 'monitoring', label: 'Live Monitoring', icon: <Activity size={18} /> },
    { id: 'suggestions', label: 'Suggestions', icon: <Lightbulb size={18} /> },
    { id: 'reports', label: 'Reports', icon: <FileText size={18} /> },
    { id: 'certification', label: 'Certification', icon: <Award size={18} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 272 : 0,
        minHeight: '100vh',
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border-color)',
        transition: 'width 0.3s ease',
        overflow: 'hidden',
        flexShrink: 0,
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ padding: '20px', minWidth: 272 }}>
          {/* Logo */}
          <Link href="/" style={{
            display: 'flex', alignItems: 'center', gap: 10,
            marginBottom: 28, textDecoration: 'none',
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(135deg, #22c55e, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(34, 197, 94, 0.3)',
            }}>
              <Leaf size={22} color="white" />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)' }}>GreenSite</h2>
              <p style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500, letterSpacing: 0.5 }}>CONTRACTOR PORTAL</p>
            </div>
          </Link>

          {/* Site Selector */}
          <div style={{
            background: 'var(--bg-secondary)', borderRadius: 12,
            padding: 4, marginBottom: 24,
          }}>
            <select
              value={selectedSiteId}
              onChange={e => setSelectedSiteId(e.target.value)}
              style={{
                width: '100%', padding: '10px 12px',
                borderRadius: 10, border: 'none',
                background: 'transparent', color: 'var(--text-primary)',
                fontSize: 13, fontWeight: 600, cursor: 'pointer', outline: 'none',
              }}
            >
              {contractorSites.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Nav */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
                style={{ border: 'none', background: 'none', textAlign: 'left', fontFamily: 'inherit' }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ marginTop: 'auto', padding: 20, minWidth: 272 }}>
          <Link href="/login" className="sidebar-link" style={{ color: '#ef4444' }}>
            <LogOut size={18} />
            Sign Out
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflow: 'auto' }}>
        {/* Top Bar */}
        <header style={{
          padding: '16px 24px',
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 30,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
              width: 36, height: 36, borderRadius: 10,
              border: '1px solid var(--border-color)',
              background: 'var(--bg-secondary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-secondary)',
            }}>
              <Menu size={16} />
            </button>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 700 }}>{site.name}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                <MapPin size={11} /> {site.address}, {site.city}
                <span style={{ margin: '0 4px' }}>•</span>
                <span className={`status-dot ${safe ? 'status-dot-safe' : 'status-dot-unsafe'}`} style={{ width: 6, height: 6 }} />
                <span style={{ fontWeight: 600, color: aqiInfo.color }}>{aqiInfo.label}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 12px', borderRadius: 8,
              background: `${aqiInfo.color}12`,
              fontSize: 12, fontWeight: 600, color: aqiInfo.color,
            }}>
              <Activity size={14} />
              Live
              <span className={`status-dot ${safe ? 'status-dot-safe' : 'status-dot-unsafe'}`} style={{ width: 6, height: 6 }} />
            </div>

            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                style={{
                  width: 40, height: 40, borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--text-secondary)', position: 'relative',
                }}
              >
                <Bell size={16} />
                {unreadAlerts > 0 && (
                  <span style={{
                    position: 'absolute', top: -4, right: -4,
                    width: 18, height: 18, borderRadius: '50%',
                    background: '#ef4444', color: 'white',
                    fontSize: 10, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '2px solid var(--bg-card)',
                  }}>
                    {unreadAlerts}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="animate-slide-down" style={{
                  position: 'absolute', top: 48, right: 0,
                  width: 380, background: 'var(--bg-card)',
                  borderRadius: 16, border: '1px solid var(--border-color)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                  overflow: 'hidden', zIndex: 50,
                }}>
                  <div style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid var(--border-color)',
                    fontWeight: 700, fontSize: 15,
                  }}>
                    Alerts & Notifications
                  </div>
                  {alertsList.slice(0, 5).map(alert => (
                    <div key={alert.id} onClick={() => !alert.read && handleMarkAlertRead(alert.id)} style={{
                      padding: '14px 20px',
                      borderBottom: '1px solid var(--border-color)',
                      cursor: alert.read ? 'default' : 'pointer',
                      background: alert.read ? 'transparent' : 'rgba(34, 197, 94, 0.03)',
                      display: 'flex', gap: 12,
                    }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                        background: alert.severity === 'critical' ? '#fee2e2' : alert.severity === 'warning' ? '#fef3c7' : '#e0f2fe',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: alert.severity === 'critical' ? '#ef4444' : alert.severity === 'warning' ? '#f59e0b' : '#3b82f6',
                      }}>
                        <AlertTriangle size={14} />
                      </div>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{alert.message}</p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {alert.siteName} • {getTimeSince(alert.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'linear-gradient(135deg, #22c55e, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 14,
            }}>
              AC
            </div>
          </div>
        </header>

        <div style={{ padding: 24 }}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              {/* AQI Hero Card */}
              <div className="card" style={{
                background: `linear-gradient(135deg, ${aqiInfo.color}08, ${aqiInfo.color}03)`,
                border: `1px solid ${aqiInfo.color}20`,
                marginBottom: 24, padding: 32,
              }}>
                <div style={{
                  display: 'grid', gridTemplateColumns: 'auto 1fr auto',
                  gap: 32, alignItems: 'center',
                }}>
                  {/* AQI Circle */}
                  <div style={{ position: 'relative' }}>
                    <svg width={140} height={140} viewBox="0 0 140 140">
                      <circle cx={70} cy={70} r={60} fill="none" stroke={`${aqiInfo.color}15`} strokeWidth={8} />
                      <circle
                        cx={70} cy={70} r={60} fill="none"
                        stroke={aqiInfo.color} strokeWidth={8}
                        strokeDasharray={`${Math.min(site.currentAQI / 300, 1) * 377} 377`}
                        strokeLinecap="round"
                        transform="rotate(-90 70 70)"
                        className="gauge-ring"
                      />
                      <text x={70} y={62} textAnchor="middle" style={{
                        fontSize: 36, fontWeight: 900, fill: aqiInfo.color,
                      }}>
                        {Math.round(site.currentAQI)}
                      </text>
                      <text x={70} y={82} textAnchor="middle" style={{
                        fontSize: 12, fontWeight: 600, fill: aqiInfo.color,
                      }}>
                        AQI
                      </text>
                    </svg>
                    {safe && (
                      <div className="animate-pulse-glow" style={{
                        position: 'absolute', bottom: 4, right: 4,
                        width: 28, height: 28, borderRadius: '50%',
                        background: '#22c55e', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                      }}>
                        <CheckCircle2 size={16} color="white" />
                      </div>
                    )}
                  </div>

                  {/* Metrics */}
                  <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 20,
                  }}>
                    {[
                      { label: 'PM2.5', value: site.pm25.toFixed(1), unit: 'µg/m³', icon: <Wind size={16} />, color: '#3b82f6' },
                      { label: 'PM10', value: site.pm10.toFixed(1), unit: 'µg/m³', icon: <Droplets size={16} />, color: '#8b5cf6' },
                      { label: 'Compliance', value: `${site.complianceScore}%`, unit: 'score', icon: <Gauge size={16} />, color: getComplianceColor(site.complianceScore) },
                    ].map((metric, i) => (
                      <div key={i} style={{
                        padding: '16px',
                        borderRadius: 12,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                      }}>
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 6,
                          color: metric.color, fontSize: 12, fontWeight: 600, marginBottom: 8,
                        }}>
                          {metric.icon} {metric.label}
                        </div>
                        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -1 }}>
                          {metric.value}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{metric.unit}</div>
                      </div>
                    ))}
                  </div>

                  {/* Status */}
                  <div style={{ textAlign: 'center' }}>
                    <div className={`badge ${safe ? 'badge-safe' : 'badge-unsafe'}`} style={{
                      fontSize: 14, padding: '10px 20px', marginBottom: 12,
                    }}>
                      {safe ? '✅ SAFE' : '🚨 UNSAFE'}
                    </div>
                    {site.isCertified && (
                      <div className="badge badge-certified" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Award size={12} /> Certified
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                      Last updated: just now
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Suggestion */}
              <div className="card" style={{
                marginBottom: 24,
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05), rgba(34, 197, 94, 0.05))',
                border: '1px solid rgba(139, 92, 246, 0.15)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Zap size={18} color="white" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 14, fontWeight: 700 }}>AI Analysis</h3>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Powered by GreenSite Intelligence</p>
                  </div>
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                  {generateAISuggestion(Math.round(site.currentAQI), site.pm25, site.pm10)}
                </p>
              </div>

              {/* 24h Trend Chart */}
              <div className="card" style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>24-Hour AQI Trend</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                    <RefreshCw size={12} />
                    Auto-refreshing
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={aqiInfo.color} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={aqiInfo.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                    <YAxis tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                        borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
                      }}
                    />
                    <Area type="monotone" dataKey="AQI" stroke={aqiInfo.color} fill="url(#aqiGradient)" strokeWidth={2} />
                    {/* Safe threshold line */}
                    <Line type="monotone" dataKey={() => 100} stroke="#22c55e" strokeDasharray="5 5" strokeWidth={1} dot={false} name="Safe Limit" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Quick Stats Grid */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 16,
              }}>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <AlertTriangle size={16} color="#f59e0b" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Violations</span>
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 800 }}>{site.violations}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>This month</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Calendar size={16} color="#3b82f6" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Last Inspection</span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{formatDate(site.lastInspection)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{getTimeSince(site.lastInspection)}</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Sprout size={16} color="#22c55e" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Site Type</span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, textTransform: 'capitalize' }}>{site.type}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Since {formatDate(site.startDate)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Live Monitoring Tab */}
          {activeTab === 'monitoring' && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Live Monitoring</h2>

              {/* PM2.5 & PM10 Charts */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 24 }}>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>PM2.5 Levels (24h)</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                      <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
                      <YAxis tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
                      <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10 }} />
                      <Line type="monotone" dataKey="PM25" stroke="#3b82f6" strokeWidth={2} dot={false} name="PM2.5" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>PM10 Levels (24h)</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                      <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
                      <YAxis tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
                      <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10 }} />
                      <Line type="monotone" dataKey="PM10" stroke="#8b5cf6" strokeWidth={2} dot={false} name="PM10" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Sensor Data Table */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Recent Sensor Readings</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>AQI</th>
                        <th>PM2.5</th>
                        <th>PM10</th>
                        <th>Temp</th>
                        <th>Humidity</th>
                        <th>Wind</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {site.sensorHistory.slice(-10).reverse().map((reading, i) => {
                        const rAqi = getAQICategory(reading.aqi);
                        return (
                          <tr key={i}>
                            <td>{new Date(reading.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td>
                            <td style={{ fontWeight: 700, color: rAqi.color }}>{reading.aqi}</td>
                            <td>{reading.pm25.toFixed(1)}</td>
                            <td>{reading.pm10.toFixed(1)}</td>
                            <td>{reading.temperature.toFixed(1)}°C</td>
                            <td>{reading.humidity.toFixed(0)}%</td>
                            <td>{reading.windSpeed.toFixed(1)} km/h</td>
                            <td>
                              <span className={`badge ${reading.aqi <= 100 ? 'badge-safe' : reading.aqi <= 150 ? 'badge-moderate' : 'badge-unsafe'}`}>
                                {reading.aqi <= 100 ? 'Safe' : reading.aqi <= 150 ? 'Moderate' : 'Unsafe'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Suggestions Tab */}
          {activeTab === 'suggestions' && (
            <div className="animate-fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800 }}>Actionable Suggestions</h2>
                <div className={`badge ${safe ? 'badge-safe' : 'badge-unsafe'}`}>
                  Current AQI: {Math.round(site.currentAQI)}
                </div>
              </div>

              {/* AI Box */}
              <div className="card" style={{
                marginBottom: 24,
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.06), rgba(34, 197, 94, 0.06))',
                border: '1px solid rgba(139, 92, 246, 0.15)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Zap size={18} color="#8b5cf6" />
                  <span style={{ fontWeight: 700, fontSize: 14 }}>AI Recommendation</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {generateAISuggestion(Math.round(site.currentAQI), site.pm25, site.pm10)}
                </p>
              </div>

              {/* Suggestion Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {site.suggestions.map((suggestion, i) => (
                  <div key={suggestion.id} className="card animate-fade-in" style={{
                    animationDelay: `${i * 0.08}s`, opacity: 0,
                    display: 'flex', gap: 16, alignItems: 'flex-start',
                    padding: 20,
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                      background: `${priorityColors[suggestion.priority]}12`,
                      color: priorityColors[suggestion.priority],
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {suggestionIcons[suggestion.type]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <h4 style={{ fontSize: 15, fontWeight: 700 }}>{suggestion.title}</h4>
                        <span className={`badge badge-${suggestion.priority === 'high' ? 'unsafe' : suggestion.priority === 'medium' ? 'moderate' : 'safe'}`} style={{ fontSize: 9 }}>
                          {suggestion.priority}
                        </span>
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
                        {suggestion.description}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12 }}>
                        <span style={{ color: '#22c55e', fontWeight: 600 }}>
                          Est. AQI Reduction: ~{suggestion.estimatedReduction}%
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleSuggestion(suggestion.id, suggestion.status)}
                          className={`badge ${suggestion.status === 'completed' ? 'badge-safe' : suggestion.status === 'in_progress' ? 'badge-moderate' : 'badge-unsafe'}`}
                          style={{ fontSize: 10, border: 'none', cursor: 'pointer' }}
                          title="Click to update status in MongoDB"
                        >
                          {suggestion.status.replace('_', ' ')}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Monthly Reports</h2>

              {/* Monthly Trend */}
              <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>AQI Trend (6 Months)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={site.monthlyReports}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                    <YAxis tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10 }} />
                    <Legend />
                    <Bar dataKey="avgAQI" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Avg AQI" />
                    <Bar dataKey="maxAQI" fill="#ef444440" radius={[6, 6, 0, 0]} name="Max AQI" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Compliance Rate */}
              <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Compliance Rate Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={site.monthlyReports}>
                    <defs>
                      <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="var(--text-muted)" />
                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10 }} />
                    <Area type="monotone" dataKey="complianceRate" stroke="#22c55e" fill="url(#compGrad)" strokeWidth={2} name="Compliance %" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Reports Table */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Detailed Reports</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Avg AQI</th>
                        <th>Max AQI</th>
                        <th>Violations</th>
                        <th>Compliance</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {site.monthlyReports.map((report, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{report.month} {report.year}</td>
                          <td style={{ fontWeight: 700, color: getAQICategory(report.avgAQI).color }}>{report.avgAQI}</td>
                          <td style={{ color: getAQICategory(report.maxAQI).color }}>{report.maxAQI}</td>
                          <td>
                            <span style={{ color: report.violationDays > 5 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
                              {report.violationDays} days
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="progress-bar" style={{ width: 80 }}>
                                <div className="progress-bar-fill" style={{
                                  width: `${report.complianceRate}%`,
                                  background: getComplianceColor(report.complianceRate),
                                }} />
                              </div>
                              <span style={{ fontWeight: 600, fontSize: 13 }}>{report.complianceRate}%</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${report.complianceRate >= 80 ? 'badge-safe' : report.complianceRate >= 50 ? 'badge-moderate' : 'badge-unsafe'}`}>
                              {report.complianceRate >= 80 ? 'Compliant' : report.complianceRate >= 50 ? 'Partial' : 'Non-Compliant'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Certification Tab */}
          {activeTab === 'certification' && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>GreenSite Certification</h2>

              {site.isCertified ? (
                <div className="certificate" style={{ marginBottom: 24, textAlign: 'center', position: 'relative', zIndex: 1 }}>
                  <div className="certificate-seal" style={{ margin: '0 auto 20px' }}>
                    <Award size={40} />
                  </div>
                  <h3 style={{ fontSize: 28, fontWeight: 900, color: '#15803d', marginBottom: 8 }}>
                    GreenSite Certified ✓
                  </h3>
                  <p style={{ fontSize: 16, color: '#166534', fontWeight: 600, marginBottom: 20 }}>
                    {site.name}
                  </p>
                  <div style={{
                    display: 'inline-grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 28,
                    padding: '20px 40px', borderRadius: 12,
                    background: 'rgba(255,255,255,0.7)',
                  }}>
                    <div>
                      <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Compliance Score</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: '#15803d' }}>{site.complianceScore}%</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Rating</div>
                      <div style={{ fontSize: 28, fontWeight: 800 }} className="gradient-text-gold">
                        {site.complianceScore >= 90 ? 'A+' : site.complianceScore >= 80 ? 'A' : 'B+'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Certified Since</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#15803d' }}>
                        {formatDate(site.certificationDate || '')}
                      </div>
                    </div>
                  </div>
                  <p style={{ marginTop: 20, fontSize: 13, color: '#64748b' }}>
                    Certificate ID: GS-{site.id.split('-')[1]}-2026
                  </p>
                </div>
              ) : (
                <div className="card" style={{
                  textAlign: 'center', padding: 48, marginBottom: 24,
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(245, 158, 11, 0.05))',
                  border: '1px solid rgba(239, 68, 68, 0.15)',
                }}>
                  <XCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
                  <h3 style={{ fontSize: 22, fontWeight: 800, color: '#ef4444', marginBottom: 8 }}>
                    Not Yet Certified
                  </h3>
                  <p style={{ fontSize: 15, color: 'var(--text-secondary)', marginBottom: 20, maxWidth: 500, margin: '0 auto 20px' }}>
                    This site does not currently meet GreenSite certification requirements.
                    Compliance score must be above 75% to qualify.
                  </p>
                  <div style={{
                    display: 'inline-flex', gap: 20, padding: '16px 28px',
                    borderRadius: 12, background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                  }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Current Score</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: '#ef4444' }}>{site.complianceScore}%</div>
                    </div>
                    <div style={{ width: 1, background: 'var(--border-color)' }} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Required</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: '#22c55e' }}>75%</div>
                    </div>
                  </div>
                </div>
              )}
              {/* Compliance progress */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Certification Criteria</h3>
                {[
                  { label: 'Average AQI below 100', met: site.currentAQI <= 100 },
                  { label: 'Less than 5 violations per month', met: site.violations < 5 },
                  { label: 'Compliance score above 75%', met: site.complianceScore >= 75 },
                  { label: 'All high-priority suggestions addressed', met: site.suggestions.filter(s => s.priority === 'high' && s.status === 'completed').length > 0 },
                  { label: 'Regular inspection completed', met: true },
                ].map((criteria, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 0', borderBottom: i < 4 ? '1px solid var(--border-color)' : 'none',
                  }}>
                    {criteria.met ? (
                      <CheckCircle2 size={18} color="#22c55e" />
                    ) : (
                      <XCircle size={18} color="#ef4444" />
                    )}
                    <span style={{
                      fontSize: 14, fontWeight: 500,
                      color: criteria.met ? 'var(--text-primary)' : 'var(--text-muted)',
                      textDecoration: criteria.met ? 'none' : 'none',
                    }}>
                      {criteria.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-secondary)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <Leaf size={40} className="animate-spin-slow" style={{ color: '#22c55e', marginBottom: 16 }} />
          <p style={{ color: 'var(--text-muted)' }}>Loading Dashboard...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
