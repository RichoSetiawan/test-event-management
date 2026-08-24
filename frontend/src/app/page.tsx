"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { user, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push(isAdmin ? "/admin" : "/customer");
    }
  }, [user, isAdmin, router]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100 flex items-center justify-center">
      <div className="text-center px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-emerald-800 mb-4">
          Hajj & Umrah Travel Management
        </h1>
        <p className="text-lg text-emerald-600 max-w-xl mx-auto mb-10">
          Sistem manajemen event dan booking pembiayaan travel Haji/Umroh
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/login" className="bg-emerald-600 text-white px-8 py-3 rounded-xl hover:bg-emerald-700 font-medium text-lg">
            Login
          </Link>
          <Link href="/register" className="bg-white text-emerald-700 px-8 py-3 rounded-xl hover:bg-emerald-50 font-medium text-lg border border-emerald-200">
            Register
          </Link>
        </div>
      </div>
    </main>
  );
}
