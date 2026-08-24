"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, CreditCard, CheckCircle, XCircle, MoreHorizontal, MessageSquare } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const PRODUCTS: Record<string, string> = {
  UMROH: "Pembiayaan Umroh",
  HAJI_REGULER: "Haji Reguler",
  HAJI_KHUSUS: "Haji Khusus",
  KEBERANGKATAN_HAJI: "Keberangkatan Haji",
};

export default function CustomerBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOthers, setShowOthers] = useState<number | null>(null);
  const [reason, setReason] = useState("");

  useEffect(() => { if (user) loadBookings(); }, [user]);

  async function loadBookings() {
    setLoading(true);
    try { const res = await api.getBookingsByCustomer(user!.id); setBookings(res.data || []); } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  async function handleResponse(bookingId: number, response: string, responseReason?: string) {
    try {
      await api.respondToBooking(bookingId, { response, reason: responseReason || "" }, user!.id);
      setShowOthers(null);
      setReason("");
      loadBookings();
    } catch (e) { alert("Gagal memproses"); }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/customer" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <h1 className="text-3xl font-bold text-emerald-800 mb-8">Booking Saya</h1>

        <div className="space-y-4">
          {loading ? <p>Loading...</p> : bookings.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-md p-8 text-center">
              <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Belum ada booking</p>
            </div>
          ) : bookings.map((b: any) => (
            <div key={b.id} className="bg-white rounded-2xl shadow-md p-6 border border-emerald-50">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{PRODUCTS[b.productType] || b.productType}</h3>
                  <p className="text-sm text-gray-500">Event: {b.event?.title || "-"}</p>
                  <p className="text-sm text-gray-500">DP: Rp {Number(b.nominalDp).toLocaleString("id-ID")}</p>
                  {b.notes && <p className="text-xs text-gray-400 mt-1">Catatan: {b.notes}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${b.status === "ACCEPTED" ? "bg-green-100 text-green-700" : b.status === "HOLD" ? "bg-orange-100 text-orange-700" : b.status === "CANCELLED" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>{b.status}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${b.adminFeeStatus === "SUDAH" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>Admin: {b.adminFeeStatus}</span>
                </div>
              </div>

              {b.customerResponse === "PENDING" && b.status === "SENT" && (
                <div className="mt-4 border-t pt-4">
                  <p className="text-sm font-medium text-gray-600 mb-3">Pilih aksi booking:</p>
                  <div className="flex gap-3">
                    <button onClick={() => handleResponse(b.id, "AMBIL")}
                      className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl hover:bg-emerald-700 font-medium">
                      <CheckCircle className="w-4 h-4" /> Ambil
                    </button>
                    <button onClick={() => handleResponse(b.id, "CANCEL")}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white py-3 rounded-xl hover:bg-red-600 font-medium">
                      <XCircle className="w-4 h-4" /> Cancel
                    </button>
                    <button onClick={() => setShowOthers(b.id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 font-medium">
                      <MoreHorizontal className="w-4 h-4" /> Others
                    </button>
                  </div>
                </div>
              )}

              {b.customerResponse === "HOLD" && (
                <div className="mt-4 bg-orange-50 rounded-xl p-3 text-center">
                  <MessageSquare className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                  <p className="text-sm text-orange-700">Ditunda - Menunggu follow-up 5 hari</p>
                  {b.responseReason && <p className="text-xs text-orange-500 mt-1">Alasan: {b.responseReason}</p>}
                </div>
              )}
            </div>
          ))}
        </div>

        {showOthers && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowOthers(null)}>
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold mb-4">Alasan Tidak Proses Sekarang</h3>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Tulis alasan..." rows={4}
                className="w-full border rounded-xl px-4 py-3 mb-4" />
              <div className="flex gap-3">
                <button onClick={() => handleResponse(showOthers, "OTHERS", reason)} disabled={!reason.trim()}
                  className="flex-1 bg-orange-500 text-white py-2 rounded-xl hover:bg-orange-600 disabled:opacity-50">Kirim</button>
                <button onClick={() => setShowOthers(null)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl">Batal</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
