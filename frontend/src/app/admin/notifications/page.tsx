"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import {
  ArrowLeft, Bell, Mail, Globe, AlertTriangle, CheckCircle,
  BarChart3, Activity, Clock, TrendingUp,
} from "lucide-react";

export default function NotificationsDashboardPage() {
  const { user, isAdmin, isSyao } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [blastStatsMap, setBlastStatsMap] = useState<Record<number, any>>({});
  const [blastLogsMap, setBlastLogsMap] = useState<Record<number, any[]>>({});

  useEffect(() => {
    if (!user || (!isAdmin && !isSyao)) return;
    loadDashboard();
  }, [user, isAdmin, isSyao]);

  async function loadDashboard() {
    setLoading(true);
    try {
      const evRes = await api.getEvents();
      const evts = evRes.data || [];
      setEvents(evts);

      const statsMap: Record<number, any> = {};
      const logsMap: Record<number, any[]> = {};

      await Promise.all(
        evts.map(async (ev: any) => {
          try {
            const [statsRes, logsRes] = await Promise.all([
              api.getBlastStats(ev.id),
              api.getBlastLogs(ev.id),
            ]);
            if (statsRes.success) statsMap[ev.id] = statsRes.data;
            if (logsRes.success) logsMap[ev.id] = logsRes.data || [];
          } catch {}
        })
      );

      setBlastStatsMap(statsMap);
      setBlastLogsMap(logsMap);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const allStats = Object.values(blastStatsMap);
  const totalEmailSent = allStats.reduce((s, st) => s + (st?.total || 0), 0);
  const totalSuccess = allStats.reduce((s, st) => s + (st?.success || 0), 0);
  const totalFailed = allStats.reduce((s, st) => s + (st?.failed || 0), 0);
  const successRate = totalEmailSent > 0 ? Math.round((totalSuccess / totalEmailSent) * 100) : 0;

  const allLogs = Object.values(blastLogsMap).flat();
  const webNotifications = allLogs.filter((l: any) => (l.channel || "").toUpperCase() === "WEB" || (l.type || "").toUpperCase() === "WEB").length;
  const recentLogs = allLogs
    .sort((a: any, b: any) => new Date(b.sentAt || 0).getTime() - new Date(a.sentAt || 0).getTime())
    .slice(0, 20);

  if (!user || (!isAdmin && !isSyao)) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-emerald-800 flex items-center gap-2">
            <Bell className="w-7 h-7" /> Notification Dashboard
          </h1>
          <p className="text-emerald-600">Overview pengiriman notifikasi ke customer</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <span className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl shadow-lg p-5 border border-emerald-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Mail className="w-5 h-5 text-emerald-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-emerald-800">{totalEmailSent}</p>
                <p className="text-sm text-emerald-600 font-medium mt-1">Total Email Sent</p>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-5 border border-blue-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-blue-800">{totalSuccess}</p>
                <p className="text-sm text-blue-600 font-medium mt-1">Email Success</p>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-5 border border-purple-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                    <Globe className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-purple-800">{webNotifications}</p>
                <p className="text-sm text-purple-600 font-medium mt-1">Web Notifications</p>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-5 border border-red-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-red-800">{totalFailed}</p>
                <p className="text-sm text-red-600 font-medium mt-1">Failed Delivery</p>
              </div>
            </div>

            {/* Success Rate Bar */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" /> Overall Email Delivery Success Rate
                </h2>
                <span className="text-2xl font-bold text-emerald-700">{successRate}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4">
                <div
                  className="bg-emerald-500 h-4 rounded-full transition-all"
                  style={{ width: `${successRate}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-400">
                <span>{totalSuccess} delivered</span>
                <span>{totalFailed} failed</span>
              </div>
            </div>

            {/* Per-Event Breakdown */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" /> Per-Event Breakdown
              </h2>
              {events.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">Belum ada event</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-2 font-medium">Event</th>
                        <th className="pb-2 font-medium text-center">Email Sent</th>
                        <th className="pb-2 font-medium text-center">Success</th>
                        <th className="pb-2 font-medium text-center">Web</th>
                        <th className="pb-2 font-medium text-center">Failed</th>
                        <th className="pb-2 font-medium text-center">Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.map((ev: any) => {
                        const st = blastStatsMap[ev.id];
                        const logs = blastLogsMap[ev.id] || [];
                        const total = st?.total || 0;
                        const success = st?.success || 0;
                        const failed = st?.failed || 0;
                        const web = logs.filter((l: any) => (l.channel || "").toUpperCase() === "WEB").length;
                        const rate = total > 0 ? Math.round((success / total) * 100) : 0;
                        return (
                          <tr key={ev.id} className="border-b last:border-0 hover:bg-gray-50">
                            <td className="py-3">
                              <p className="font-medium text-gray-800">{ev.title}</p>
                              <p className="text-xs text-gray-400">{new Date(ev.eventDate).toLocaleDateString("id-ID")}</p>
                            </td>
                            <td className="py-3 text-center font-medium">{total}</td>
                            <td className="py-3 text-center font-bold text-green-700">{success}</td>
                            <td className="py-3 text-center font-bold text-purple-700">{web}</td>
                            <td className="py-3 text-center font-bold text-red-700">{failed}</td>
                            <td className="py-3 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${rate >= 90 ? "bg-green-100 text-green-700" : rate >= 50 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>
                                {rate}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Blast Activity Timeline */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-600" /> Recent Blast Activity
              </h2>
              {recentLogs.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">Belum ada aktivitas blast</p>
              ) : (
                <div className="space-y-3">
                  {recentLogs.map((log: any, idx: number) => {
                    const s = (log.status || "").toUpperCase();
                    const isOk = s === "SENT" || s === "SUCCESS" || s === "DELIVERED";
                    return (
                      <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl border ${isOk ? "bg-green-50 border-green-100" : s === "FAILED" || s === "ERROR" ? "bg-red-50 border-red-100" : "bg-yellow-50 border-yellow-100"}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isOk ? "bg-green-100" : s === "FAILED" ? "bg-red-100" : "bg-yellow-100"}`}>
                          {isOk ? <CheckCircle className="w-4 h-4 text-green-600" /> : s === "FAILED" ? <AlertTriangle className="w-4 h-4 text-red-600" /> : <Clock className="w-4 h-4 text-yellow-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{log.email || log.recipientEmail || "recipient"}</p>
                          <p className="text-xs text-gray-500 truncate">{log.name || log.recipientName || ""} — Event #{log.eventId || "-"}</p>
                        </div>
                        <div className="flex flex-col items-end flex-shrink-0">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isOk ? "bg-green-100 text-green-700" : s === "FAILED" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                            {s || "PENDING"}
                          </span>
                          <span className="text-[10px] text-gray-400 mt-1">
                            {log.sentAt ? new Date(log.sentAt).toLocaleString("id-ID") : "-"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Info notice for SYAO */}
            {isSyao && (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-3">
                <Bell className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-blue-800">Dashboard View</p>
                  <p className="text-xs text-blue-600 mt-1">
                    Ini adalah dashboard overview untuk SYAO. Data notifikasi individual customer tidak tersedia di halaman ini.
                    Hanya statistik pengiriman blast yang ditampilkan.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
