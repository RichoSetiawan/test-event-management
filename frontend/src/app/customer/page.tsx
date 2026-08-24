"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bell, QrCode, CreditCard, LogOut } from "lucide-react";

export default function CustomerPortal() {
  const { user, isAdmin, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push("/login");
    else if (isAdmin) router.push("/admin");
  }, [user, isAdmin, router]);

  if (!user || isAdmin) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-amber-800">Portal Customer</h1>
            <p className="text-amber-600">Selamat datang, {user.fullName} ({user.city})</p>
          </div>
          <button onClick={() => { logout(); router.push("/login"); }}
            className="flex items-center gap-2 text-gray-500 hover:text-red-600">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-4xl">
          <Link href="/customer/notifications" className="group">
            <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-all border border-amber-50 group-hover:border-amber-300">
              <Bell className="w-10 h-10 text-amber-500 mb-4" />
              <h3 className="text-lg font-bold text-gray-800">Notifikasi</h3>
              <p className="text-sm text-gray-500 mt-2">Lihat undangan & notifikasi</p>
            </div>
          </Link>

          <Link href="/customer/bookings" className="group">
            <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-all border border-blue-50 group-hover:border-blue-300">
              <CreditCard className="w-10 h-10 text-blue-500 mb-4" />
              <h3 className="text-lg font-bold text-gray-800">Booking Saya</h3>
              <p className="text-sm text-gray-500 mt-2">Konfirmasi: Ambil / Cancel / Others</p>
            </div>
          </Link>

          <Link href="/customer/invitations" className="group">
            <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-all border border-emerald-50 group-hover:border-emerald-300">
              <QrCode className="w-10 h-10 text-emerald-500 mb-4" />
              <h3 className="text-lg font-bold text-gray-800">Undangan & QR</h3>
              <p className="text-sm text-gray-500 mt-2">Accept invite & QR ticket</p>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
