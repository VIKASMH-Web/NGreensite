'use client';

import React, { useState, useEffect } from 'react';
import {
  constructionSites, getAQICategory, isSafe, formatDate, getTimeSince,
  alerts as allAlerts, getComplianceColor, certificates,
} from '@/lib/data';
import { ConstructionSite, Alert, Certificate } from '@/lib/types';
import {
  Leaf, BarChart3, MapPin, Bell, LogOut, Home,
  Award, AlertTriangle, Wind, Building2,
  CheckCircle2, XCircle, Menu,
  Search, TriangleAlert
} from 'lucide-react';
import Link from 'next/link';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
  ScatterChart, Scatter, ZAxis
} from 'recharts';

export default function AdminPage() {
  const [sites, setSites] = useState<ConstructionSite[]>(constructionSites);
  const [alertsList, setAlertsList] = useState<Alert[]>(allAlerts);
  const [certsList, setCertsList] = useState<Certificate[]>(certificates);
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [, setSelectedSite] = useState<ConstructionSite | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/sites').then(r => r.json()),
      fetch('/api/alerts').then(r => r.json()),
      fetch('/api/certificates').then(r => r.json()),
    ])
      .then(([sitesRes, alertsRes, certsRes]) => {
        if (sitesRes?.success && Array.isArray(sitesRes.data) && sitesRes.data.length > 0) {
          setSites(sitesRes.data);
        }
        if (alertsRes?.success && Array.isArray(alertsRes.data)) {
          setAlertsList(alertsRes.data);
        }
        if (certsRes?.success && Array.isArray(certsRes.data)) {
          setCertsList(certsRes.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSites(prev => prev.map(s => ({
        ...s,
        currentAQI: Math.max(10, Math.min(350, s.currentAQI + (Math.random() - 0.5) * 5)),
        pm25: Math.max(5, s.pm25 + (Math.random() - 0.5) * 3),
        pm10: Math.max(8, s.pm10 + (Math.random() - 0.5) * 4),
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const safeSites = sites.filter(s => isSafe(Math.round(s.currentAQI)));
  const unsafeSites = sites.filter(s => !isSafe(Math.round(s.currentAQI)));
  const certifiedSites = sites.filter(s => s.isCertified);
  const avgAQI = Math.round(sites.reduce((a, b) => a + b.currentAQI, 0) / sites.length);
  const totalViolations = sites.reduce((a, b) => a + b.violations, 0);
  const avgCompliance = Math.round(sites.reduce((a, b) => a + b.complianceScore, 0) / sites.length);

  const filteredSites = sites.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contractor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' ||
      (filterStatus === 'safe' && isSafe(Math.round(s.currentAQI))) ||
      (filterStatus === 'unsafe' && !isSafe(Math.round(s.currentAQI))) ||
      (filterStatus === 'certified' && s.isCertified);
    return matchesSearch && matchesFilter;
  });

  // Data for charts
  const typeDistribution = [
    { name: 'Residential', value: sites.filter(s => s.type === 'residential').length, color: '#3b82f6' },
    { name: 'Commercial', value: sites.filter(s => s.type === 'commercial').length, color: '#8b5cf6' },
    { name: 'Infrastructure', value: sites.filter(s => s.type === 'infrastructure').length, color: '#f59e0b' },
    { name: 'Industrial', value: sites.filter(s => s.type === 'industrial').length, color: '#ef4444' },
  ];

  const aqiDistribution = [
    { name: 'Good (0-50)', value: sites.filter(s => s.currentAQI <= 50).length, color: '#22c55e' },
    { name: 'Moderate (51-100)', value: sites.filter(s => s.currentAQI > 50 && s.currentAQI <= 100).length, color: '#f59e0b' },
    { name: 'Unhealthy (101-150)', value: sites.filter(s => s.currentAQI > 100 && s.currentAQI <= 150).length, color: '#f97316' },
    { name: 'Dangerous (151+)', value: sites.filter(s => s.currentAQI > 150).length, color: '#ef4444' },
  ];

  const complianceData = sites.map(s => ({
    name: s.name.split(' ').slice(0, 2).join(' '),
    compliance: s.complianceScore,
    aqi: Math.round(s.currentAQI),
    violations: s.violations,
    fill: getComplianceColor(s.complianceScore),
  }));

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <Home size={18} /> },
    { id: 'sites', label: 'All Sites', icon: <Building2 size={18} /> },
    { id: 'violations', label: 'Violations', icon: <TriangleAlert size={18} /> },
    { id: 'certificates', label: 'Certificates', icon: <Award size={18} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 272 : 0,
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        transition: 'width 0.3s ease',
        overflow: 'hidden',
        flexShrink: 0,
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ padding: '20px', minWidth: 272 }}>
          <Link href="/" style={{
            display: 'flex', alignItems: 'center', gap: 10,
            marginBottom: 28, textDecoration: 'none',
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(135deg, #22c55e, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Leaf size={22} color="white" />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: 'white' }}>GreenSite</h2>
              <p style={{ fontSize: 10, color: '#64748b', fontWeight: 500, letterSpacing: 0.5 }}>HDMC ADMIN PORTAL</p>
            </div>
          </Link>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSelectedSite(null); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 16px', borderRadius: 12,
                  border: 'none',
                  background: activeTab === item.id
                    ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(5, 150, 105, 0.1))'
                    : 'transparent',
                  color: activeTab === item.id ? '#4ade80' : '#94a3b8',
                  fontWeight: activeTab === item.id ? 600 : 500,
                  fontSize: 14, cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'left', fontFamily: 'inherit',
                }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ marginTop: 'auto', padding: 20, minWidth: 272 }}>
          <Link href="/login" style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 16px', borderRadius: 12,
            color: '#ef4444', textDecoration: 'none',
            fontSize: 14, fontWeight: 500,
          }}>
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
              border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-secondary)',
            }}>
              <Menu size={16} />
            </button>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 700 }}>HDMC Dashboard</h1>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Hubli-Dharwad Municipal Corporation • Monitoring {sites.length} construction sites • {unsafeSites.length} require attention
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative' }}>
              <button style={{
                width: 40, height: 40, borderRadius: 10,
                border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--text-secondary)', position: 'relative',
              }}>
                <Bell size={16} />
                <span style={{
                  position: 'absolute', top: -4, right: -4,
                  width: 18, height: 18, borderRadius: '50%',
                  background: '#ef4444', color: 'white',
                  fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {alertsList.filter(a => !a.read).length}
                </span>
              </button>
            </div>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 14,
            }}>
              GA
            </div>
          </div>
        </header>

        <div style={{ padding: 24 }}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              {/* Summary Cards */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 16, marginBottom: 24,
              }}>
                {[
                  { label: 'Total Sites', value: sites.length, icon: <Building2 size={20} />, color: '#3b82f6', sub: `${sites.filter(s => s.status === 'active').length} active` },
                  { label: 'Average AQI', value: avgAQI, icon: <Wind size={20} />, color: getAQICategory(avgAQI).color, sub: getAQICategory(avgAQI).label },
                  { label: 'Safe Sites', value: safeSites.length, icon: <CheckCircle2 size={20} />, color: '#22c55e', sub: `${Math.round(safeSites.length / sites.length * 100)}% of total` },
                  { label: 'Unsafe Sites', value: unsafeSites.length, icon: <AlertTriangle size={20} />, color: '#ef4444', sub: 'Require action' },
                  { label: 'Total Violations', value: totalViolations, icon: <TriangleAlert size={20} />, color: '#f59e0b', sub: 'This month' },
                  { label: 'Certified', value: certifiedSites.length, icon: <Award size={20} />, color: '#8b5cf6', sub: `${Math.round(certifiedSites.length / sites.length * 100)}% certified` },
                ].map((stat, i) => (
                  <div key={i} className="card" style={{ padding: 20 }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      marginBottom: 12,
                    }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {stat.label}
                      </span>
                      <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: `${stat.color}12`, color: stat.color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {stat.icon}
                      </div>
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: -1 }}>{stat.value}</div>
                    <div style={{ fontSize: 12, color: stat.color, fontWeight: 500, marginTop: 4 }}>{stat.sub}</div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20, marginBottom: 24 }}>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>AQI Distribution</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={aqiDistribution}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {aqiDistribution.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Site Type Distribution</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={typeDistribution}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {typeDistribution.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Compliance Comparison */}
              <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Compliance Score by Site</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={complianceData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="var(--text-muted)" width={120} />
                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10 }} />
                    <Bar dataKey="compliance" radius={[0, 6, 6, 0]} name="Compliance %">
                      {complianceData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Critical Alerts */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>Recent Alerts</h3>
                  <span className="badge badge-unsafe">{alertsList.filter(a => a.severity === 'critical').length} Critical</span>
                </div>
                {alertsList.map(alert => (
                  <div key={alert.id} style={{
                    display: 'flex', gap: 12, padding: '14px 0',
                    borderBottom: '1px solid var(--border-color)',
                  }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: alert.severity === 'critical' ? '#fee2e2' : alert.severity === 'warning' ? '#fef3c7' : '#e0f2fe',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: alert.severity === 'critical' ? '#ef4444' : alert.severity === 'warning' ? '#f59e0b' : '#3b82f6',
                    }}>
                      <AlertTriangle size={16} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{alert.message}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {alert.siteName} • {getTimeSince(alert.timestamp)}
                      </p>
                    </div>
                    <span className={`badge badge-${alert.severity === 'critical' ? 'unsafe' : alert.severity === 'warning' ? 'moderate' : 'safe'}`} style={{ fontSize: 10, height: 'fit-content' }}>
                      {alert.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Sites Tab */}
          {activeTab === 'sites' && (
            <div className="animate-fade-in">
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: 24, flexWrap: 'wrap', gap: 12,
              }}>
                <h2 style={{ fontSize: 22, fontWeight: 800 }}>All Construction Sites</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['all', 'safe', 'unsafe', 'certified'].map(f => (
                    <button
                      key={f}
                      onClick={() => setFilterStatus(f)}
                      className={filterStatus === f ? 'btn-primary' : 'btn-secondary'}
                      style={{ padding: '8px 16px', fontSize: 12, textTransform: 'capitalize' }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ position: 'relative', marginBottom: 20 }}>
                <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text" placeholder="Search sites..."
                  value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="input-field" style={{ paddingLeft: 40 }}
                />
              </div>

              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Site</th>
                        <th>Contractor</th>
                        <th>City</th>
                        <th>Type</th>
                        <th>AQI</th>
                        <th>PM2.5</th>
                        <th>PM10</th>
                        <th>Compliance</th>
                        <th>Violations</th>
                        <th>Status</th>
                        <th>Certified</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSites.map(site => {
                        const aqiInfo = getAQICategory(Math.round(site.currentAQI));
                        const safe = isSafe(Math.round(site.currentAQI));
                        return (
                          <tr key={site.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedSite(site)}>
                            <td style={{ fontWeight: 600 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span className={`status-dot ${safe ? 'status-dot-safe' : site.currentAQI > 150 ? 'status-dot-unsafe' : 'status-dot-moderate'}`} />
                                {site.name}
                              </div>
                            </td>
                            <td>{site.contractor}</td>
                            <td>{site.city}</td>
                            <td style={{ textTransform: 'capitalize' }}>{site.type}</td>
                            <td style={{ fontWeight: 700, color: aqiInfo.color }}>{Math.round(site.currentAQI)}</td>
                            <td>{site.pm25.toFixed(1)}</td>
                            <td>{site.pm10.toFixed(1)}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <div className="progress-bar" style={{ width: 60 }}>
                                  <div className="progress-bar-fill" style={{
                                    width: `${site.complianceScore}%`,
                                    background: getComplianceColor(site.complianceScore),
                                  }} />
                                </div>
                                <span style={{ fontSize: 12, fontWeight: 600 }}>{site.complianceScore}%</span>
                              </div>
                            </td>
                            <td style={{ color: site.violations > 5 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>{site.violations}</td>
                            <td>
                              <span className={`badge ${safe ? 'badge-safe' : 'badge-unsafe'}`} style={{ fontSize: 10 }}>
                                {safe ? 'Safe' : 'Unsafe'}
                              </span>
                            </td>
                            <td>
                              {site.isCertified ? (
                                <Award size={16} color="#22c55e" />
                              ) : (
                                <XCircle size={16} color="#94a3b8" />
                              )}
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

          {/* Violations Tab */}
          {activeTab === 'violations' && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>High-Pollution Sites & Violations</h2>

              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 16, marginBottom: 24,
              }}>
                {sites
                  .sort((a, b) => b.currentAQI - a.currentAQI)
                  .filter(s => !isSafe(Math.round(s.currentAQI)))
                  .map((site, i) => {
                    const aqiInfo = getAQICategory(Math.round(site.currentAQI));
                    return (
                      <div key={site.id} className="card animate-fade-in" style={{
                        animationDelay: `${i * 0.1}s`, opacity: 0,
                        borderLeft: `4px solid ${aqiInfo.color}`,
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                          <div>
                            <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{site.name}</h4>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              <MapPin size={11} style={{ display: 'inline', verticalAlign: 'middle' }} /> {site.address}
                            </p>
                          </div>
                          <div style={{
                            width: 52, height: 52, borderRadius: '50%',
                            background: `${aqiInfo.color}15`,
                            border: `2px solid ${aqiInfo.color}`,
                            display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center',
                          }}>
                            <span style={{ fontSize: 16, fontWeight: 800, color: aqiInfo.color }}>{Math.round(site.currentAQI)}</span>
                            <span style={{ fontSize: 7, fontWeight: 600, color: aqiInfo.color }}>AQI</span>
                          </div>
                        </div>
                        <div style={{
                          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
                          gap: 8, fontSize: 12,
                        }}>
                          <div style={{ padding: '8px', borderRadius: 8, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>Violations</div>
                            <div style={{ fontWeight: 700, color: '#ef4444' }}>{site.violations}</div>
                          </div>
                          <div style={{ padding: '8px', borderRadius: 8, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>Compliance</div>
                            <div style={{ fontWeight: 700, color: getComplianceColor(site.complianceScore) }}>{site.complianceScore}%</div>
                          </div>
                          <div style={{ padding: '8px', borderRadius: 8, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>Contractor</div>
                            <div style={{ fontWeight: 600, fontSize: 11 }}>{site.contractor.split(' ')[0]}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {unsafeSites.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: 48 }}>
                  <CheckCircle2 size={48} color="#22c55e" style={{ marginBottom: 16 }} />
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: '#22c55e' }}>All Sites Within Safe Limits</h3>
                  <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>No violations requiring immediate attention.</p>
                </div>
              )}
            </div>
          )}

          {/* Certificates Tab */}
          {activeTab === 'certificates' && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>GreenSite Certificates</h2>

              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 16,
              }}>
                {certsList.map((cert, i) => (
                  <div key={cert.id} className="card animate-fade-in" style={{
                    animationDelay: `${i * 0.1}s`, opacity: 0,
                    background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.03), rgba(5, 150, 105, 0.03))',
                    border: '1px solid rgba(34, 197, 94, 0.2)',
                    textAlign: 'center',
                  }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #22c55e, #15803d)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      margin: '0 auto 12px', color: 'white',
                    }}>
                      <Award size={24} />
                    </div>
                    <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{cert.siteName}</h4>
                    <span className="badge badge-certified" style={{ marginBottom: 16 }}>
                      Rating: {cert.rating}
                    </span>
                    <div style={{
                      display: 'grid', gridTemplateColumns: '1fr 1fr',
                      gap: 12, marginTop: 12,
                    }}>
                      <div style={{ padding: '8px', borderRadius: 8, background: 'var(--bg-card)' }}>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Score</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#22c55e' }}>{cert.complianceScore}%</div>
                      </div>
                      <div style={{ padding: '8px', borderRadius: 8, background: 'var(--bg-card)' }}>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Status</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#22c55e', textTransform: 'capitalize' }}>{cert.status}</div>
                      </div>
                    </div>
                    <div style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                      Issued: {formatDate(cert.issuedDate)} • Expires: {formatDate(cert.expiryDate)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Analytics & Reports</h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20, marginBottom: 24 }}>
                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>AQI vs Violations</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                      <XAxis type="number" dataKey="aqi" name="AQI" tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                      <YAxis type="number" dataKey="violations" name="Violations" tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                      <ZAxis type="number" dataKey="compliance" range={[100, 500]} />
                      <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10 }} />
                      <Scatter data={complianceData} fill="#8b5cf6">
                        {complianceData.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Violations by Site</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={sites.sort((a, b) => b.violations - a.violations).map(s => ({
                      name: s.name.split(' ').slice(0, 2).join(' '),
                      violations: s.violations,
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                      <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10 }} />
                      <Bar dataKey="violations" fill="#ef4444" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Regional Summary</h3>
                <div style={{
                  display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 16,
                }}>
                  <div style={{ padding: 20, borderRadius: 12, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Avg Compliance</div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: getComplianceColor(avgCompliance) }}>{avgCompliance}%</div>
                  </div>
                  <div style={{ padding: 20, borderRadius: 12, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Certification Rate</div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: '#22c55e' }}>{Math.round(certifiedSites.length / sites.length * 100)}%</div>
                  </div>
                  <div style={{ padding: 20, borderRadius: 12, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Total Violations</div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: '#ef4444' }}>{totalViolations}</div>
                  </div>
                  <div style={{ padding: 20, borderRadius: 12, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Region AQI</div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: getAQICategory(avgAQI).color }}>{avgAQI}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
