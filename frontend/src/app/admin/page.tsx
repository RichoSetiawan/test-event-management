"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Calendar, QrCode, LayoutDashboard, Bell, LogOut, Users, TrendingUp,
  TrendingDown, PauseCircle, CheckCircle, XCircle, Clock, MapPin,
  BarChart3, CreditCard, UserCheck, UserX,
} from "lucide-react";
import { api } from "@/lib/api";

export default function AdminPortal() {
  const { user, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) router.push("/login");
    else if (!isAdmin) router.push("/customer");
    else loadStats();
  }, [user, isAdmin, router]);

  async function loadStats() {
    try { const res = await api.getDashboardStats(); setStats(res.data); } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  if (!user || !isAdmin) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-emerald-800">Portal Admin</h1>
            <p className="text-emerald-600">Selamat datang, {user.fullName}</p>
          </div>
          <button onClick={() => { logout(); router.push("/login"); }}
            className="flex items-center gap-2 text-gray-500 hover:text-red-600">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>

        {/* Quick Navigation */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Link href="/admin/events" className="group">
            <div className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-emerald-50 group-hover:border-emerald-300">
              <Calendar className="w-8 h-8 text-emerald-500 mb-3" />
              <h3 className="text-base font-bold text-gray-800">Buat Event</h3>
              <p className="text-xs text-gray-500 mt-1">Blast notifikasi geotargeting</p>
            </div>
          </Link>
          <Link href="/admin/bookings" className="group">
            <div className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-amber-50 group-hover:border-amber-300">
              <LayoutDashboard className="w-8 h-8 text-amber-500 mb-3" />
              <h3 className="text-base font-bold text-gray-800">Booking</h3>
              <p className="text-xs text-gray-500 mt-1">Buat & monitoring booking</p>
            </div>
          </Link>
          <Link href="/admin/scanner" className="group">
            <div className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-blue-50 group-hover:border-blue-300">
              <QrCode className="w-8 h-8 text-blue-500 mb-3" />
              <h3 className="text-base font-bold text-gray-800">QR Scanner</h3>
              <p className="text-xs text-gray-500 mt-1">Scan presensi panitia</p>
            </div>
          </Link>
          <Link href="/admin/notifications" className="group">
            <div className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-purple-50 group-hover:border-purple-300">
              <Bell className="w-8 h-8 text-purple-500 mb-3" />
              <h3 className="text-base font-bold text-gray-800">Notifikasi</h3>
              <p className="text-xs text-gray-500 mt-1">Kelola blast notifikasi</p>
            </div>
          </Link>
        </div>

        {/* Dashboard Stats */}
        {loading ? (
          <div className="text-center py-12">
            <span className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
          </div>
        ) : stats ? (
          <>
            {/* Top Row Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard icon={<Users className="w-6 h-6" />} label="Total Customer" value={stats.totalCustomers} color="blue" />
              <StatCard icon={<Calendar className="w-6 h-6" />} label="Event Aktif" value={stats.activeEvents} sub={`${stats.totalEvents} total`} color="emerald" />
              <StatCard icon={<CreditCard className="w-6 h-6" />} label="Total Booking" value={stats.totalBookings} color="amber" />
              <StatCard icon={<CheckCircle className="w-6 h-6" />} label="Booking Diterima" value={stats.bookingByResponse?.AMBIL || 0} color="green" />
            </div>

            {/* Invitation Stats */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" /> Status Undangan
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-green-50 rounded-xl p-4 text-center border border-green-100">
                  <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-green-700">{stats.tertarik}</p>
                  <p className="text-xs text-green-600 font-medium">Tertarik (Accepted)</p>
                </div>
                <div className="bg-red-50 rounded-xl p-4 text-center border border-red-100">
                  <TrendingDown className="w-6 h-6 text-red-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-red-700">{stats.tidakTertarik}</p>
                  <p className="text-xs text-red-600 font-medium">Tidak Tertarik (Cancelled)</p>
                </div>
                <div className="bg-orange-50 rounded-xl p-4 text-center border border-orange-100">
                  <PauseCircle className="w-6 h-6 text-orange-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-orange-700">{stats.holdInvitation}</p>
                  <p className="text-xs text-orange-600 font-medium">Hold (Others)</p>
                </div>
                <div className="bg-yellow-50 rounded-xl p-4 text-center border border-yellow-100">
                  <Clock className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-yellow-700">{stats.pendingInvitation}</p>
                  <p className="text-xs text-yellow-600 font-medium">Pending</p>
                </div>
              </div>
            </div>

            {/* Booking & Customer Split */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-600" /> Status Booking
                </h2>
                <div className="space-y-3">
                  <BookingStatRow label="Diterima (AMBIL)" count={stats.bookingByResponse?.AMBIL || 0} total={stats.totalBookings} color="green" />
                  <BookingStatRow label="Dibatalkan (CANCEL)" count={stats.bookingByResponse?.CANCEL || 0} total={stats.totalBookings} color="red" />
                  <BookingStatRow label="Ditunda (OTHERS/HOLD)" count={stats.bookingByResponse?.OTHERS || 0} total={stats.totalBookings} color="orange" />
                  <BookingStatRow label="Menunggu Respon" count={stats.bookingByResponse?.PENDING || 0} total={stats.totalBookings} color="yellow" />
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" /> Customer
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                    <span className="flex items-center gap-2 text-sm text-green-700"><UserCheck className="w-4 h-4" /> Sudah Booking</span>
                    <span className="font-bold text-green-800">{stats.customersWithBooking}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                    <span className="flex items-center gap-2 text-sm text-red-700"><UserX className="w-4 h-4" /> Belum Booking</span>
                    <span className="font-bold text-red-800">{stats.customersWithoutBooking}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                    <span className="flex items-center gap-2 text-sm text-blue-700"><Users className="w-4 h-4" /> Repeat Order</span>
                    <span className="font-bold text-blue-800">{stats.repeatCustomers}</span>
                  </div>
                </div>

                {stats.customersByCity && Object.keys(stats.customersByCity).length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs font-semibold text-gray-500 mb-2">Per Kota:</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(stats.customersByCity).map(([city, count]) => (
                        <span key={city} className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-xs">
                          <MapPin className="w-3 h-3" /> {city}: {String(count)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Event Summaries */}
            {stats.eventSummaries && stats.eventSummaries.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-600" /> Ringkasan per Event
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-2 font-medium">Event</th>
                        <th className="pb-2 font-medium text-center">Status</th>
                        <th className="pb-2 font-medium text-center">Invite</th>
                        <th className="pb-2 font-medium text-center text-green-600">Tertarik</th>
                        <th className="pb-2 font-medium text-center text-orange-600">Hold</th>
                        <th className="pb-2 font-medium text-center text-red-600">Tolak</th>
                        <th className="pb-2 font-medium text-center">Pending</th>
                        <th className="pb-2 font-medium text-center">Booking</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.eventSummaries.map((ev: any) => (
                        <tr key={ev.id} className="border-b last:border-0">
                          <td className="py-3">
                            <p className="font-medium text-gray-800">{ev.title}</p>
                            <p className="text-xs text-gray-400">{ev.location} — {new Date(ev.eventDate).toLocaleDateString("id-ID")}</p>
                          </td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ev.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{ev.status}</span>
                          </td>
                          <td className="py-3 text-center font-medium">{ev.totalInvited}</td>
                          <td className="py-3 text-center font-bold text-green-700">{ev.accepted}</td>
                          <td className="py-3 text-center font-bold text-orange-700">{ev.hold}</td>
                          <td className="py-3 text-center font-bold text-red-700">{ev.cancelled}</td>
                          <td className="py-3 text-center font-bold text-yellow-700">{ev.pending}</td>
                          <td className="py-3 text-center font-bold text-blue-700">{ev.totalBookings}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-center text-gray-400 py-12">Gagal memuat data</p>
        )}
      </div>
    </main>
  );
}

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: number; sub?: string; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    green: "bg-green-50 text-green-600 border-green-100",
  };
  return (
    <div className={`rounded-2xl p-5 border ${colors[color] || colors.blue}`}>
      <div className="mb-2">{icon}</div>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm font-medium mt-1">{label}</p>
      {sub && <p className="text-xs opacity-70 mt-0.5">{sub}</p>}
    </div>
  );
}

function BookingStatRow({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const colors: Record<string, string> = { green: "bg-green-500", red: "bg-red-500", orange: "bg-orange-500", yellow: "bg-yellow-500" };
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-bold">{count} <span className="text-gray-400 font-normal">({pct}%)</span></span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className={`${colors[color] || "bg-gray-400"} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
