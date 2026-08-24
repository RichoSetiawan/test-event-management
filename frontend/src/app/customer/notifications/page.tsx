"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, Check } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function CustomerNotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (user) loadNotifications(); }, [user]);

  async function loadNotifications() {
    setLoading(true);
    try { const res = await api.getNotifications(user!.id); setNotifications(res.data || []); } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  async function handleMarkRead(id: number) { await api.markAsRead(id); loadNotifications(); }

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/customer" className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <h1 className="text-3xl font-bold text-amber-800 mb-8">Pusat Notifikasi</h1>

        <div className="space-y-4">
          {loading ? <p>Loading...</p> : notifications.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-md p-8 text-center">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Belum ada notifikasi</p>
            </div>
          ) : notifications.map((n: any) => (
            <div key={n.id} className={`bg-white rounded-xl shadow-md p-5 border transition-all ${n.isRead ? "border-gray-100 opacity-70" : "border-amber-200 shadow-lg"}`}>
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <Bell className={`w-5 h-5 mt-1 ${n.type === "INVITATION" ? "text-blue-500" : n.type === "BOOKING" ? "text-emerald-500" : "text-orange-500"}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-gray-800">{n.title}</h4>
                      {!n.isRead && <span className="w-2 h-2 bg-amber-500 rounded-full" />}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-2">{n.createdAt}</p>
                  </div>
                </div>
                {!n.isRead && (
                  <button onClick={() => handleMarkRead(n.id)} className="text-amber-500 hover:text-amber-700 p-2 hover:bg-amber-50 rounded-lg">
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
