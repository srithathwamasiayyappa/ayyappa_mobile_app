'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '../../lib/adminApi';
import { adminT, AdminLang } from '../../lib/adminI18n';

interface Props {
  apiBaseUrl: string;
  lang?: AdminLang;
}

export function M5PaymentsAndKycManager({ apiBaseUrl, lang = 'en' }: Props) {
  const tr = (k: string) => adminT(lang, k);
  const [subTab, setSubTab] = useState<'accounts' | 'kyc' | 'payments' | 'refunds' | 'disputes' | 'oversight'>('accounts');
  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string; mime: string } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const openAuthorizedDoc = async (endpoint: string, title: string) => {
    setPreviewLoading(true);
    try {
      const res = await adminFetch(`${apiBaseUrl}${endpoint}`);
      if (!res.ok) {
        setMessage(tr('docLoadError'));
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreviewDoc((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { title, url, mime: blob.type || 'image/jpeg' };
      });
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    if (previewDoc?.url) URL.revokeObjectURL(previewDoc.url);
    setPreviewDoc(null);
  };

  useEffect(() => {
    return () => {
      if (previewDoc?.url) URL.revokeObjectURL(previewDoc.url);
    };
  }, [previewDoc]);
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [kycs, setKycs] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [oversight, setOversight] = useState<any | null>(null);
  const [message, setMessage] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, kRes, pRes, rRes, dRes, oRes] = await Promise.all([
        adminFetch(`${apiBaseUrl}/admin/temple-payment-accounts`),
        adminFetch(`${apiBaseUrl}/admin/identity-verifications`),
        adminFetch(`${apiBaseUrl}/admin/payment-verifications`),
        adminFetch(`${apiBaseUrl}/admin/refunds`),
        adminFetch(`${apiBaseUrl}/admin/payment-disputes`),
        adminFetch(`${apiBaseUrl}/admin/financial-oversight`),
      ]);
      if (aRes.ok) setAccounts(await aRes.json());
      if (kRes.ok) setKycs(await kRes.json());
      if (pRes.ok) setPayments(await pRes.json());
      if (rRes.ok) setRefunds(await rRes.json());
      if (dRes.ok) setDisputes(await dRes.json());
      if (oRes.ok) setOversight(await oRes.json());
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleReviewAccount = async (accountId: number, versionId: number, decision: string) => {
    const reason = window.prompt(`Enter reason for ${decision}:`) || `Admin ${decision}`;
    const res = await adminFetch(`${apiBaseUrl}/admin/temple-payment-accounts/${accountId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ versionId, decision, reason }),
    });
    if (res.ok) {
      setMessage(`Payment account #${accountId} updated to ${decision}`);
      loadAll();
    }
  };

  const handleReviewKyc = async (id: number, decision: string) => {
    const reason = window.prompt(`Enter reason for KYC ${decision}:`) || `Admin ${decision}`;
    const res = await adminFetch(`${apiBaseUrl}/admin/identity-verifications/${id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, reason }),
    });
    if (res.ok) {
      setMessage(`KYC #${id} updated to ${decision}`);
      loadAll();
    }
  };

  const handleResolveDispute = async (id: number) => {
    const resolutionNote = window.prompt('Enter resolution note:');
    if (!resolutionNote) return;
    const res = await adminFetch(`${apiBaseUrl}/admin/payment-disputes/${id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'RESOLVED', resolutionNote }),
    });
    if (res.ok) {
      setMessage(`Dispute #${id} resolved`);
      loadAll();
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>
            {tr('paymentsTab')}
          </h2>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '4px 0 0' }}>
            Direct temple payment verification, purpose-specific KYC review, duplicate detection, refunds &amp; disputes.
          </p>
        </div>
        <button onClick={loadAll} style={{ padding: '8px 14px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #334155', cursor: 'pointer' }}>
          {tr('refresh')}
        </button>
      </div>

      {message && (
        <div style={{ padding: 10, marginBottom: 12, background: '#064e3b', color: '#a7f3d0', borderRadius: 8, fontSize: 13 }}>
          {message}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {(['accounts', 'kyc', 'payments', 'refunds', 'disputes', 'oversight'] as const).map((t) => (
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
        <p>Loading M5 oversight data...</p>
      ) : (
        <>
          {subTab === 'accounts' &&
            accounts.map((a) => {
              const latest = a.versions?.[0];
              return (
                <div key={a.id} style={{ padding: 14, border: '1px solid #334155', borderRadius: 10, background: '#1e293b', marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>Temple #{a.templeId} — Account #{a.id} ({a.status})</strong>
                    <span>Primary: {a.primaryMethod}</span>
                  </div>
                  {latest && (
                    <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 6 }}>
                      v{latest.versionNumber} ({latest.status}) • Holder: {latest.accountHolderName || '—'} • Bank: {latest.accountNumberMasked || '—'} ({latest.ifscCode || '—'}) • UPI: {latest.upiId || '—'}
                    </div>
                  )}
                  {latest && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                      <button onClick={() => handleReviewAccount(a.id, latest.id, 'APPROVED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#16a34a', color: '#fff', border: 'none', cursor: 'pointer' }}>
                        {tr('approve')}
                      </button>
                      <button onClick={() => handleReviewAccount(a.id, latest.id, 'REJECTED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#dc2626', color: '#fff', border: 'none', cursor: 'pointer' }}>
                        {tr('reject')}
                      </button>
                      <button onClick={() => handleReviewAccount(a.id, latest.id, 'SUSPENDED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#d97706', color: '#fff', border: 'none', cursor: 'pointer' }}>
                        Suspend
                      </button>
                      {(latest.documents || []).map((doc: any) => (
                        <button
                          key={doc.id}
                          onClick={() => openAuthorizedDoc(`/admin/temple-payment-accounts/documents/${doc.id}`, `Payment Account #${a.id} — ${doc.documentType || 'Document'}`)}
                          style={{ padding: '6px 10px', borderRadius: 6, background: '#0284c7', color: '#fff', border: 'none', cursor: 'pointer' }}
                        >
                          {tr('previewDocument')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

          {subTab === 'kyc' &&
            kycs.map((k) => (
              <div key={k.id} style={{ padding: 14, border: '1px solid #334155', borderRadius: 10, background: '#1e293b', marginBottom: 10 }}>
                <strong>User #{k.userId} — {k.fullLegalName} ({k.status})</strong>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>
                  Documents: {k.documents?.length || 0} • City/State: {k.city || '—'}, {k.state || '—'}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  <button onClick={() => handleReviewKyc(k.id, 'VERIFIED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#16a34a', color: '#fff', border: 'none', cursor: 'pointer' }}>
                    {tr('approve')}
                  </button>
                  <button onClick={() => handleReviewKyc(k.id, 'REJECTED')} style={{ padding: '6px 10px', borderRadius: 6, background: '#dc2626', color: '#fff', border: 'none', cursor: 'pointer' }}>
                    {tr('reject')}
                  </button>
                  {(k.documents || []).map((doc: any) => (
                    <button
                      key={doc.id}
                      onClick={() => openAuthorizedDoc(`/admin/identity-verifications/documents/${doc.id}`, `KYC #${k.id} — ${doc.documentRole || 'ID Proof'}`)}
                      style={{ padding: '6px 10px', borderRadius: 6, background: '#0284c7', color: '#fff', border: 'none', cursor: 'pointer' }}
                    >
                      {tr('previewDocument')} ({doc.documentRole || doc.id})
                    </button>
                  ))}
                </div>
              </div>
            ))}

          {subTab === 'payments' &&
            payments.map((p) => (
              <div key={p.id} style={{ padding: 14, border: '1px solid #334155', borderRadius: 10, background: '#1e293b', marginBottom: 10 }}>
                <strong>{p.booking?.bookingReference || `Booking #${p.bookingId}`} — {p.paymentStatus}</strong>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>
                  Temple #{p.templeId} • Expected: ₹{Number(p.expectedAmountInr).toFixed(2)} • Verified: {p.verifiedAmountInr ? `₹${Number(p.verifiedAmountInr).toFixed(2)}` : '—'}
                </div>
              </div>
            ))}

          {subTab === 'refunds' &&
            refunds.map((r) => (
              <div key={r.id} style={{ padding: 14, border: '1px solid #334155', borderRadius: 10, background: '#1e293b', marginBottom: 10 }}>
                <strong>{r.refundReference} — {r.status}</strong>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>
                  Requested: ₹{Number(r.requestedAmountInr).toFixed(2)} • Reason: {r.reason}
                </div>
              </div>
            ))}

          {subTab === 'disputes' &&
            disputes.map((d) => (
              <div key={d.id} style={{ padding: 14, border: '1px solid #334155', borderRadius: 10, background: '#1e293b', marginBottom: 10 }}>
                <strong>{d.disputeReference} — {d.category} ({d.status})</strong>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>{d.description}</div>
                {d.status !== 'RESOLVED' && (
                  <button onClick={() => handleResolveDispute(d.id)} style={{ marginTop: 8, padding: '6px 10px', borderRadius: 6, background: '#16a34a', color: '#fff', border: 'none', cursor: 'pointer' }}>
                    Resolve Dispute
                  </button>
                )}
              </div>
            ))}

          {subTab === 'oversight' && oversight && (
            <div style={{ padding: 16, border: '1px solid #334155', borderRadius: 10, background: '#1e293b', maxWidth: 640 }}>
              <h3 style={{ marginTop: 0 }}>Direct Temple Transaction Oversight</h3>
              <p style={{ fontSize: 13 }}>Expected Booking Value: <strong>₹{oversight.expectedBookingValueInr}</strong></p>
              <p style={{ fontSize: 13 }}>Verified Temple Payments: <strong>₹{oversight.verifiedTemplePaymentAmountInr}</strong></p>
              <p style={{ fontSize: 13 }}>Verified Refunds: <strong>₹{oversight.verifiedRefundAmountInr}</strong></p>
              <p style={{ fontSize: 13 }}>Net Verified Temple Total: <strong>₹{oversight.netVerifiedTempleAmountInr}</strong></p>
              <p style={{ fontSize: 12, color: '#fbbf24' }}>{oversight.note}</p>
            </div>
          )}
        </>
      )}

      {(previewLoading || previewDoc) && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 20 }}>
          <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12, maxWidth: 760, width: '100%', padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>{previewDoc?.title || tr('loadingDoc')}</strong>
              <button onClick={closePreview} style={{ padding: '6px 12px', borderRadius: 6, background: '#334155', color: '#fff', border: 'none', cursor: 'pointer' }}>
                {tr('closePreview')}
              </button>
            </div>
            {previewLoading ? (
              <p>{tr('loadingDoc')}</p>
            ) : previewDoc?.mime?.includes('pdf') ? (
              <iframe src={previewDoc.url} title={previewDoc.title} style={{ width: '100%', height: 500, border: 'none', borderRadius: 8 }} />
            ) : previewDoc ? (
              <img src={previewDoc.url} alt={previewDoc.title} style={{ maxWidth: '100%', maxHeight: 500, borderRadius: 8, display: 'block', margin: '0 auto' }} />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
