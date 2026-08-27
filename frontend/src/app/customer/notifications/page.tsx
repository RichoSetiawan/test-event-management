"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeCanvas } from "qrcode.react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

interface Notification {
  id: number;
  customerId: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  referenceId?: number;
  referenceType?: string;
}

const typeConfig: Record<string, { icon: string; color: string; bgColor: string; borderColor: string; label: string }> = {
  INVITATION: { icon: "📨", color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-200", label: "Undangan" },
  BOOKING: { icon: "📋", color: "text-emerald-600", bgColor: "bg-emerald-50", borderColor: "border-emerald-200", label: "Booking" },
  FOLLOW_UP: { icon: "💬", color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200", label: "Follow Up" },
  GENERAL: { icon: "🔔", color: "text-gray-600", bgColor: "bg-gray-50", borderColor: "border-gray-200", label: "Umum" },
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "Baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`;
  return date.toLocaleDateString("id-ID");
}

export default function CustomerNotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filter, setFilter] = useState("ALL");
  const [acceptedQr, setAcceptedQr] = useState<Record<number, string>>({});
  const [acceptingId, setAcceptingId] = useState<number | null>(null);

  useEffect(() => {
    if (user?.id) {
      api.getNotifications(user.id).then((res) => {
        if (res.success) setNotifications(res.data || []);
        setLoading(false);
      });
    }
  }, [user?.id]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  async function markAsRead(id: number) {
    try {
      await api.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch (e) { console.error(e); }
  }

  async function markAllRead() {
    const unread = notifications.filter((n) => !n.isRead);
    for (const n of unread) {
      await api.markAsRead(n.id);
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  function handleExpand(n: Notification) {
    setExpandedId(expandedId === n.id ? null : n.id);
    if (!n.isRead) markAsRead(n.id);
  }

  async function handleAccept(n: Notification) {
    if (!n.referenceId) return;
    setAcceptingId(n.id);
    try {
      const res = await api.acceptNotification(n.id);
      if (res.success && res.data?.qrToken) {
        setAcceptedQr((prev) => ({ ...prev, [n.id]: res.data.qrToken }));
        setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAcceptingId(null);
    }
  }

  const filtered = filter === "ALL" ? notifications : notifications.filter((n) => n.type === filter);

  if (loading) {
    return (
      <div className="p-6 space-y-3">
        {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-800">Notifikasi</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-sm text-emerald-600 hover:underline">Tandai semua sudah dibaca</button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { key: "ALL", label: "Semua" },
          { key: "INVITATION", label: "📨 Undangan" },
          { key: "BOOKING", label: "📋 Booking" },
          { key: "FOLLOW_UP", label: "💬 Follow Up" },
          { key: "GENERAL", label: "🔔 Umum" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
              filter === f.key ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🔔</p>
          <p className="text-lg">Tidak ada notifikasi</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((n) => {
            const tc = typeConfig[n.type] || typeConfig.GENERAL;
            const isExpanded = expandedId === n.id;
            return (
              <div
                key={n.id}
                className={`rounded-xl border transition-all cursor-pointer ${
                  n.isRead ? "bg-white border-gray-100" : `${tc.bgColor} ${tc.borderColor} border`
                } ${isExpanded ? "shadow-md" : "hover:shadow-sm"}`}
                onClick={() => handleExpand(n)}
              >
                <div className="p-4 flex items-start gap-3">
                  <div className="text-2xl flex-shrink-0">{tc.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-semibold text-sm ${n.isRead ? "text-gray-600" : "text-gray-800"}`}>{n.title}</h3>
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 animate-pulse" />}
                    </div>
                    <p className={`text-sm mt-0.5 ${n.isRead ? "text-gray-400" : "text-gray-600"}`}>
                      {isExpanded ? n.message : n.message.substring(0, 80) + (n.message.length > 80 ? "..." : "")}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${tc.bgColor} ${tc.color} font-medium`}>
                    {tc.label}
                  </span>
                </div>
                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 ml-10">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{n.message}</p>

                    {n.type === "INVITATION" && n.referenceId && acceptedQr[n.id] && (
                      <div className="mt-3 bg-emerald-50 rounded-xl p-4 text-center">
                        <p className="text-sm text-emerald-600 font-medium mb-2">QR Code Kehadiran Anda</p>
                        <div className="inline-block bg-white p-3 rounded-xl border border-emerald-200">
                          <QRCodeCanvas value={acceptedQr[n.id]} size={160} level="M" />
                        </div>
                        <p className="font-mono text-xs font-bold text-emerald-800 bg-white px-3 py-1.5 rounded-lg border border-emerald-200 select-all mt-2 inline-block">
                          {acceptedQr[n.id]}
                        </p>
                        <p className="text-xs text-emerald-500 mt-2">
                          Tunjukkan QR ini ke SYAO/admin saat check-in di event.
                        </p>
                        <Link href="/customer/invitations" className="block mt-2 text-xs text-emerald-700 hover:underline">
                          Lihat di Undangan Saya →
                        </Link>
                      </div>
                    )}

                    {n.type === "INVITATION" && n.referenceId && !acceptedQr[n.id] && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleAccept(n); }}
                        disabled={acceptingId === n.id}
                        className="mt-3 w-full flex items-center justify-center gap-2 bg-emerald-500 text-white py-2.5 rounded-xl font-medium hover:bg-emerald-600 transition disabled:opacity-50"
                      >
                        {acceptingId === n.id ? "Memproses..." : "✅ Terima Undangan & Dapatkan QR"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
