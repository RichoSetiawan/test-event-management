"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, QrCode } from "lucide-react";
import { api } from "@/lib/api";

const PRODUCTS = [
  { value: "UMROH", label: "Pembiayaan Umroh", dp: 5000000 },
  { value: "HAJI_REGULER", label: "Haji Reguler", dp: 25000000 },
  { value: "HAJI_KHUSUS", label: "Haji Khusus", dp: 50000000 },
  { value: "KEBERANGKATAN_HAJI", label: "Keberangkatan Haji", dp: 30000000 },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [qrBooking, setQrBooking] = useState<any>(null);
  const [formData, setFormData] = useState({ customerId: "", eventId: "", productType: "UMROH", nominalDp: "5000000", notes: "" });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const [b, c, e] = await Promise.all([api.getBookings(), api.getCustomers(), api.getEvents()]);
      setBookings(b.data || []);
      setCustomers(c.data || []);
      setEvents(e.data || []);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.createBooking({
        customerId: Number(formData.customerId),
        eventId: formData.eventId ? Number(formData.eventId) : null,
        productType: formData.productType,
        nominalDp: Number(formData.nominalDp),
        notes: formData.notes,
      }, "ADMIN");
      setShowForm(false);
      loadData();
    } catch (e) { alert("Gagal"); }
  }

  async function handleGenerateQR(bookingId: number, eventId: number, customerId: number) {
    try {
      const res = await api.generateQR(eventId, customerId);
      setQrBooking({ bookingId, token: res.data?.token });
    } catch (e) { alert("Gagal generate QR"); }
  }

  function handleProductChange(pt: string) {
    const p = PRODUCTS.find((x) => x.value === pt);
    setFormData({ ...formData, productType: pt, nominalDp: String(p?.dp || 0) });
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-amber-800">Booking Management</h1>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-xl hover:bg-amber-700">
            <Plus className="w-4 h-4" /> Buat Booking
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-amber-100">
            <h3 className="text-xl font-bold mb-4">Buat Booking untuk Customer</h3>
            <form onSubmit={handleCreateBooking} className="grid md:grid-cols-2 gap-4">
              <select value={formData.customerId} onChange={(e) => setFormData({ ...formData, customerId: e.target.value })} className="border rounded-xl px-4 py-3" required>
                <option value="">Pilih Customer</option>
                {customers.map((c: any) => <option key={c.id} value={c.id}>{c.fullName} ({c.city})</option>)}
              </select>
              <select value={formData.eventId} onChange={(e) => setFormData({ ...formData, eventId: e.target.value })} className="border rounded-xl px-4 py-3">
                <option value="">Pilih Event (opsional)</option>
                {events.map((ev: any) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
              </select>
              <select value={formData.productType} onChange={(e) => handleProductChange(e.target.value)} className="border rounded-xl px-4 py-3">
                {PRODUCTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
              <input type="number" value={formData.nominalDp} onChange={(e) => setFormData({ ...formData, nominalDp: e.target.value })} className="border rounded-xl px-4 py-3" />
              <input type="text" placeholder="Catatan" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="border rounded-xl px-4 py-3 md:col-span-2" />
              <div className="flex gap-3 md:col-span-2">
                <button type="submit" className="bg-amber-600 text-white px-6 py-2 rounded-xl hover:bg-amber-700">Kirim Booking</button>
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-xl">Batal</button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-amber-50 border-b">
                  <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Customer</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Produk</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">DP</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Admin Fee</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Response</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={8} className="p-4 text-center">Loading...</td></tr> :
                  bookings.map((b: any) => (
                    <tr key={b.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{b.id}</td>
                      <td className="px-4 py-3 text-sm font-medium">{b.customer?.fullName || "-"}</td>
                      <td className="px-4 py-3 text-sm">{b.productType}</td>
                      <td className="px-4 py-3 text-sm">Rp {Number(b.nominalDp).toLocaleString("id-ID")}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${b.adminFeeStatus === "SUDAH" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                          {b.adminFeeStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${b.status === "ACCEPTED" ? "bg-green-100 text-green-700" : b.status === "HOLD" ? "bg-orange-100 text-orange-700" : b.status === "CANCELLED" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${b.customerResponse === "AMBIL" ? "bg-green-100 text-green-700" : b.customerResponse === "HOLD" ? "bg-orange-100 text-orange-700" : b.customerResponse === "CANCEL" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"}`}>
                          {b.customerResponse}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {b.status === "SENT" && b.event && (
                          <button onClick={() => handleGenerateQR(b.id, b.event.id, b.customer.id)}
                            className="text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1">
                            <QrCode className="w-4 h-4" /> QR
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        </div>

        {qrBooking && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setQrBooking(null)}>
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-center mb-4">QR Code Presensi</h3>
              <div className="text-center">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrBooking.token || "")}`} alt="QR Code" className="mx-auto" />
                <p className="text-xs text-gray-400 mt-4 font-mono break-all">{qrBooking.token}</p>
                <p className="text-sm text-gray-500 mt-2">Customer scan QR ini untuk konfirmasi hadir</p>
                <button onClick={() => setQrBooking(null)} className="mt-4 bg-gray-200 px-6 py-2 rounded-xl">Tutup</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
