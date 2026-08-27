"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

interface Booking {
  id: number;
  customer: { id: number; fullName: string; email: string; city: string };
  event: { id: number; title: string; eventDate: string; location: string } | null;
  productType: string;
  nominalDp: number;
  adminFeeStatus: string;
  status: string;
  customerResponse: string;
  responseReason?: string;
  respondedAt?: string;
  notes?: string;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Menunggu", className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  SENT: { label: "Terkirim", className: "bg-blue-100 text-blue-800 border-blue-200" },
  ACCEPTED: { label: "Diterima", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  HOLD: { label: "Ditunda", className: "bg-orange-100 text-orange-800 border-orange-200" },
  CANCELLED: { label: "Dibatalkan", className: "bg-red-100 text-red-800 border-red-200" },
};

const productLabels: Record<string, string> = {
  UMROH: "Umroh",
  HAJI_REGULER: "Haji Reguler",
  HAJI_KHUSUS: "Haji Khusus",
  KEBERANGKATAN_HAJI: "Keberangkatan Haji",
};

export default function CustomerBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filter, setFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [modalAction, setModalAction] = useState("");
  const [holdReason, setHoldReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.id) {
      api.getBookingsByCustomer(user.id).then((res) => {
        if (res.success) setBookings(res.data || []);
        setLoading(false);
      });
    }
  }, [user?.id]);

  function openResponseModal(booking: Booking, action: string) {
    setSelectedBooking(booking);
    setModalAction(action);
    setHoldReason("");
    setModalOpen(true);
  }

  async function submitResponse() {
    if (!selectedBooking || !user) return;
    setSubmitting(true);
    try {
      const payload: { response: string; reason?: string } = { response: modalAction === "AMBIL" ? "AMBIL" : modalAction === "CANCEL" ? "CANCEL" : "OTHERS" };
      if (modalAction === "HOLD" && holdReason.trim()) {
        payload.reason = holdReason.trim();
      }
      const res = await api.respondToBooking(selectedBooking.id, payload, user.id);
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === selectedBooking.id
              ? { ...b, customerResponse: payload.response === "OTHERS" ? "HOLD" : payload.response, status: payload.response === "AMBIL" ? "ACCEPTED" : payload.response === "CANCEL" ? "CANCELLED" : "HOLD" }
              : b
          )
        );
        setModalOpen(false);
      }
    } catch (e) {
      console.error(e);
    }
    setSubmitting(false);
  }

  const filtered = filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Booking Saya</h1>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {["ALL", "PENDING", "SENT", "ACCEPTED", "HOLD", "CANCELLED"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
              filter === f ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f === "ALL" ? "Semua" : statusConfig[f]?.label || f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-lg">Belum ada booking</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => {
            const isExpanded = expandedId === booking.id;
            const st = statusConfig[booking.status] || statusConfig.PENDING;
            return (
              <div key={booking.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden transition-all hover:shadow-sm">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                  className="w-full p-4 flex items-center gap-4 text-left"
                >
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 text-emerald-600 font-bold text-sm">
                    {productLabels[booking.productType]?.substring(0, 3) || "BK"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{productLabels[booking.productType] || booking.productType}</p>
                    <p className="text-sm text-gray-500 truncate">{booking.event?.title || "Tanpa Event"}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${st.className}`}>{st.label}</span>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-gray-400">DP:</span> <span className="font-medium">Rp {(booking.nominalDp || 0).toLocaleString("id-ID")}</span></div>
                      <div><span className="text-gray-400">Admin Fee:</span> <span className="font-medium">{booking.adminFeeStatus || "BELUM"}</span></div>
                      <div><span className="text-gray-400">Event:</span> <span className="font-medium">{booking.event?.title || "-"}</span></div>
                      <div><span className="text-gray-400">Tanggal:</span> <span className="font-medium">{booking.event?.eventDate ? new Date(booking.event.eventDate).toLocaleDateString("id-ID") : "-"}</span></div>
                    </div>
                    {booking.notes && <p className="text-sm text-gray-500 italic">Catatan: {booking.notes}</p>}

                    {(booking.customerResponse === "PENDING" || booking.status === "SENT") && (
                      <div className="flex gap-2 pt-2">
                        <button onClick={() => openResponseModal(booking, "AMBIL")} className="flex-1 bg-emerald-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 transition">Ambil</button>
                        <button onClick={() => openResponseModal(booking, "HOLD")} className="flex-1 bg-yellow-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-yellow-600 transition">Tunda</button>
                        <button onClick={() => openResponseModal(booking, "CANCEL")} className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-600 transition">Tidak Jadi</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-gray-800">
              {modalAction === "AMBIL" ? "Konfirmasi Ambil" : modalAction === "CANCEL" ? "Konfirmasi Batal" : "Tunda Booking"}
            </h3>
            <p className="text-sm text-gray-500">
              Booking <strong>{productLabels[selectedBooking.productType]}</strong> untuk event <strong>{selectedBooking.event?.title}</strong>
            </p>
            {modalAction === "HOLD" && (
              <textarea
                value={holdReason}
                onChange={(e) => setHoldReason(e.target.value)}
                placeholder="Alasan penundaan..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                rows={3}
              />
            )}
            <div className="flex gap-3">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-2 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">Batal</button>
              <button
                onClick={submitResponse}
                disabled={submitting}
                className={`flex-1 py-2 rounded-xl text-white font-medium ${
                  modalAction === "AMBIL" ? "bg-emerald-500 hover:bg-emerald-600" :
                  modalAction === "CANCEL" ? "bg-red-500 hover:bg-red-600" :
                  "bg-yellow-500 hover:bg-yellow-600"
                } disabled:opacity-50`}
              >
                {submitting ? "Mengirim..." : "Konfirmasi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
