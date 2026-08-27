"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Shield, Users, Plane, Loader2 } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      switch (user.role) {
        case "SUPER_ADMIN":
          router.push("/admin/analytics");
          break;
        case "ADMIN":
        case "SYAO":
          router.push("/admin");
          break;
        case "CUSTOMER":
          router.push("/customer");
          break;
        default:
          break;
      }
    }
  }, [user, router]);

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/5 to-green-500/10" />
        <div className="relative max-w-6xl mx-auto px-4 py-20 sm:py-32">
          <div className="text-center mb-16">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-emerald-800 mb-6 leading-tight">
              Hajj & Umrah
              <br />
              <span className="text-emerald-600">Travel Management</span>
            </h1>
            <p className="text-lg sm:text-xl text-emerald-700/80 max-w-2xl mx-auto mb-10 leading-relaxed">
              Sistem manajemen event dan booking pembiayaan travel Haji/Umroh.
              Kelola acara, undangan, dan kehadiran dalam satu platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/login"
                className="bg-emerald-600 text-white px-8 py-3.5 rounded-xl hover:bg-emerald-700 font-semibold text-lg transition-colors shadow-lg shadow-emerald-600/25"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="bg-white text-emerald-700 px-8 py-3.5 rounded-xl hover:bg-emerald-50 font-semibold text-lg border border-emerald-200 transition-colors"
              >
                Register
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-lg border border-emerald-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Multi-Role System</h3>
              <p className="text-sm text-gray-600">Super Admin, Admin, SYAO, dan Customer dengan akses yang terkontrol</p>
            </div>
            <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-lg border border-emerald-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Event Management</h3>
              <p className="text-sm text-gray-600">Buat, kelola, dan pantau event travel dengan mudah</p>
            </div>
            <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-lg border border-emerald-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                <Plane className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">QR Scanner</h3>
              <p className="text-sm text-gray-600">Check-in kehadiran peserta dengan scan QR code</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
