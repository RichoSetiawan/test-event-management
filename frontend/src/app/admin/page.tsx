"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Calendar, QrCode, LayoutDashboard, Bell, LogOut, Users,
  CreditCard, CheckCircle, Plus, MapPin, ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api";

export default function AdminPortal() {
  const { user, isAdmin, isSyao, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) router.push("/login");
    else if (!isAdmin && !isSyao) router.push("/customer");
    else loadData();
  }, [user, isAdmin, isSyao, router]);

  async function loadData() {
    try {
      const statsRes = isSyao && user?.assignedCity
        ? await api.getSyaoStats(user.assignedCity)
        : await api.getDashboardStats();
      setStats(statsRes.data);

      const eventsRes = isSyao && user?.assignedCity
        ? await api.getEventsByCity(user.assignedCity)
        : await api.getEvents();
      setEvents((eventsRes.data || []).slice(0, 5));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  if (!user || (!isAdmin && !isSyao)) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-emerald-800">
              {isSyao ? "Portal SYAO" : "Portal Admin"}
            </h1>
            <p className="text-emerald-600">
              Selamat datang, <span className="font-semibold">{user.fullName}</span>
              <span className="ml-2 inline-flex items-center gap-1 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                {user.role === "SUPER_ADMIN" ? "Super Admin" : user.role === "ADMIN" ? "Admin" : "SYAO"}
              </span>
            </p>
            {isSyao && user.assignedCity && (
              <p className="text-sm text-emerald-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5" /> Kota: {user.assignedCity}
              </p>
            )}
          </div>
          <button
            onClick={() => { logout(); router.push("/login"); }}
            className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse">
                  <div className="w-10 h-10 bg-gray-200 rounded-xl mb-3" />
                  <div className="h-8 bg-gray-200 rounded-lg w-20 mb-2" />
                  <div className="h-4 bg-gray-100 rounded w-24" />
                </div>
              ))}
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-32 mb-3" />
                  <div className="h-4 bg-gray-100 rounded w-full mb-2" />
                  <div className="h-4 bg-gray-100 rounded w-2/3" />
                </div>
              ))}
            </div>
          </div>
        ) : stats ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={<Calendar className="w-6 h-6" />}
                label="Total Event"
                value={stats.totalEvents}
                sub={`${stats.activeEvents || 0} aktif`}
                color="emerald"
              />
              <StatCard
                icon={<Calendar className="w-6 h-6 text-green-600" />}
                label="Event Aktif"
                value={stats.activeEvents}
                color="green"
              />
              <StatCard
                icon={<CreditCard className="w-6 h-6" />}
                label="Total Booking"
                value={stats.totalBookings}
                color="amber"
              />
              <StatCard
                icon={<Users className="w-6 h-6" />}
                label="Total Customer"
                value={stats.totalCustomers}
                color="blue"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <Link href="/admin/events" className="group">
                <div className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-emerald-50 group-hover:border-emerald-300 flex items-center gap-4">
                  <div className="bg-emerald-100 rounded-xl p-3">
                    <Calendar className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">Kelola Event</h3>
                    <p className="text-xs text-gray-500">Buat & kelola event</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-emerald-500 transition-colors" />
                </div>
              </Link>
              <Link href="/admin/bookings" className="group">
                <div className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-amber-50 group-hover:border-amber-300 flex items-center gap-4">
                  <div className="bg-amber-100 rounded-xl p-3">
                    <LayoutDashboard className="w-6 h-6 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">Booking</h3>
                    <p className="text-xs text-gray-500">Buat & monitoring booking</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-amber-500 transition-colors" />
                </div>
              </Link>
              <Link href="/admin/scanner" className="group">
                <div className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-blue-50 group-hover:border-blue-300 flex items-center gap-4">
                  <div className="bg-blue-100 rounded-xl p-3">
                    <QrCode className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">QR Scanner</h3>
                    <p className="text-xs text-gray-500">Scan presensi panitia</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 transition-colors" />
                </div>
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <Link href="/admin/events" className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-xl hover:bg-emerald-700 font-medium transition-colors">
                <Plus className="w-4 h-4" /> Buat Event
              </Link>
              <Link href="/admin/bookings" className="inline-flex items-center justify-center gap-2 bg-amber-600 text-white px-5 py-3 rounded-xl hover:bg-amber-700 font-medium transition-colors">
                <Plus className="w-4 h-4" /> Buat Booking
              </Link>
              <Link href="/admin/scanner" className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 font-medium transition-colors">
                <QrCode className="w-4 h-4" /> Scan QR
              </Link>
            </div>

            {events.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-600" /> Event Terbaru
                  </h2>
                  <Link href="/admin/events" className="text-sm text-emerald-600 hover:text-emerald-800 font-medium flex items-center gap-1">
                    Lihat Semua <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="space-y-3">
                  {events.map((ev: any) => (
                    <div key={ev.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                      {ev.imageUrl ? (
                        <img src={ev.imageUrl} alt={ev.title} className="w-12 h-12 rounded-lg object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-emerald-500" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{ev.title}</p>
                        <p className="text-xs text-gray-400">
                          {ev.location || "TBA"} - {new Date(ev.eventDate).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                        ev.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}>
                        {ev.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-center text-gray-400 py-12">Gagal memuat data dashboard</p>
        )}
      </div>
    </main>
  );
}

function StatCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode;
  label: string;
  value: number;
  sub?: string;
  color: string;
}) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    green: "bg-green-50 text-green-600 border-green-100",
  };
  return (
    <div className={`rounded-2xl p-5 border ${colors[color] || colors.blue}`}>
      <div className="mb-2">{icon}</div>
      <p className="text-3xl font-bold">{value ?? 0}</p>
      <p className="text-sm font-medium mt-1">{label}</p>
      {sub && <p className="text-xs opacity-70 mt-0.5">{sub}</p>}
    </div>
  );
}
