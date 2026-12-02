'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';
import { adminT, AdminLang } from '../../lib/adminI18n';

interface Props {
  apiBaseUrl: string;
  lang?: AdminLang;
}

export function M6TempleOperationsManager({ apiBaseUrl, lang = 'en' }: Props) {
  const tr = (k: string) => adminT(lang, k);
  const [subTab, setSubTab] = useState<'analytics' | 'categories' | 'products' | 'reservations' | 'events' | 'checkins' | 'reviews'>('analytics');

  const downloadPlatformExport = async (format: 'csv' | 'pdf') => {
    const res = await adminFetch(`${apiBaseUrl}/admin/reports/export.${format}`);
    if (!res.ok) {
      setMessage(`Unable to export platform ${format.toUpperCase()}`);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `platform-operations-report.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [checkIns, setCheckIns] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [newCatCode, setNewCatCode] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [message, setMessage] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, cRes, pRes, rRes, eRes, qRes, rvRes] = await Promise.all([
        adminFetch(`${apiBaseUrl}/admin/platform-analytics`),
        adminFetch(`${apiBaseUrl}/admin/product-categories`),
        adminFetch(`${apiBaseUrl}/admin/temple-products`),
        adminFetch(`${apiBaseUrl}/admin/product-reservations`),
        adminFetch(`${apiBaseUrl}/admin/event-registrations`),
        adminFetch(`${apiBaseUrl}/admin/check-ins`),
        adminFetch(`${apiBaseUrl}/admin/reviews`),
      ]);
      if (aRes.ok) setAnalytics(await aRes.json());
      if (cRes.ok) setCategories(await cRes.json());
      if (pRes.ok) setProducts(await pRes.json());
      if (rRes.ok) setReservations(await rRes.json());
      if (eRes.ok) setEvents(await eRes.json());
      if (qRes.ok) setCheckIns(await qRes.json());
      if (rvRes.ok) setReviews(await rvRes.json());
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatCode.trim() || !newCatName.trim()) return;
    const slug = newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await adminFetch(`${apiBaseUrl}/admin/product-categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: newCatCode.trim().toUpperCase(), slug, name: newCatName.trim() }),
    });
    if (res.ok) {
      setNewCatCode('');
      setNewCatName('');
      setMessage('Product category created.');
      loadAll();
    }
  };

  const handleModerateProduct = async (id: number, status: string) => {
    const res = await adminFetch(`${apiBaseUrl}/admin/temple-products/${id}/moderate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMessage(`Product #${id} updated to ${status}`);
      loadAll();
    }
  };

  const handleModerateReview = async (id: number, status: string) => {
    const reason = window.prompt(`Reason for ${status}:`) || `Admin ${status}`;
    const res = await adminFetch(`${apiBaseUrl}/admin/reviews/${id}/moderate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, reason }),
    });
    if (res.ok) {
      setMessage(`Review #${id} updated to ${status}`);
      loadAll();
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>
            {tr('opsTitle')}
          </h2>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '4px 0 0' }}>
            Product categories, temple inventory oversight, events, QR check-in audit, review moderation &amp; platform analytics.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={() => downloadPlatformExport('csv')} style={{ padding: '8px 14px', borderRadius: 8, background: '#0f766e', color: '#fff', border: 'none', cursor: 'pointer' }}>
            {tr('downloadCsv')}
          </button>
          <button onClick={() => downloadPlatformExport('pdf')} style={{ padding: '8px 14px', borderRadius: 8, background: '#b45309', color: '#fff', border: 'none', cursor: 'pointer' }}>
            {tr('downloadPdf')}
          </button>
          <button onClick={loadAll} style={{ padding: '8px 14px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #334155', cursor: 'pointer' }}>
            {tr('refresh')}
          </button>
        </div>
      </div>

      {message && (
        <div style={{ padding: 10, marginBottom: 12, background: '#064e3b', color: '#a7f3d0', borderRadius: 8, fontSize: 13 }}>
          {message}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {(['analytics', 'categories', 'products', 'reservations', 'events', 'checkins', 'reviews'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setSubTab(t)}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: '1px solid #334155',
              background: subTab === t ? '#f59e0b' : '#1e293b',
              color: subTab === t ? '#0f172a' : '#f8fafc',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading M6 platform operations...</p>
      ) : (
        <>
          {subTab === 'analytics' && analytics && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
              {[
                ['Verified Temples', analytics.verifiedTemples],
                ['Temple Products', analytics.totalProducts],
                ['Product Reservations', analytics.totalProductReservations],
                ['Temple Events', analytics.totalEvents],
                ['QR Check-Ins', analytics.totalQrCheckIns],
                ['Reviews', analytics.totalReviews],
              ].map(([label, val]) => (
                <div key={String(label)} style={{ padding: 14, borderRadius: 10, background: '#1e293b', border: '1px solid #334155' }}>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{label}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#fbbf24' }}>{val}</div>
                </div>
              ))}
            </div>
          )}

          {subTab === 'categories' && (
            <>
              <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <input placeholder="Code (e.g. PRASADAM)" value={newCatCode} onChange={(e) => setNewCatCode(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
                <input placeholder="Category Name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
                <button type="submit" style={{ padding: '8px 14px', borderRadius: 6, background: '#f59e0b', color: '#0f172a', fontWeight: 700, border: 'none', cursor: 'pointer' }}>
                  Add Category
                </button>
              </form>
              {categories.map((c) => (
                <div key={c.id} style={{ padding: 10, borderBottom: '1px solid #334155', fontSize: 13 }}>
                  <strong>{c.code}</strong> — {c.name} ({c.isActive ? 'Active' : 'Inactive'})
                </div>
              ))}
            </>
          )}

          {subTab === 'products' &&
            products.map((p) => (
              <div key={p.id} style={{ padding: 12, borderRadius: 10, background: '#1e293b', border: '1px solid #334155', marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{p.name}</strong> (Temple #{p.templeId})
                  <div style={{ fontSize: 12, color: '#cbd5e1' }}>
                    {p.category?.name} • Stock: {p.availableStock} • Status: {p.status}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleModerateProduct(p.id, 'PUBLISHED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#16a34a', color: '#fff', border: 'none', cursor: 'pointer' }}>Publish</button>
                  <button onClick={() => handleModerateProduct(p.id, 'SUSPENDED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#dc2626', color: '#fff', border: 'none', cursor: 'pointer' }}>Suspend</button>
                </div>
              </div>
            ))}

          {subTab === 'reservations' &&
            reservations.map((r) => (
              <div key={r.id} style={{ padding: 12, borderRadius: 10, background: '#1e293b', border: '1px solid #334155', marginBottom: 8, fontSize: 13 }}>
                <strong>{r.reservationReference}</strong> — Temple #{r.templeId} • Qty: {r.quantity} • {r.status}
              </div>
            ))}

          {subTab === 'events' &&
            events.map((e) => (
              <div key={e.id} style={{ padding: 12, borderRadius: 10, background: '#1e293b', border: '1px solid #334155', marginBottom: 8, fontSize: 13 }}>
                <strong>{e.registrationReference}</strong> — Event #{e.eventId} • Participants: {e.participantCount} • {e.status}
              </div>
            ))}

          {subTab === 'checkins' &&
            checkIns.map((c) => (
              <div key={c.id} style={{ padding: 12, borderRadius: 10, background: '#1e293b', border: '1px solid #334155', marginBottom: 8, fontSize: 13 }}>
                <strong>{c.passCode}</strong> — {c.resourceType} #{c.resourceId} • Status: {c.status}
              </div>
            ))}

          {subTab === 'reviews' &&
            reviews.map((rv) => (
              <div key={rv.id} style={{ padding: 12, borderRadius: 10, background: '#1e293b', border: '1px solid #334155', marginBottom: 10 }}>
                <strong>Temple #{rv.templeId} — ★{rv.rating} ({rv.status})</strong>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>{rv.comment}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button onClick={() => handleModerateReview(rv.id, 'PUBLISHED')} style={{ padding: '5px 10px', borderRadius: 6, background: '#16a34a', color: '#fff', border: 'none', cursor: 'pointer' }}>Publish</button>
                  <button onClick={() => handleModerateReview(rv.id, 'HIDDEN')} style={{ padding: '5px 10px', borderRadius: 6, background: '#dc2626', color: '#fff', border: 'none', cursor: 'pointer' }}>Hide</button>
                </div>
              </div>
            ))}
        </>
      )}
    </div>
  );
}
