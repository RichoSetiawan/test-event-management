"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

interface Booking {
  id: number;
  customer: { id: number; fullName: string };
  event: { id: number; title: string; eventDate: string } | null;
  productType: string;
  nominalDp: number;
  status: string;
  customerResponse: string;
  createdAt: string;
}

interface Invitation {
  id: number;
  event: { id: number; title: string; eventDate: string; location: string };
  status: string;
  qrToken?: string;
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  SENT: "bg-blue-100 text-blue-800",
  ACCEPTED: "bg-emerald-100 text-emerald-800",
  HOLD: "bg-orange-100 text-orange-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const productLabels: Record<string, string> = {
  UMROH: "Umroh", HAJI_REGULER: "Haji Reguler", HAJI_KHUSUS: "Haji Khusus",
  KEBERANGKATAN_HAJI: "Keberangkatan Haji",
};

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    Promise.allSettled([
      api.getBookingsByCustomer(user.id),
      api.getInvitationsByCustomer(user.id),
      api.getUnreadCount(user.id),
    ]).then(([bRes, iRes, uRes]) => {
      if (bRes.status === "fulfilled" && bRes.value.success) setBookings(bRes.value.data || []);
      if (iRes.status === "fulfilled" && iRes.value.success) setInvitations(iRes.value.data || []);
      if (uRes.status === "fulfilled" && uRes.value.success) setUnreadCount(uRes.value.data || 0);
      setLoading(false);
    });
  }, [user?.id]);

  const activeBookings = bookings.filter((b) => b.status !== "CANCELLED").length;
  const pendingInvitations = invitations.filter((i) => i.status === "PENDING").length;

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Halo, {user?.fullName} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Selamat datang di portal Hajj & Umrah Travel</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Link href="/customer/bookings" className="bg-white rounded-xl border border-gray-200 p-4 text-center hover:shadow-md transition">
          <p className="text-2xl font-bold text-emerald-600">{activeBookings}</p>
          <p className="text-xs text-gray-500 mt-1">Booking Aktif</p>
        </Link>
        <Link href="/customer/invitations" className="bg-white rounded-xl border border-gray-200 p-4 text-center hover:shadow-md transition">
          <p className="text-2xl font-bold text-blue-600">{pendingInvitations}</p>
          <p className="text-xs text-gray-500 mt-1">Undangan Baru</p>
        </Link>
        <Link href="/customer/notifications" className="bg-white rounded-xl border border-gray-200 p-4 text-center hover:shadow-md transition">
          <p className="text-2xl font-bold text-orange-600">{unreadCount}</p>
          <p className="text-xs text-gray-500 mt-1">Notifikasi</p>
        </Link>
      </div>

      {bookings.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800">Booking Terbaru</h2>
            <Link href="/customer/bookings" className="text-sm text-emerald-600 hover:underline">Lihat Semua</Link>
          </div>
          <div className="space-y-2">
            {bookings.slice(0, 3).map((b) => (
              <Link key={b.id} href="/customer/bookings" className="block bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{productLabels[b.productType] || b.productType}</p>
                    <p className="text-sm text-gray-500">{b.event?.title || "Tanpa Event"} - Rp {(b.nominalDp || 0).toLocaleString("id-ID")}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[b.status] || "bg-gray-100 text-gray-600"}`}>
                    {b.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {invitations.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800">Undangan Terbaru</h2>
            <Link href="/customer/invitations" className="text-sm text-emerald-600 hover:underline">Lihat Semua</Link>
          </div>
          <div className="space-y-2">
            {invitations.slice(0, 3).map((inv) => (
              <Link key={inv.id} href="/customer/invitations" className="block bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{inv.event.title}</p>
                    <p className="text-sm text-gray-500">{inv.event.location} - {new Date(inv.event.eventDate).toLocaleDateString("id-ID")}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[inv.status] || "bg-gray-100 text-gray-600"}`}>
                    {inv.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
