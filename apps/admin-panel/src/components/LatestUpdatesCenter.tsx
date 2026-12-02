'use client';

import { adminFetch } from '../lib/adminApi';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Bell,
  Send,
  History,
  Zap,
  Users,
  CheckCircle2,
  ShieldOff,
  Link2,
  Trash2,
  RefreshCw,
  Search,
  Power,
  Sparkles,
} from 'lucide-react';

interface LatestUpdatesCenterProps {
  apiBaseUrl: string;
  adminName?: string;
  onNotify?: (msg: string) => void;
}

const DEEP_LINK_OPTIONS = [
  { value: '', label: 'None (No Deep Link)', webPath: '' },
  { value: 'panchangam', label: "Today's Panchangam", webPath: '/panchangam' },
  { value: 'festivals', label: 'Festivals & Events', webPath: '/festivals' },
  { value: 'temples', label: 'Sacred Temples', webPath: '/temples' },
  { value: 'pooja-vidhanam', label: 'Pooja Vidhanam', webPath: '/categories/pooja-vidhanam' },
  { value: 'stotras', label: 'Divine Stotras', webPath: '/categories/stotras' },
  { value: 'slokas', label: 'Daily Slokas', webPath: '/categories/slokas' },
  { value: 'bhajans_songs', label: 'Bhajans & Songs', webPath: '/categories/bhajans' },
  { value: 'donations', label: 'Donations & Annadanam', webPath: '/donations' },
  { value: 'live-streams', label: 'Live Darshan Streams', webPath: '/live-streams' },
  { value: 'notifications', label: 'Notifications Inbox', webPath: '/notifications' },
  { value: 'custom', label: 'Custom Route / URL', webPath: '' },
];

export default function LatestUpdatesCenter({
  apiBaseUrl,
  adminName = 'Master Admin',
  onNotify,
}: LatestUpdatesCenterProps) {
  const [subTab, setSubTab] = useState<'create' | 'history'>('create');

  // Form state
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('temple');
  const [targetAudience, setTargetAudience] = useState<'ALL' | 'CUSTOMERS' | 'DHARMA_KARTHAS'>('ALL');
  const [deliveryChannel, setDeliveryChannel] = useState<'BOTH' | 'IN_APP' | 'FLASH'>('BOTH');
  const [deepLinkScreen, setDeepLinkScreen] = useState('');
  const [deepLinkTitle, setDeepLinkTitle] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [expiresHours, setExpiresHours] = useState('24');
  const [sending, setSending] = useState(false);

  // History state
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [search, setSearch] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('ALL_FILTER');
  const [channelFilter, setChannelFilter] = useState('ALL_FILTER');
  const [stats, setStats] = useState({
    totalBroadcasts: 0,
    optedInUsers: 0,
    optedOutUsers: 0,
    activeFlashCount: 0,
  });

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const params = new URLSearchParams({
        limit: '50',
        search: search.trim(),
        audience: audienceFilter,
        channel: channelFilter,
      });
      const res = await adminFetch(`${apiBaseUrl}/admin/latest-updates?${params.toString()}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setHistory(json.data || []);
        if (json.stats) setStats(json.stats);
      }
    } catch (err) {
      console.error('Failed to load latest updates history:', err);
    } finally {
      setLoadingHistory(false);
    }
  }, [apiBaseUrl, search, audienceFilter, channelFilter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      onNotify?.('Please enter both Title and Message.');
      return;
    }
    setSending(true);
    try {
      const selectedOpt = DEEP_LINK_OPTIONS.find((o) => o.value === deepLinkScreen);
      const resolvedUrl =
        deepLinkScreen === 'custom'
          ? customUrl.trim()
          : selectedOpt?.webPath || (deepLinkScreen ? `app://${deepLinkScreen}` : '');

      const hoursNum = parseInt(expiresHours, 10);
      const expiresAt =
        !isNaN(hoursNum) && hoursNum > 0
          ? new Date(Date.now() + hoursNum * 3600 * 1000).toISOString()
          : null;

      const res = await adminFetch(`${apiBaseUrl}/admin/latest-updates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          category,
          targetAudience,
          deliveryChannel,
          deepLinkScreen: deepLinkScreen === 'custom' ? null : deepLinkScreen || null,
          deepLinkTitle: deepLinkTitle.trim() || null,
          deepLinkUrl: resolvedUrl || null,
          sentByName: adminName,
          expiresAt,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        onNotify?.(json.message || 'Latest update broadcast sent!');
        setTitle('');
        setMessage('');
        setDeepLinkScreen('');
        setDeepLinkTitle('');
        setCustomUrl('');
        await loadHistory();
        setSubTab('history');
      } else {
        onNotify?.(json.message || 'Failed to send broadcast.');
      }
    } catch (err: any) {
      onNotify?.(err?.message || 'Error sending broadcast.');
    } finally {
      setSending(false);
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      const res = await adminFetch(`${apiBaseUrl}/admin/latest-updates/${id}/toggle`, { method: 'PATCH' });
      if (res.ok) {
        onNotify?.('Flash status updated.');
        loadHistory();
      }
    } catch {}
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await adminFetch(`${apiBaseUrl}/admin/latest-updates/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onNotify?.('Broadcast removed from history.');
        loadHistory();
      }
    } catch {}
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#245343] bg-[#0B2A20] p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-300/80">
            <span>Total Broadcasts</span>
            <Bell className="w-4 h-4 text-[#DFA62E]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{stats.totalBroadcasts}</div>
          <div className="mt-1 text-xs text-emerald-200/60">Logged in broadcast history</div>
        </div>

        <div className="rounded-xl border border-[#245343] bg-[#0B2A20] p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-300/80">
            <span>Opted-In Users</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-300">{stats.optedInUsers}</div>
          <div className="mt-1 text-xs text-emerald-200/60">Receive Latest Updates ON</div>
        </div>

        <div className="rounded-xl border border-[#245343] bg-[#0B2A20] p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-300/80">
            <span>Opted-Out Users</span>
            <ShieldOff className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-300">{stats.optedOutUsers}</div>
          <div className="mt-1 text-xs text-emerald-200/60">Automatically skipped</div>
        </div>

        <div className="rounded-xl border border-[#245343] bg-[#0B2A20] p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-300/80">
            <span>Active Flash Banners</span>
            <Zap className="w-4 h-4 text-[#DFA62E]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#F5CF78]">{stats.activeFlashCount}</div>
          <div className="mt-1 text-xs text-emerald-200/60">Live in Mobile & Website</div>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="flex items-center gap-3 border-b border-[#1E4739] pb-3">
        <button
          type="button"
          onClick={() => setSubTab('create')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            subTab === 'create'
              ? 'bg-[#DFA62E] text-[#0C251E]'
              : 'bg-[#0D3025] text-emerald-100 hover:bg-[#134032]'
          }`}
        >
          <Send className="w-4 h-4" />
          Create & Broadcast Update
        </button>
        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            subTab === 'history'
              ? 'bg-[#DFA62E] text-[#0C251E]'
              : 'bg-[#0D3025] text-emerald-100 hover:bg-[#134032]'
          }`}
        >
          <History className="w-4 h-4" />
          Broadcast History ({history.length})
        </button>
      </div>

      {subTab === 'create' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Form */}
          <form
            onSubmit={handleSendBroadcast}
            className="lg:col-span-2 rounded-2xl border border-[#245343] bg-[#0B2A20] p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Compose Latest Update</h3>
                <p className="text-xs text-emerald-200/70">
                  Strictly delivered only to users who have enabled &quot;Receive Latest Updates&quot; in Edit Profile.
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-[#DFA62E]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Update Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Mandala Pooja Special Live Darshan"
                  className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3.5 py-2.5 text-sm text-white placeholder-emerald-200/40 focus:border-[#DFA62E] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3.5 py-2.5 text-sm text-white focus:border-[#DFA62E] focus:outline-none"
                >
                  <option value="temple">Temple Updates</option>
                  <option value="festival">Festivals & Events</option>
                  <option value="panchangam">Panchangam</option>
                  <option value="pooja">Pooja & Sevas</option>
                  <option value="annadanam">Annadanam</option>
                  <option value="general">General Announcement</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-200 mb-1.5">
                Message / Description *
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write the devotional announcement or update details..."
                className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3.5 py-2.5 text-sm text-white placeholder-emerald-200/40 focus:border-[#DFA62E] focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Target User Type
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value as any)}
                  className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2.5 text-sm text-white focus:border-[#DFA62E] focus:outline-none"
                >
                  <option value="ALL">All Opted-In Users</option>
                  <option value="CUSTOMERS">Devotees / Customers Only</option>
                  <option value="DHARMA_KARTHAS">Dharma Karthas Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Delivery Channel
                </label>
                <select
                  value={deliveryChannel}
                  onChange={(e) => setDeliveryChannel(e.target.value as any)}
                  className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2.5 text-sm text-white focus:border-[#DFA62E] focus:outline-none"
                >
                  <option value="BOTH">In-App + Flash Notification</option>
                  <option value="IN_APP">In-App Notification Only</option>
                  <option value="FLASH">Flash Notification Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-200 mb-1.5">
                  Flash Expiry (Hours)
                </label>
                <select
                  value={expiresHours}
                  onChange={(e) => setExpiresHours(e.target.value)}
                  className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2.5 text-sm text-white focus:border-[#DFA62E] focus:outline-none"
                >
                  <option value="6">6 Hours</option>
                  <option value="12">12 Hours</option>
                  <option value="24">24 Hours</option>
                  <option value="72">3 Days</option>
                  <option value="168">7 Days</option>
                  <option value="0">No Expiry</option>
                </select>
              </div>
            </div>

            {/* Optional Deep Linking */}
            <div className="rounded-xl border border-[#1E4739] bg-[#08221A] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5CF78]">
                <Link2 className="w-4 h-4" />
                Optional Deep Linking (App & Website)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-emerald-200/80 mb-1">
                    Destination Screen / Page
                  </label>
                  <select
                    value={deepLinkScreen}
                    onChange={(e) => setDeepLinkScreen(e.target.value)}
                    className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2 text-sm text-white focus:border-[#DFA62E] focus:outline-none"
                  >
                    {DEEP_LINK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-emerald-200/80 mb-1">
                    Action Button Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={deepLinkTitle}
                    onChange={(e) => setDeepLinkTitle(e.target.value)}
                    placeholder="e.g., View Panchangam →"
                    disabled={!deepLinkScreen}
                    className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2 text-sm text-white placeholder-emerald-200/35 disabled:opacity-40 focus:border-[#DFA62E] focus:outline-none"
                  />
                </div>
              </div>

              {deepLinkScreen === 'custom' && (
                <div>
                  <label className="block text-xs text-emerald-200/80 mb-1">
                    Custom Deep Link Route or URL
                  </label>
                  <input
                    type="text"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="e.g., /temples or https://saranamayyappa.in/panchangam"
                    className="w-full rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2 text-sm text-white placeholder-emerald-200/35 focus:border-[#DFA62E] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={sending}
                className="flex items-center gap-2 rounded-xl bg-[#DFA62E] px-6 py-3 text-sm font-bold text-[#0C251E] shadow-lg hover:bg-[#eab84a] disabled:opacity-50 transition"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Sending Broadcast...' : 'Send Latest Update'}
              </button>
            </div>
          </form>

          {/* Right: Live Preview */}
          <div className="rounded-2xl border border-[#245343] bg-[#0B2A20] p-5 space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#F5CF78]">
              Live Flash & In-App Preview
            </h4>
            <div className="rounded-2xl border-2 border-[#DFA62E] bg-gradient-to-br from-[#0F352A] to-[#081F18] p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#DFA62E]/20 border border-[#DFA62E]/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5CF78]">
                  ✦ {category.toUpperCase()} UPDATE ✦
                </span>
                <span className="text-[10px] text-emerald-200/60">
                  {deliveryChannel === 'BOTH' ? 'Flash + In-App' : deliveryChannel}
                </span>
              </div>
              <div className="text-base font-bold text-white">
                {title.trim() || 'Sacred Update Title'}
              </div>
              <p className="text-xs leading-relaxed text-emerald-100/85">
                {message.trim() ||
                  'Your devotional announcement message will appear here for opted-in users across Mobile and Website.'}
              </p>
              {deepLinkScreen && (
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFA62E] px-3.5 py-1.5 text-xs font-bold text-[#0C251E]">
                    {deepLinkTitle.trim() || 'View Details →'}
                  </span>
                </div>
              )}
            </div>
            <div className="rounded-lg bg-[#08221A] border border-[#1E4739] p-3 text-xs text-emerald-200/75 space-y-1">
              <div className="font-semibold text-emerald-100">Targeting Summary</div>
              <div>
                Audience:{' '}
                <span className="text-[#F5CF78] font-semibold">
                  {targetAudience === 'ALL'
                    ? 'All Opted-In Users'
                    : targetAudience === 'CUSTOMERS'
                    ? 'Devotees Only'
                    : 'Dharma Karthas Only'}
                </span>
              </div>
              <div>Opted-in pool: {stats.optedInUsers} active users</div>
              <div>Opted-out skipped: {stats.optedOutUsers} users</div>
            </div>
          </div>
        </div>
      ) : (
        /* History Tab */
        <div className="rounded-2xl border border-[#245343] bg-[#0B2A20] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-emerald-300/60 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search broadcast history..."
                className="w-full rounded-lg border border-[#245343] bg-[#071E17] pl-9 pr-3 py-2 text-sm text-white placeholder-emerald-200/40 focus:border-[#DFA62E] focus:outline-none"
              />
            </div>

            <select
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value)}
              className="rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2 text-sm text-white"
            >
              <option value="ALL_FILTER">All Audiences</option>
              <option value="ALL">All Opted-In</option>
              <option value="CUSTOMERS">Devotees Only</option>
              <option value="DHARMA_KARTHAS">Dharma Karthas Only</option>
            </select>

            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2 text-sm text-white"
            >
              <option value="ALL_FILTER">All Channels</option>
              <option value="BOTH">In-App + Flash</option>
              <option value="IN_APP">In-App Only</option>
              <option value="FLASH">Flash Only</option>
            </select>

            <button
              type="button"
              onClick={loadHistory}
              className="flex items-center gap-1.5 rounded-lg border border-[#245343] bg-[#071E17] px-3 py-2 text-sm text-emerald-100 hover:bg-[#134032]"
            >
              <RefreshCw className={`w-4 h-4 ${loadingHistory ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E4739] text-xs uppercase text-emerald-300/75">
                  <th className="py-3 px-3">Update</th>
                  <th className="py-3 px-3">Audience</th>
                  <th className="py-3 px-3">Channel</th>
                  <th className="py-3 px-3">Deep Link</th>
                  <th className="py-3 px-3">Delivery Stats</th>
                  <th className="py-3 px-3">Flash Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#173D32]">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-emerald-200/60">
                      {loadingHistory ? 'Loading broadcast history...' : 'No broadcasts sent yet.'}
                    </td>
                  </tr>
                ) : (
                  history.map((item) => (
                    <tr key={item.id} className="hover:bg-[#0E3327]/60">
                      <td className="py-3 px-3 max-w-xs">
                        <div className="font-semibold text-white">{item.title}</div>
                        <div className="text-xs text-emerald-200/70 line-clamp-2">{item.message}</div>
                        <div className="mt-1 text-[11px] text-emerald-300/50">
                          {new Date(item.createdAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#134032] px-2.5 py-1 text-xs font-semibold text-emerald-200">
                          <Users className="w-3 h-3" />
                          {item.targetAudience === 'ALL'
                            ? 'All Users'
                            : item.targetAudience === 'CUSTOMERS'
                            ? 'Devotees'
                            : 'Dharma Karthas'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="rounded-full bg-[#DFA62E]/15 border border-[#DFA62E]/40 px-2.5 py-1 text-xs font-semibold text-[#F5CF78]">
                          {item.deliveryChannel}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-emerald-200">
                        {item.deepLinkScreen || item.deepLinkUrl ? (
                          <span className="inline-flex items-center gap-1 rounded bg-[#071E17] px-2 py-1 border border-[#245343]">
                            <Link2 className="w-3 h-3 text-[#DFA62E]" />
                            {item.deepLinkScreen || item.deepLinkUrl}
                          </span>
                        ) : (
                          <span className="text-emerald-200/40">None</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs">
                        <div className="text-emerald-300 font-semibold">{item.sentCount} sent</div>
                        <div className="text-amber-300/80">{item.skippedOptOutCount} opted-out</div>
                      </td>
                      <td className="py-3 px-3">
                        {item.isFlash ? (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(item.id)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.isActive
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-zinc-700/40 text-zinc-300 border border-zinc-600'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            {item.isActive ? 'Active' : 'Paused'}
                          </button>
                        ) : (
                          <span className="text-xs text-emerald-200/40">In-App Only</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                          title="Delete broadcast"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
