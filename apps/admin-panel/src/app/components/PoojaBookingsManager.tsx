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
  const [subTab, setSubTab] = useState<'bookings' | 'services' | 'categories' | 'templates' | 'flags'>('bookings');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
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

  const filteredBookings = bookings.filter((b) => {
    const statusOk =
      bookingStatusFilter === 'ALL' ||
      String(b.status || '').toUpperCase() === bookingStatusFilter;
    if (!statusOk) return false;
    const q = bookingSearch.trim().toLowerCase();
    if (!q) return true;
    return [
      b.bookingReference,
      b.serviceNameSnapshot,
      b.service?.name,
      b.user?.fullName,
      b.user?.phoneNumber,
      b.user?.email,
      b.temple?.name,
      b.temple?.city,
    ]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  const totalBookingRevenue = bookings.reduce(
    (sum, b) => sum + (Number(b.totalAmountInr) || 0),
    0,
  );
  const confirmedBookingsCount = bookings.filter((b) =>
    ['CONFIRMED', 'APPROVED', 'COMPLETED'].includes(String(b.status || '').toUpperCase()),
  ).length;
  const pendingBookingsCount = bookings.filter((b) =>
    ['PENDING', 'PENDING_APPROVAL', 'PAYMENT_PENDING', 'HOLD'].includes(
      String(b.status || '').toUpperCase(),
    ),
  ).length;

  return (
    <div className="space-y-5 text-gray-100">
      <div className="bg-[#1E1E1E] border border-[#2C2C2C] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-100">{tr('poojaTitle')}</h2>
          <p className="text-xs text-gray-400 mt-1">
            Live devotee pooja bookings, slot timings, amounts, payment status, and catalog oversight fetched dynamically from the database.
          </p>
        </div>
        <button
          onClick={loadAll}
          className="px-3.5 py-1.5 rounded-lg border border-[#3C3C3C] bg-[#252525] hover:bg-[#2F2F2F] text-xs font-semibold text-gray-200 transition self-start sm:self-auto"
        >
          {tr('refresh')}
        </button>
      </div>

      {message && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 text-xs font-medium">
          {message}
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {(['bookings', 'services', 'categories', 'templates', 'flags'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setSubTab(t)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
              subTab === t
                ? 'bg-[#FFB300] text-black border-[#FFB300]'
                : 'bg-[#1E1E1E] text-gray-300 border-[#2C2C2C] hover:bg-[#252525]'
            }`}
          >
            {t === 'bookings' ? `BOOKINGS (${bookings.length})` : t.toUpperCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-[#1E1E1E] border border-[#2C2C2C] rounded-xl p-10 text-center text-xs text-gray-400">
          Loading live pooja bookings from database...
        </div>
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
            <div className="space-y-4">
              {/* Summary KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-[#1E1E1E] border border-[#2C2C2C] rounded-xl p-4">
                  <div className="text-[11px] uppercase text-gray-400 font-semibold">Total Bookings</div>
                  <div className="text-xl font-extrabold text-gray-100 mt-1">{bookings.length}</div>
                </div>
                <div className="bg-[#1E1E1E] border border-[#2C2C2C] rounded-xl p-4">
                  <div className="text-[11px] uppercase text-gray-400 font-semibold">Confirmed / Completed</div>
                  <div className="text-xl font-extrabold text-emerald-400 mt-1">{confirmedBookingsCount}</div>
                </div>
                <div className="bg-[#1E1E1E] border border-[#2C2C2C] rounded-xl p-4">
                  <div className="text-[11px] uppercase text-gray-400 font-semibold">Pending / Hold</div>
                  <div className="text-xl font-extrabold text-amber-400 mt-1">{pendingBookingsCount}</div>
                </div>
                <div className="bg-[#1E1E1E] border border-[#2C2C2C] rounded-xl p-4">
                  <div className="text-[11px] uppercase text-gray-400 font-semibold">Total Booking Value</div>
                  <div className="text-xl font-extrabold text-[#FFB300] mt-1">₹{totalBookingRevenue.toFixed(2)}</div>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="bg-[#1E1E1E] border border-[#2C2C2C] rounded-xl overflow-hidden">
                <div className="p-4 border-b border-[#2C2C2C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <input
                    type="text"
                    placeholder="Search reference, pooja, devotee, phone, or temple..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    className="w-full sm:w-80 px-3 py-1.5 bg-[#141414] border border-[#2C2C2C] rounded-lg text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#FFB300]"
                  />
                  <select
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                    className="px-3 py-1.5 bg-[#141414] border border-[#2C2C2C] rounded-lg text-xs text-gray-200 focus:outline-none focus:border-[#FFB300]"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>

                <div className="overflow-x-auto">
                  {filteredBookings.length === 0 ? (
                    <div className="p-10 text-center text-xs text-gray-400">
                      No pooja bookings found matching your criteria.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs text-gray-300">
                      <thead className="bg-[#141414] uppercase text-[11px] text-gray-400 border-b border-[#2C2C2C]">
                        <tr>
                          <th className="py-3 px-4">Booking Ref</th>
                          <th className="py-3 px-4">Pooja Service</th>
                          <th className="py-3 px-4">Devotee</th>
                          <th className="py-3 px-4">Temple</th>
                          <th className="py-3 px-4">Date &amp; Slot</th>
                          <th className="py-3 px-4">Amount &amp; Payment</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Booked At</th>
                          <th className="py-3 px-4 text-right">Audit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2C2C2C]">
                        {filteredBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-[#252525]/60 transition">
                            <td className="py-3 px-4 font-mono text-amber-300 font-bold whitespace-nowrap">
                              {b.bookingReference}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-bold text-gray-100">{b.serviceNameSnapshot || b.service?.name || '—'}</div>
                              {b.quantity > 1 && (
                                <div className="text-[11px] text-gray-400">Qty: {b.quantity}</div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-gray-100">{b.user?.fullName || 'Devotee'}</div>
                              <div className="text-[11px] text-gray-400">{b.user?.phoneNumber || '—'}</div>
                              {b.user?.email && <div className="text-[10px] text-gray-500">{b.user.email}</div>}
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-gray-200 font-medium">{b.temple?.name || '—'}</div>
                              {b.temple?.city && <div className="text-[11px] text-gray-400">{b.temple.city}</div>}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="text-gray-100 font-medium">{b.bookingDate ? String(b.bookingDate).slice(0, 10) : '—'}</div>
                              <div className="text-[11px] text-amber-300">{b.slotTimeLabel || '—'}</div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-bold text-emerald-400">₹{Number(b.totalAmountInr || 0).toFixed(2)}</div>
                              <div className="text-[10px] text-gray-400 uppercase">{b.paymentStatus || 'UNPAID'}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap">
                                {b.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-gray-300 whitespace-nowrap">
                              {b.createdAt
                                ? new Date(b.createdAt).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: true,
                                  })
                                : '—'}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={async () => {
                                  const res = await adminFetch(`${apiBaseUrl}/admin/pooja-bookings/${b.id}/audit-history`);
                                  if (res.ok) setSelectedAudit(await res.json());
                                }}
                                className="px-2.5 py-1 rounded bg-[#141414] hover:bg-[#252525] border border-[#2C2C2C] text-[11px] font-semibold text-gray-200 transition whitespace-nowrap"
                              >
                                Audit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {selectedAudit && (
                <div className="p-4 border border-[#2C2C2C] rounded-xl bg-[#1E1E1E] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs text-amber-300">Audit History: {selectedAudit.bookingReference}</strong>
                    <button onClick={() => setSelectedAudit(null)} className="text-xs text-gray-400 hover:text-white">Close</button>
                  </div>
                  {(selectedAudit.statusHistory || []).map((h: any) => (
                    <div key={h.id} className="text-xs text-gray-300">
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
