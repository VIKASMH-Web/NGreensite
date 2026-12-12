'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Award,
  CheckCircle2,
  Database,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
  Save,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { Certificate, ConstructionSite } from '@/lib/types';
import { formatDate, getAQICategory } from '@/lib/data';

interface CertificateManagerProps {
  sites?: ConstructionSite[];
  initialCertificates?: Certificate[];
  onDataChange?: () => void;
  sectionId?: string;
}

const RATINGS: Certificate['rating'][] = ['A+', 'A', 'B+', 'B', 'C'];
const STATUSES: Certificate['status'][] = ['active', 'expired', 'revoked'];

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusSixMonthsISO(fromISO?: string): string {
  const base = fromISO ? new Date(fromISO).getTime() : Date.now();
  return new Date(base + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function defaultRatingForScore(score: number): Certificate['rating'] {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 75) return 'B+';
  if (score >= 60) return 'B';
  return 'C';
}

export default function CertificateManager({
  sites: propSites,
  initialCertificates,
  onDataChange,
  sectionId = 'certificates',
}: CertificateManagerProps) {
  const [certs, setCerts] = useState<Certificate[]>(initialCertificates || []);
  const [sites, setSites] = useState<ConstructionSite[]>(propSites || []);
  const [loading, setLoading] = useState(!initialCertificates);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Certificate['status']>('all');

  // Feedback state
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [addMode, setAddMode] = useState<'existing' | 'custom'>('existing');
  const [newSiteId, setNewSiteId] = useState('');
  const [newSiteName, setNewSiteName] = useState('');
  const [newScore, setNewScore] = useState(88);
  const [newRating, setNewRating] = useState<Certificate['rating']>('A');
  const [newStatus, setNewStatus] = useState<Certificate['status']>('active');
  const [newIssuedDate, setNewIssuedDate] = useState(todayISO());
  const [newExpiryDate, setNewExpiryDate] = useState(plusSixMonthsISO());
  const [submittingAdd, setSubmittingAdd] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSiteName, setEditSiteName] = useState('');
  const [editScore, setEditScore] = useState(85);
  const [editRating, setEditRating] = useState<Certificate['rating']>('A');
  const [editStatus, setEditStatus] = useState<Certificate['status']>('active');
  const [editIssuedDate, setEditIssuedDate] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation & Preview state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewCertId, setPreviewCertId] = useState<string | null>(null);

  const loadFromMongo = useCallback(async () => {
    try {
      const [certsRes, sitesRes] = await Promise.all([
        fetch('/api/certificates', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/sites', { cache: 'no-store' }).then((r) => r.json()),
      ]);
      if (certsRes?.success && Array.isArray(certsRes.data)) {
        setCerts(certsRes.data);
      }
      if (sitesRes?.success && Array.isArray(sitesRes.data)) {
        setSites(sitesRes.data);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load certificates from MongoDB.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromMongo();
  }, [loadFromMongo]);

  useEffect(() => {
    if (propSites && propSites.length > 0) {
      setSites(propSites);
    }
  }, [propSites]);

  useEffect(() => {
    if (sites.length > 0 && !newSiteId) {
      const candidate = sites.find((s) => !s.isCertified) || sites[0];
      setNewSiteId(candidate.id);
      setNewScore(candidate.complianceScore);
      setNewRating(defaultRatingForScore(candidate.complianceScore));
    }
  }, [sites, newSiteId]);

  const handleSelectExistingSite = (siteId: string) => {
    setNewSiteId(siteId);
    const found = sites.find((s) => s.id === siteId);
    if (found) {
      setNewScore(found.complianceScore);
      setNewRating(defaultRatingForScore(found.complianceScore));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingAdd(true);
    setFeedback(null);

    try {
      const payload =
        addMode === 'existing'
          ? {
              siteId: newSiteId,
              complianceScore: Number(newScore),
              rating: newRating,
              status: newStatus,
              issuedDate: newIssuedDate,
              expiryDate: newExpiryDate,
            }
          : {
              siteName: newSiteName.trim(),
              complianceScore: Number(newScore),
              rating: newRating,
              status: newStatus,
              issuedDate: newIssuedDate,
              expiryDate: newExpiryDate,
            };

      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', text: json.message || 'Could not add certificate.' });
        return;
      }

      setFeedback({
        type: 'success',
        text: `Added ${json.data.id.toUpperCase()} (${json.data.siteName}) to MongoDB.`,
      });
      setShowAddForm(false);
      setNewSiteName('');
      await loadFromMongo();
      onDataChange?.();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving certificate to MongoDB.' });
    } finally {
      setSubmittingAdd(false);
    }
  };

  const startEdit = (cert: Certificate) => {
    setConfirmDeleteId(null);
    setPreviewCertId(null);
    setEditingId(cert.id);
    setEditSiteName(cert.siteName);
    setEditScore(cert.complianceScore);
    setEditRating(cert.rating);
    setEditStatus(cert.status);
    setEditIssuedDate(cert.issuedDate);
    setEditExpiryDate(cert.expiryDate);
    setFeedback(null);
  };

  const handleSaveEdit = async (certId: string) => {
    setSavingEdit(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/certificates/${encodeURIComponent(certId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: editSiteName.trim(),
          complianceScore: Number(editScore),
          rating: editRating,
          status: editStatus,
          issuedDate: editIssuedDate,
          expiryDate: editExpiryDate,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', text: json.message || 'Failed to update certificate.' });
        return;
      }

      setEditingId(null);
      setFeedback({
        type: 'success',
        text: `Updated ${certId.toUpperCase()} in MongoDB.`,
      });
      await loadFromMongo();
      onDataChange?.();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating certificate in MongoDB.' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (certId: string) => {
    setDeletingId(certId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/certificates/${encodeURIComponent(certId)}`, {
        method: 'DELETE',
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', text: json.message || 'Failed to delete certificate.' });
        return;
      }

      setConfirmDeleteId(null);
      if (previewCertId === certId) setPreviewCertId(null);
      setFeedback({
        type: 'success',
        text: `Deleted ${certId.toUpperCase()} from MongoDB.`,
      });
      await loadFromMongo();
      onDataChange?.();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting certificate from MongoDB.' });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredCerts = certs.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q || c.siteName.toLowerCase().includes(q) || c.id.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusBadgeClass = (status: Certificate['status']) => {
    if (status === 'active') return 'badge-safe';
    if (status === 'expired') return 'badge-moderate';
    return 'badge-unsafe';
  };

  return (
    <section id={sectionId} className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header + Primary Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-balance">
            GreenSite Certificates Registry
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] flex flex-wrap items-center gap-2">
            <span>Issue, update, or revoke construction PUC certificates directly in MongoDB Atlas.</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <Database className="w-3.5 h-3.5" />
              {certs.length} stored
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((v) => !v);
            setFeedback(null);
          }}
          className="btn-primary self-start md:self-auto"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'Close Form' : 'Add Certificate'}
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`mb-6 px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-200'
              : 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-950/50 dark:border-rose-700 dark:text-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Add Certificate Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-2xl border border-emerald-700/30 bg-[var(--bg-card)] p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
            <div>
              <h3 className="text-lg font-bold">Issue New GreenSite Certificate</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Creates a new certificate document in MongoDB and updates site certification status.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAddMode('existing')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  addMode === 'existing'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)]'
                }`}
              >
                Registered Site
              </button>
              <button
                type="button"
                onClick={() => setAddMode('custom')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  addMode === 'custom'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)]'
                }`}
              >
                Custom Site Name
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {addMode === 'existing' ? (
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Construction Site
                </label>
                <select
                  value={newSiteId}
                  onChange={(e) => handleSelectExistingSite(e.target.value)}
                  className="input-field"
                  required
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Site Name
                </label>
                <input
                  type="text"
                  value={newSiteName}
                  onChange={(e) => setNewSiteName(e.target.value)}
                  placeholder="e.g. Shirur Park Civic Tower"
                  className="input-field"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Compliance Score (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={newScore}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(100, Number(e.target.value)));
                  setNewScore(val);
                  setNewRating(defaultRatingForScore(val));
                }}
                className="input-field font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Rating
              </label>
              <select
                value={newRating}
                onChange={(e) => setNewRating(e.target.value as Certificate['rating'])}
                className="input-field"
              >
                {RATINGS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as Certificate['status'])}
                className="input-field capitalize"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Issued Date
              </label>
              <input
                type="date"
                value={newIssuedDate}
                onChange={(e) => setNewIssuedDate(e.target.value)}
                className="input-field font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Expiry Date
              </label>
              <input
                type="date"
                value={newExpiryDate}
                onChange={(e) => setNewExpiryDate(e.target.value)}
                className="input-field font-mono"
                required
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary !py-2.5 !px-4"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAdd}
              className="btn-primary !py-2.5 !px-5 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {submittingAdd ? 'Saving to MongoDB...' : 'Save Certificate to MongoDB'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search by site name or certificate ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field !pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'active', 'expired', 'revoked'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize border cursor-pointer transition-colors ${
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

      {/* Loading / Empty / Grid */}
      {loading ? (
        <div className="py-14 text-center text-sm text-[var(--text-muted)]">
          Loading certificates from MongoDB...
        </div>
      ) : filteredCerts.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-12 text-center">
          <Award className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)]" />
          <p className="text-base font-semibold">No certificates match your filter</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Use &ldquo;Add Certificate&rdquo; above to issue one directly into MongoDB.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCerts.map((cert) => {
            const site = sites.find((s) => s.id === cert.siteId);
            const isEditing = editingId === cert.id;
            const isDeletingConfirm = confirmDeleteId === cert.id;
            const isPreviewOpen = previewCertId === cert.id;
            const aqiInfo = site ? getAQICategory(Math.round(site.currentAQI)) : null;

            return (
              <div key={cert.id} className="card flex flex-col justify-between gap-4">
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[var(--border-color)]">
                      <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        Editing {cert.id.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel edit"
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Site Name
                      </label>
                      <input
                        type="text"
                        value={editSiteName}
                        onChange={(e) => setEditSiteName(e.target.value)}
                        className="input-field !py-2 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                          Score
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={editScore}
                          onChange={(e) => setEditScore(Number(e.target.value))}
                          className="input-field !py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                          Rating
                        </label>
                        <select
                          value={editRating}
                          onChange={(e) => setEditRating(e.target.value as Certificate['rating'])}
                          className="input-field !py-2 text-sm"
                        >
                          {RATINGS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                          Status
                        </label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as Certificate['status'])}
                          className="input-field !py-2 text-sm capitalize"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                          Issued
                        </label>
                        <input
                          type="date"
                          value={editIssuedDate}
                          onChange={(e) => setEditIssuedDate(e.target.value)}
                          className="input-field !py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                          Expires
                        </label>
                        <input
                          type="date"
                          value={editExpiryDate}
                          onChange={(e) => setEditExpiryDate(e.target.value)}
                          className="input-field !py-2 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="btn-secondary !py-2 !px-3 text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => handleSaveEdit(cert.id)}
                        className="btn-primary !py-2 !px-4 text-xs disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingEdit ? 'Saving...' : 'Update'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-2">
                            <span className={`badge ${statusBadgeClass(cert.status)}`}>
                              {cert.status}
                            </span>
                            <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
                              {cert.id.toUpperCase()}
                            </span>
                          </div>
                          <h3 className="text-base font-bold leading-snug">{cert.siteName}</h3>
                        </div>

                        <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-extrabold text-xl shrink-0">
                          {cert.rating}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 py-3 border-y border-[var(--border-color)] text-center">
                        <div>
                          <p className="text-xs text-[var(--text-muted)]">Compliance Score</p>
                          <p className="text-lg font-extrabold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                            {cert.complianceScore}%
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[var(--text-muted)]">Site Live AQI</p>
                          <p
                            className="text-lg font-extrabold font-mono tabular-nums"
                            style={{ color: aqiInfo ? aqiInfo.textColor : 'var(--text-primary)' }}
                          >
                            {site ? Math.round(site.currentAQI) : '—'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)] font-mono">
                        <span>Issued: {formatDate(cert.issuedDate)}</span>
                        <span>Exp: {formatDate(cert.expiryDate)}</span>
                      </div>
                    </div>

                    {/* Seal Preview */}
                    {isPreviewOpen && (
                      <div className="certificate !p-5 text-center">
                        <div className="certificate-seal mx-auto mb-2 !w-12 !h-12">
                          <Award className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-extrabold text-emerald-900">
                          GreenSite PUC Verified
                        </p>
                        <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                          {cert.siteName}
                        </p>
                        <p className="text-xs font-mono text-slate-600 mt-1">
                          {cert.id.toUpperCase()} • Rating {cert.rating}
                        </p>
                      </div>
                    )}

                    {/* Action Row */}
                    {isDeletingConfirm ? (
                      <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                          Delete from MongoDB?
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-secondary)] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === cert.id}
                            onClick={() => handleDelete(cert.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-700 text-white hover:bg-rose-800 cursor-pointer disabled:opacity-60"
                          >
                            {deletingId === cert.id ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewCertId(isPreviewOpen ? null : cert.id)
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {isPreviewOpen ? 'Hide Seal' : 'Preview Seal'}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(cert)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setConfirmDeleteId(cert.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
