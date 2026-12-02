'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';
import { adminT, AdminLang } from '../../lib/adminI18n';

interface Props {
  apiBaseUrl: string;
  lang?: AdminLang;
}

export function PoojaBookingsManager({ apiBaseUrl, lang = 'en' }: Props) {
  const tr = (k: string) => adminT(lang, k);
  const [subTab, setSubTab] = useState<'categories' | 'templates' | 'services' | 'bookings' | 'flags'>('services');
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [flags, setFlags] = useState<any>({
    pooja_booking_enabled: true,
    pooja_slot_hold_enabled: true,
    pooja_reschedule_enabled: true,
    pooja_paid_booking_enabled: false,
  });
  const [selectedAudit, setSelectedAudit] = useState<any | null>(null);
  const [newCatCode, setNewCatCode] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newTplName, setNewTplName] = useState('');
  const [newTplCategoryId, setNewTplCategoryId] = useState('');
  const [message, setMessage] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, tRes, sRes, bRes, fRes] = await Promise.all([
        adminFetch(`${apiBaseUrl}/admin/pooja-categories`),
        adminFetch(`${apiBaseUrl}/admin/pooja-templates`),
        adminFetch(`${apiBaseUrl}/admin/pooja-services`),
        adminFetch(`${apiBaseUrl}/admin/pooja-bookings`),
        adminFetch(`${apiBaseUrl}/admin/pooja-feature-flags`),
      ]);
      if (cRes.ok) {
        const cData = await cRes.json();
        setCategories(Array.isArray(cData) ? cData : []);
        if (Array.isArray(cData) && cData.length > 0 && !newTplCategoryId) {
          setNewTplCategoryId(String(cData[0].id));
        }
      }
      if (tRes.ok) setTemplates(await tRes.json());
      if (sRes.ok) setServices(await sRes.json());
      if (bRes.ok) setBookings(await bRes.json());
      if (fRes.ok) setFlags(await fRes.json());
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, newTplCategoryId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatCode.trim() || !newCatName.trim()) return;
    const slug = newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await adminFetch(`${apiBaseUrl}/admin/pooja-categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: newCatCode.trim().toUpperCase(),
        slug,
        name: newCatName.trim(),
      }),
    });
    if (res.ok) {
      setNewCatCode('');
      setNewCatName('');
      setMessage('Category created.');
      loadAll();
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTplName.trim() || !newTplCategoryId) return;
    const slug = `${newTplName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const res = await adminFetch(`${apiBaseUrl}/admin/pooja-templates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        categoryId: Number(newTplCategoryId),
        slug,
        name: newTplName.trim(),
      }),
    });
    if (res.ok) {
      setNewTplName('');
      setMessage('Template created.');
      loadAll();
    }
  };

  const handleModerateService = async (serviceId: number, status: string) => {
    const res = await adminFetch(`${apiBaseUrl}/admin/pooja-services/${serviceId}/moderate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, reason: `Super Admin set status to ${status}` }),
    });
    if (res.ok) {
      setMessage(`Service #${serviceId} updated to ${status}`);
      loadAll();
    }
  };

  const handleToggleFlag = async (key: string, value: boolean) => {
    const res = await adminFetch(`${apiBaseUrl}/admin/pooja-feature-flags`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [key]: value }),
    });
    if (res.ok) {
      setFlags(await res.json());
      setMessage(`Updated ${key} = ${value}`);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{tr('poojaTitle')}</h2>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>
            Super Admin oversight for categories, templates, temple pooja services, booking monitor, and M4 feature flags.
          </p>
        </div>
        <button onClick={loadAll} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>
          {tr('refresh')}
        </button>
      </div>

      {message && (
        <div style={{ padding: 10, marginBottom: 12, background: '#ecfdf5', color: '#065f46', borderRadius: 8, fontSize: 13 }}>
          {message}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {(['services', 'bookings', 'categories', 'templates', 'flags'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setSubTab(t)}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: subTab === t ? '#112620' : '#fff',
              color: subTab === t ? '#f5e4b8' : '#0f172a',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading M4 pooja ecosystem data...</p>
      ) : (
        <>
          {subTab === 'services' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {services.map((s) => (
                <div key={s.id} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 10, background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{s.name}</strong> ({s.temple?.name})
                    <div style={{ fontSize: 12, color: '#475569' }}>
                      Category: {s.category?.name} • {s.pricingModel} • ₹{Number(s.basePriceInr).toFixed(2)} • Status: <strong>{s.status}</strong>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => handleModerateService(s.id, 'PUBLISHED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#15803d', color: '#fff', border: 'none', cursor: 'pointer' }}>
                      Publish
                    </button>
                    <button onClick={() => handleModerateService(s.id, 'SUSPENDED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#b91c1c', color: '#fff', border: 'none', cursor: 'pointer' }}>
                      Suspend
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {subTab === 'bookings' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {bookings.map((b) => (
                <div key={b.id} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 10, background: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{b.bookingReference} — {b.serviceNameSnapshot}</strong>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{b.status}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                    Temple: {b.temple?.name} • Devotee: {b.user?.fullName} • {String(b.bookingDate).slice(0, 10)} ({b.slotTimeLabel}) • ₹{Number(b.totalAmountInr).toFixed(2)} ({b.paymentStatus})
                  </div>
                  <button
                    onClick={async () => {
                      const res = await adminFetch(`${apiBaseUrl}/admin/pooja-bookings/${b.id}/audit-history`);
                      if (res.ok) setSelectedAudit(await res.json());
                    }}
                    style={{ marginTop: 8, padding: '5px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontSize: 12 }}
                  >
                    Inspect Audit History
                  </button>
                </div>
              ))}

              {selectedAudit && (
                <div style={{ padding: 14, border: '1px solid #cbd5e1', borderRadius: 10, background: '#f8fafc', marginTop: 10 }}>
                  <strong>Audit History: {selectedAudit.bookingReference}</strong>
                  {(selectedAudit.statusHistory || []).map((h: any) => (
                    <div key={h.id} style={{ fontSize: 12, marginTop: 4 }}>
                      • {h.fromStatus || 'NEW'} → {h.toStatus} ({h.actorRole}) {h.reason ? `— ${h.reason}` : ''}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {subTab === 'categories' && (
            <div>
              <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <input placeholder="Code (e.g. ARCHANA)" value={newCatCode} onChange={(e) => setNewCatCode(e.target.value)} style={{ padding: 8, border: '1px solid #cbd5e1', borderRadius: 6 }} />
                <input placeholder="Category Name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} style={{ padding: 8, border: '1px solid #cbd5e1', borderRadius: 6 }} />
                <button type="submit" style={{ padding: '8px 14px', borderRadius: 6, background: '#112620', color: '#f5e4b8', border: 'none', cursor: 'pointer' }}>
                  Add Category
                </button>
              </form>
              {categories.map((c) => (
                <div key={c.id} style={{ padding: 10, borderBottom: '1px solid #e2e8f0', fontSize: 13 }}>
                  <strong>{c.code}</strong> — {c.name} ({c.isActive ? 'Active' : 'Inactive'})
                </div>
              ))}
            </div>
          )}

          {subTab === 'templates' && (
            <div>
              <form onSubmit={handleCreateTemplate} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <select value={newTplCategoryId} onChange={(e) => setNewTplCategoryId(e.target.value)} style={{ padding: 8, border: '1px solid #cbd5e1', borderRadius: 6 }}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input placeholder="Template Name" value={newTplName} onChange={(e) => setNewTplName(e.target.value)} style={{ padding: 8, border: '1px solid #cbd5e1', borderRadius: 6 }} />
                <button type="submit" style={{ padding: '8px 14px', borderRadius: 6, background: '#112620', color: '#f5e4b8', border: 'none', cursor: 'pointer' }}>
                  Add Template
                </button>
              </form>
              {templates.map((t) => (
                <div key={t.id} style={{ padding: 10, borderBottom: '1px solid #e2e8f0', fontSize: 13 }}>
                  <strong>{t.name}</strong> ({t.category?.name}) • {t.defaultDurationMin} mins
                </div>
              ))}
            </div>
          )}

          {subTab === 'flags' && (
            <div style={{ display: 'grid', gap: 10, maxWidth: 520 }}>
              {(
                [
                  ['pooja_booking_enabled', 'Enable Advance Pooja Booking'],
                  ['pooja_slot_hold_enabled', 'Enable Temporary Slot Hold (10m)'],
                  ['pooja_reschedule_enabled', 'Enable Devotee Self-Reschedule'],
                  ['pooja_paid_booking_enabled', 'Enable Paid Confirmation (Keep OFF until M5)'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(flags[key])}
                    onChange={(e) => handleToggleFlag(key, e.target.checked)}
                  />
                </label>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
