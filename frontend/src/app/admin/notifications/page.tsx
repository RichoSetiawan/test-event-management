"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, Check } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [customerId, setCustomerId] = useState("1");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (customerId) loadNotifications(); }, [customerId]);

  async function loadNotifications() {
    setLoading(true);
    try { const res = await api.getNotifications(Number(customerId)); setNotifications(res.data || []); } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  async function handleMarkRead(id: number) { await api.markAsRead(id); loadNotifications(); }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <h1 className="text-3xl font-bold text-purple-800 mb-8">Notifikasi Customer</h1>

        <div className="mb-6">
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="border rounded-xl px-4 py-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((id) => <option key={id} value={id}>Customer {id}</option>)}
          </select>
        </div>

        <div className="space-y-4">
          {loading ? <p>Loading...</p> : notifications.length === 0 ? <p>Tidak ada notifikasi</p> :
            notifications.map((n: any) => (
              <div key={n.id} className={`bg-white rounded-xl shadow-md p-4 border ${n.isRead ? "border-gray-100 opacity-60" : "border-purple-100"}`}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <Bell className="w-5 h-5 text-purple-500 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-800">{n.title}</h4>
                      <p className="text-sm text-gray-500">{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{n.createdAt}</p>
                    </div>
                  </div>
                  {!n.isRead && (
                    <button onClick={() => handleMarkRead(n.id)} className="text-purple-500 hover:text-purple-700 p-1"><Check className="w-5 h-5" /></button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>
    </main>
  );
}
