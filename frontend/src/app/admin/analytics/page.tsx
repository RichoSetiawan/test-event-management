"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import {
  ArrowLeft, TrendingUp, TrendingDown, BarChart3, Users, Calendar,
  Trophy, ChevronDown, Download,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function AnalyticsPage() {
  const { user, isAdmin } = useAuth();
  const [performance, setPerformance] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any>(null);
  const [trends, setTrends] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [eventPerf, setEventPerf] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [eventLoading, setEventLoading] = useState(false);

  useEffect(() => {
    if (!user || !isAdmin) return;
    loadAll();
  }, [user, isAdmin]);

  useEffect(() => {
    if (selectedEventId) loadEventPerf(Number(selectedEventId));
  }, [selectedEventId]);

  async function loadAll() {
    setLoading(true);
    try {
      const [perfRes, lbRes, trendsRes, evRes] = await Promise.all([
        api.getAnalyticsPerformance(),
        api.getAnalyticsLeaderboard(),
        api.getAnalyticsTrends(),
        api.getEvents(),
      ]);
      if (perfRes.success) setPerformance(perfRes.data);
      if (lbRes.success) setLeaderboard(lbRes.data);
      if (trendsRes.success) setTrends(trendsRes.data);
      if (evRes.success) setEvents(evRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function loadEventPerf(eventId: number) {
    setEventLoading(true);
    try {
      const res = await api.getEventPerformance(eventId);
      if (res.success) setEventPerf(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setEventLoading(false);
    }
  }

  if (!user || !isAdmin) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-emerald-800 flex items-center gap-2">
              <BarChart3 className="w-7 h-7" /> Analytics Dashboard
            </h1>
            <p className="text-emerald-600">Overview performa & tren</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <span className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Overview Stats */}
            {performance?.syaoPerformance && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <OverviewCard
                  label="Total Bookings"
                  value={performance.syaoPerformance.reduce((s: number, x: any) => s + (x.bookings || 0), 0)}
                  icon={<BarChart3 className="w-5 h-5" />}
                  color="emerald"
                  trend={12}
                />
                <OverviewCard
                  label="Total Attendance"
                  value={performance.syaoPerformance.reduce((s: number, x: any) => s + (x.attendance || 0), 0)}
                  icon={<Users className="w-5 h-5" />}
                  color="blue"
                  trend={8}
                />
                <OverviewCard
                  label="Active SYAOs"
                  value={performance.syaoPerformance.length}
                  icon={<Trophy className="w-5 h-5" />}
                  color="amber"
                />
                <OverviewCard
                  label="Total Events"
                  value={events.length}
                  icon={<Calendar className="w-5 h-5" />}
                  color="purple"
                />
              </div>
            )}

            {/* Performance Bar Chart */}
            {performance?.syaoPerformance && performance.syaoPerformance.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-600" /> SYAO Performance
                </h2>
                <div className="w-full h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performance.syaoPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="bookings" fill="#059669" radius={[4, 4, 0, 0]} name="Bookings" />
                      <Bar dataKey="attendance" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Attendance" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Leaderboards */}
            {leaderboard && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* SYAO Leaderboard */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-500" /> SYAO Leaderboard
                  </h2>
                  <div className="space-y-3">
                    {leaderboard.syaoLeaderboard?.map((item: any, idx: number) => (
                      <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl border ${idx === 0 ? "bg-amber-50 border-amber-200" : idx === 1 ? "bg-gray-50 border-gray-200" : idx === 2 ? "bg-orange-50 border-orange-200" : "bg-white border-gray-100"}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${idx === 0 ? "bg-amber-400 text-white" : idx === 1 ? "bg-gray-400 text-white" : idx === 2 ? "bg-orange-400 text-white" : "bg-emerald-100 text-emerald-700"}`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 truncate">{item.name}</p>
                          <div className="flex gap-4 text-xs text-gray-500">
                            <span>{item.bookings || 0} bookings</span>
                            <span>{item.attendance || 0} hadir</span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-lg font-bold text-emerald-700">{item.score || 0}</p>
                          <p className="text-[10px] text-gray-400">score</p>
                        </div>
                      </div>
                    ))}
                    {(!leaderboard.syaoLeaderboard || leaderboard.syaoLeaderboard.length === 0) && (
                      <p className="text-gray-400 text-sm text-center py-4">Belum ada data</p>
                    )}
                  </div>
                </div>

                {/* Event Leaderboard */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-500" /> Event Leaderboard
                  </h2>
                  <div className="space-y-3">
                    {leaderboard.eventLeaderboard?.map((item: any, idx: number) => (
                      <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl border ${idx === 0 ? "bg-blue-50 border-blue-200" : "bg-white border-gray-100"}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${idx === 0 ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-700"}`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 truncate">{item.name}</p>
                          <div className="flex gap-4 text-xs text-gray-500">
                            <span>{item.attendees || 0} attendees</span>
                            <span>{item.bookings || 0} bookings</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {(!leaderboard.eventLeaderboard || leaderboard.eventLeaderboard.length === 0) && (
                      <p className="text-gray-400 text-sm text-center py-4">Belum ada data</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Trends Line/Area Chart */}
            {trends && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" /> Monthly Trends
                </h2>
                <div className="w-full h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends.monthlyBookings?.map((b: any, i: number) => ({
                      month: b.month || b.label || `M${i + 1}`,
                      bookings: b.count || b.value || 0,
                      invitations: trends.monthlyInvitations?.[i]?.count || trends.monthlyInvitations?.[i]?.value || 0,
                    })) || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="bookings" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={2} name="Bookings" />
                      <Area type="monotone" dataKey="invitations" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} name="Invitations" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Event Performance Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" /> Event Performance Detail
              </h2>
              <div className="mb-4">
                <div className="relative">
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full md:w-80 border-2 rounded-xl px-4 py-3 appearance-none bg-white text-gray-800 font-medium focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="">-- Pilih Event --</option>
                    {events.map((ev: any) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} — {new Date(ev.eventDate).toLocaleDateString("id-ID")}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {eventLoading && (
                <div className="text-center py-8">
                  <span className="animate-spin w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
                </div>
              )}

              {eventPerf && !eventLoading && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-100">
                      <p className="text-2xl font-bold text-emerald-700">{eventPerf.totalInvited || 0}</p>
                      <p className="text-xs text-emerald-600 font-medium">Invitations Sent</p>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4 text-center border border-blue-100">
                      <p className="text-2xl font-bold text-blue-700">{eventPerf.accepted || 0}</p>
                      <p className="text-xs text-blue-600 font-medium">Accepted</p>
                    </div>
                    <div className="bg-amber-50 rounded-xl p-4 text-center border border-amber-100">
                      <p className="text-2xl font-bold text-amber-700">{eventPerf.totalBookings || 0}</p>
                      <p className="text-xs text-amber-600 font-medium">Bookings</p>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-4 text-center border border-purple-100">
                      <p className="text-2xl font-bold text-purple-700">{eventPerf.attendanceRate || 0}%</p>
                      <p className="text-xs text-purple-600 font-medium">Attendance Rate</p>
                    </div>
                  </div>

                  {eventPerf.breakdown && eventPerf.breakdown.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2 font-medium">SYAO</th>
                            <th className="pb-2 font-medium text-center">Sent</th>
                            <th className="pb-2 font-medium text-center">Accepted</th>
                            <th className="pb-2 font-medium text-center">Bookings</th>
                            <th className="pb-2 font-medium text-center">Rate</th>
                          </tr>
                        </thead>
                        <tbody>
                          {eventPerf.breakdown.map((row: any, idx: number) => (
                            <tr key={idx} className="border-b last:border-0">
                              <td className="py-3 font-medium text-gray-800">{row.syaoName || row.name}</td>
                              <td className="py-3 text-center">{row.sent || 0}</td>
                              <td className="py-3 text-center font-bold text-blue-700">{row.accepted || 0}</td>
                              <td className="py-3 text-center font-bold text-emerald-700">{row.bookings || 0}</td>
                              <td className="py-3 text-center">
                                <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-bold">{row.attendanceRate || 0}%</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {eventPerf.syaoPerformance && eventPerf.syaoPerformance.length > 0 && (
                    <div className="w-full h-64 mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={eventPerf.syaoPerformance}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="bookings" fill="#059669" radius={[4, 4, 0, 0]} name="Bookings" />
                          <Bar dataKey="attendance" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Attendance" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              )}

              {!selectedEventId && !eventLoading && (
                <p className="text-gray-400 text-sm text-center py-6">Pilih event untuk melihat detail performa</p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function OverviewCard({ label, value, icon, color, trend }: {
  label: string; value: number; icon: React.ReactNode; color: string; trend?: number;
}) {
  const colors: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
  };
  return (
    <div className={`rounded-2xl p-5 border ${colors[color] || colors.emerald}`}>
      <div className="flex items-center justify-between mb-2">
        {icon}
        {trend !== undefined && (
          <span className={`flex items-center gap-1 text-xs font-bold ${trend >= 0 ? "text-green-600" : "text-red-600"}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend >= 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm font-medium mt-1">{label}</p>
    </div>
  );
}
