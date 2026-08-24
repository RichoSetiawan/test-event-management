"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, CheckCircle, XCircle, Clock, MoreHorizontal, Camera } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { QRCodeSVG } from "qrcode.react";

export default function CustomerInvitationsPage() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState<any>(null);

  useEffect(() => { if (user) loadInvitations(); }, [user]);

  async function loadInvitations() {
    setLoading(true);
    try { const res = await api.getInvitationsByCustomer(user!.id); setInvitations(res.data || []); } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  async function handleRespond(id: number, action: string) {
    try {
      await api.respondToInvitation(id, action);
      if (action === "ACCEPT") {
        const inv = invitations.find((i: any) => i.id === id);
        if (inv) {
          const qrRes = await api.generateQR(inv.event.id, user!.id);
          setShowQR({ ...inv, qrToken: qrRes.data?.token });
        }
      }
      loadInvitations();
    } catch (e) { alert("Gagal"); }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/customer" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <h1 className="text-3xl font-bold text-blue-800 mb-8">Undangan & QR Code</h1>

        <div className="grid md:grid-cols-2 gap-6">
          {loading ? <p>Loading...</p> : invitations.length === 0 ? <p>Belum ada undangan</p> :
            invitations.map((inv: any) => (
              <div key={inv.id} className="bg-white rounded-2xl shadow-md p-6 border border-blue-50">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{inv.event?.title}</h3>
                    <p className="text-sm text-gray-500">{inv.event?.description}</p>
                    <p className="text-xs text-gray-400 mt-1">📍 {inv.event?.location}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${inv.status === "ACCEPTED" ? "bg-green-100 text-green-700" : inv.status === "CANCELLED" ? "bg-red-100 text-red-700" : inv.status === "HOLD" ? "bg-orange-100 text-orange-700" : "bg-yellow-100 text-yellow-700"}`}>{inv.status}</span>
                </div>

                {inv.status === "PENDING" && (
                  <div className="flex gap-3 mt-4">
                    <button onClick={() => handleRespond(inv.id, "ACCEPT")} className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-2.5 rounded-xl hover:bg-emerald-700 font-medium">
                      <CheckCircle className="w-4 h-4" /> Accept
                    </button>
                    <button onClick={() => handleRespond(inv.id, "CANCEL")} className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white py-2.5 rounded-xl hover:bg-red-600 font-medium">
                      <XCircle className="w-4 h-4" /> Cancel
                    </button>
                    <button onClick={() => handleRespond(inv.id, "HOLD")} className="flex-1 flex items-center justify-center gap-2 bg-orange-500 text-white py-2.5 rounded-xl hover:bg-orange-600 font-medium">
                      <MoreHorizontal className="w-4 h-4" /> Others
                    </button>
                  </div>
                )}

                {inv.status === "ACCEPTED" && (
                  <div className="mt-4">
                    <button onClick={() => setShowQR(inv)} className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 font-medium">
                      Lihat QR Code
                    </button>
                    <div className="mt-3">
                      <p className="text-sm text-gray-500 mb-2">Atau scan dengan kamera:</p>
                      <button onClick={() => {
                        if (navigator.mediaDevices) {
                          navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
                            .then((stream) => alert("Kamera aktif! (Demo mode)"))
                            .catch(() => alert("Kamera tidak tersedia"));
                        }
                      }} className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-200 text-sm">
                        <Camera className="w-4 h-4" /> Buka Kamera
                      </button>
                    </div>
                  </div>
                )}

                {inv.status === "HOLD" && (
                  <div className="mt-4 bg-orange-50 rounded-xl p-3 text-center">
                    <Clock className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                    <p className="text-sm text-orange-700">Status HOLD - Menunggu scheduler 5 hari</p>
                  </div>
                )}
              </div>
            ))}
        </div>

        {showQR && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowQR(null)}>
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-center mb-2">QR Code Ticket</h3>
              <p className="text-sm text-gray-500 text-center mb-6">{showQR.event?.title}</p>
              <div className="text-center">
                <div className="bg-white p-4 inline-block rounded-xl border-2 border-dashed border-gray-200">
                  <QRCodeSVG value={showQR.qrToken || ""} size={200} level="H" includeMargin={true} />
                </div>
                <p className="text-xs text-gray-400 mt-4 font-mono break-all">Token: {showQR.qrToken}</p>
                <p className="text-sm text-gray-500 mt-2">Tunjukkan QR ini kepada panitia saat presensi</p>
                <button onClick={() => setShowQR(null)} className="mt-6 bg-gray-200 text-gray-700 px-6 py-2 rounded-xl">Tutup</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
