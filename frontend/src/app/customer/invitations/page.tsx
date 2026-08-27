"use client";

import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { MapPin, CalendarDays, MessageSquareText, CheckCheck, X } from "lucide-react";

interface EventInfo {
  id: number;
  title: string;
  eventDate: string;
  location: string;
  targetCity: string;
  description?: string;
  image?: string;
}

interface Invitation {
  id: number;
  event: EventInfo;
  customer: { id: number; fullName: string; email: string };
  status: string;
  qrToken?: string;
  invitedAt: string;
  respondedAt?: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Menunggu Konfirmasi", className: "bg-amber-100 text-amber-800" },
  ACCEPTED: { label: "Diterima", className: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { label: "Dibatalkan", className: "bg-red-100 text-red-800" },
  HOLD: { label: "Ditunda", className: "bg-orange-100 text-orange-800" },
};

export default function CustomerInvitationsPage() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [attendedEventIds, setAttendedEventIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [qrInvitation, setQrInvitation] = useState<Invitation | null>(null);
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    Promise.all([api.getInvitationsByCustomer(user.id), api.getCustomerAttendance(user.id)])
      .then(([invRes, attRes]) => {
        if (invRes.success) setInvitations(invRes.data || []);
        const attSet = new Set<number>((attRes.data?.eventIds as number[]) || []);
        setAttendedEventIds(attSet);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user?.id]);

  const attendedIds = attendedEventIds;

  async function handleOpenQr(inv: Invitation) {
    if (attendedIds.has(inv.event.id)) return;
    if (inv.status === "PENDING") {
      setSubmittingId(inv.id);
      try {
        const res = await api.respondToInvitation(inv.id, "accept");
        if (res.success) {
          const updated = { ...inv, status: "ACCEPTED", qrToken: res.data?.qrToken || inv.qrToken };
          setInvitations((prev) => prev.map((i) => (i.id === inv.id ? updated : i)));
          setQrInvitation(updated);
        }
      } catch (e) {
        console.error(e);
        alert("Gagal menerima undangan");
      } finally {
        setSubmittingId(null);
      }
    } else {
      setQrInvitation(inv);
    }
  }

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-72 bg-gray-100 rounded-2xl animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Undangan Saya</h1>
        <p className="text-sm text-gray-500">Kelola undangan event dan lihat QR kehadiran Anda</p>
      </div>

      {invitations.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <MessageSquareText className="w-16 h-16 mx-auto mb-3 text-gray-300" />
          <p className="text-lg font-medium">Belum ada undangan event untuk Anda</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {invitations.map((inv) => {
            const st = statusConfig[inv.status] || statusConfig.PENDING;
            const attended = attendedIds.has(inv.event.id);
            const eventImage = inv.event.image ? `data:image/png;base64,${inv.event.image}` : null;
            const canShowQr = !attended && inv.status !== "CANCELLED" && inv.status !== "HOLD";

            return (
              <div
                key={inv.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-shadow flex flex-col"
              >
                <div className="relative h-44 bg-gradient-to-br from-emerald-100 to-green-200">
                  {eventImage ? (
                    <img src={eventImage} alt={inv.event.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <CalendarDays className="w-12 h-12 text-emerald-400" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold shadow ${st.className}`}>
                      {attended ? "Sudah Hadir" : st.label}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-gray-800 text-lg leading-snug">{inv.event.title}</h3>
                  <div className="mt-3 space-y-1.5 text-sm text-gray-500">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      {inv.event.location || "-"}
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      {new Date(inv.event.eventDate).toLocaleDateString("id-ID", {
                        weekday: "long", year: "numeric", month: "long", day: "numeric",
                      })}
                    </p>
                    {inv.event.description && (
                      <p className="line-clamp-2 text-gray-400 text-xs mt-2">{inv.event.description}</p>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 flex-1 flex items-end">
                    {attended ? (
                      <div className="w-full flex items-center justify-center gap-2 bg-green-50 text-green-700 py-3 rounded-xl font-medium">
                        <CheckCheck className="w-5 h-5" /> Anda telah hadir di event ini
                      </div>
                    ) : canShowQr ? (
                      <button
                        onClick={() => handleOpenQr(inv)}
                        disabled={submittingId === inv.id}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
                      >
                        {inv.status === "PENDING" ? "Terima & Lihat QR" : "Lihat QR Kehadiran"}
                      </button>
                    ) : (
                      <div className="w-full text-center text-sm text-gray-400 py-3">
                        {inv.status === "CANCELLED" ? "Undangan dibatalkan" : inv.status === "HOLD" ? "Undangan ditunda" : "—"}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {qrInvitation && (
        <QrModal invitation={qrInvitation} onClose={() => setQrInvitation(null)} />
      )}
    </div>
  );
}

function QrModal({ invitation, onClose }: { invitation: Invitation; onClose: () => void }) {
  const [regenning, setRegenning] = useState(false);
  const [token, setToken] = useState<string | null>(invitation.qrToken || null);

  async function handleRegenerate() {
    setRegenning(true);
    try {
      const res = await api.generateQR(invitation.event.id, invitation.customer.id);
      if (res.success) setToken(res.data?.token || null);
    } catch (e) {
      alert("Gagal membuat QR baru");
    } finally {
      setRegenning(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl p-6 w-full max-w-sm text-center space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-gray-800">QR Kehadiran</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-sm text-gray-600 font-medium">{invitation.event.title}</p>

        <div className="bg-white p-4 rounded-2xl border-2 border-emerald-200 inline-block">
          {token ? (
            <QRCodeCanvas value={token} size={220} level="M" />
          ) : (
            <div className="w-[220px] h-[220px] flex items-center justify-center text-gray-300">QR tidak tersedia</div>
          )}
        </div>

        <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          ⚠ QR ini hanya dapat digunakan SATU KALI. Setelah di-scan untuk check-in, token tidak dapat dipakai lagi.
        </p>

        <button
          onClick={handleRegenerate}
          disabled={regenning}
          className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
        >
          {regenning ? "Membuat..." : "Buat QR Baru"}
        </button>
        <button onClick={onClose} className="w-full py-2.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 font-medium transition-colors">
          Tutup
        </button>
      </div>
    </div>
  );
}
