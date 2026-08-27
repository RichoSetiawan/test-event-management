"use client";

import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

interface Invitation {
  id: number;
  event: { id: number; title: string; eventDate: string; location: string; targetCity: string };
  customer: { id: number; fullName: string; email: string };
  status: string;
  qrToken?: string;
  invitedAt: string;
  respondedAt?: string;
}

const statusConfig: Record<string, { label: string; className: string; icon: string }> = {
  PENDING: { label: "Menunggu", className: "bg-yellow-100 text-yellow-800", icon: "⏳" },
  ACCEPTED: { label: "Diterima", className: "bg-emerald-100 text-emerald-800", icon: "✅" },
  CANCELLED: { label: "Dibatalkan", className: "bg-red-100 text-red-800", icon: "❌" },
  HOLD: { label: "Ditunda", className: "bg-orange-100 text-orange-800", icon: "⏸️" },
};

export default function CustomerInvitationsPage() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState<{ invitation: Invitation; action: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.id) {
      api.getInvitationsByCustomer(user.id).then((res) => {
        if (res.success) setInvitations(res.data || []);
        setLoading(false);
      });
    }
  }, [user?.id]);

  async function handleAction() {
    if (!actionModal) return;
    setSubmitting(true);
    try {
      const res = await api.respondToInvitation(actionModal.invitation.id, actionModal.action);
      if (res.success) {
        setInvitations((prev) =>
          prev.map((inv) =>
            inv.id === actionModal.invitation.id
              ? { ...inv, status: actionModal.action === "accept" ? "ACCEPTED" : "CANCELLED", qrToken: res.data?.qrToken }
              : inv
          )
        );
      }
    } catch (e) { console.error(e); }
    setSubmitting(false);
    setActionModal(null);
  }

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2].map((i) => <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Undangan Saya</h1>

      {invitations.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📨</p>
          <p className="text-lg">Belum ada undangan</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invitations.map((inv) => {
            const st = statusConfig[inv.status] || statusConfig.PENDING;
            return (
              <div key={inv.id} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{inv.event.title}</h3>
                    <p className="text-sm text-gray-500">{inv.event.location}</p>
                    <p className="text-sm text-gray-400">{new Date(inv.event.eventDate).toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${st.className}`}>
                    {st.icon} {st.label}
                  </span>
                </div>

                {inv.status === "ACCEPTED" && inv.qrToken && (
                  <div className="bg-emerald-50 rounded-xl p-4 text-center">
                    <p className="text-sm text-emerald-600 font-medium mb-2">QR Code Kehadiran Anda:</p>
                    <div className="inline-block bg-white p-3 rounded-xl border border-emerald-200">
                      <QRCodeCanvas value={inv.qrToken} size={180} level="M" />
                    </div>
                    <p className="font-mono text-xs font-bold text-emerald-800 bg-white px-4 py-2 rounded-lg border border-emerald-200 select-all mt-3">{inv.qrToken}</p>
                    <p className="text-xs text-emerald-500 mt-2">Tunjukkan QR ini ke SYAO/admin saat check-in di event</p>
                  </div>
                )}

                {inv.status === "PENDING" && (
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setActionModal({ invitation: inv, action: "accept" })}
                      className="flex-1 bg-emerald-500 text-white py-2.5 rounded-xl font-medium hover:bg-emerald-600 transition"
                    >
                      ✅ Terima
                    </button>
                    <button
                      onClick={() => setActionModal({ invitation: inv, action: "cancel" })}
                      className="flex-1 bg-red-50 text-red-600 py-2.5 rounded-xl font-medium border border-red-200 hover:bg-red-100 transition"
                    >
                      ❌ Tolak
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {actionModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center space-y-4">
            <p className="text-3xl">{actionModal.action === "accept" ? "✅" : "❌"}</p>
            <h3 className="font-bold text-lg text-gray-800">
              {actionModal.action === "accept" ? "Terima Undangan?" : "Tolak Undangan?"}
            </h3>
            <p className="text-sm text-gray-500">
              {actionModal.action === "accept"
                ? "Anda akan menerima QR token untuk check-in di event."
                : "Anda tidak akan hadir di event ini."}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setActionModal(null)} className="flex-1 py-2 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button
                onClick={handleAction}
                disabled={submitting}
                className={`flex-1 py-2 rounded-xl text-white font-medium ${
                  actionModal.action === "accept" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-red-500 hover:bg-red-600"
                } disabled:opacity-50`}
              >
                {submitting ? "..." : "Konfirmasi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
