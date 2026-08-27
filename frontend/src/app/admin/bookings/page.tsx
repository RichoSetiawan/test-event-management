"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Plus, Search, Filter, X, ArrowUpDown, ChevronDown,
  Edit3, Save, User, CreditCard, FileText, CheckCircle, Upload,
  ImagePlus, ChevronRight, ChevronLeft, Eye, MessageCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import CitySelect from "@/components/CitySelect";
import { PRODUCTS, getProduct, formatRupiah } from "@/lib/products";

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "dp_high", label: "DP Tertinggi" },
  { value: "dp_low", label: "DP Terendah" },
];

const STEP_LABELS = ["Event", "Customer", "Produk", "Detail", "Review"];

export default function AdminBookingsPage() {
  const { user, isAdmin, isSyao } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editBooking, setEditBooking] = useState<any>(null);
  const [detailBooking, setDetailBooking] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterResponse, setFilterResponse] = useState("ALL");
  const [filterProduct, setFilterProduct] = useState("ALL");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!user) router.push("/login");
    else if (!isAdmin && !isSyao) router.push("/customer");
    else loadData();
  }, [user, isAdmin, isSyao, router]);

  async function loadData() {
    try {
      const [bRes, eRes] = await Promise.all([
        isSyao && user?.assignedCity ? api.getBookings() : api.getBookings(),
        isSyao && user?.assignedCity ? api.getEventsByCity(user.assignedCity) : api.getEvents(),
      ]);
      setBookings(bRes.data || []);
      setEvents(eRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const filteredBookings = useMemo(() => {
    let result = [...bookings];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((b) =>
        b.customer?.fullName?.toLowerCase().includes(q) ||
        b.customer?.email?.toLowerCase().includes(q) ||
        b.customer?.phone?.includes(q) ||
        String(b.id).includes(q) ||
        b.productType?.toLowerCase().includes(q) ||
        b.notes?.toLowerCase().includes(q)
      );
    }
    if (filterStatus !== "ALL") result = result.filter((b) => b.status === filterStatus);
    if (filterResponse !== "ALL") result = result.filter((b) => b.customerResponse === filterResponse);
    if (filterProduct !== "ALL") result = result.filter((b) => b.productType === filterProduct);
    switch (sortBy) {
      case "oldest": result.sort((a, b) => (a.id || 0) - (b.id || 0)); break;
      case "dp_high": result.sort((a, b) => (Number(b.nominalDp) || 0) - (Number(a.nominalDp) || 0)); break;
      case "dp_low": result.sort((a, b) => (Number(a.nominalDp) || 0) - (Number(b.nominalDp) || 0)); break;
      default: result.sort((a, b) => (b.id || 0) - (a.id || 0)); break;
    }
    return result;
  }, [bookings, search, sortBy, filterStatus, filterResponse, filterProduct]);

  const activeFilterCount = [filterStatus, filterResponse, filterProduct].filter((f) => f !== "ALL").length + (search ? 1 : 0);

  const stats = useMemo(() => ({
    total: filteredBookings.length,
    pending: filteredBookings.filter((b) => b.customerResponse === "PENDING").length,
    sent: filteredBookings.filter((b) => b.status === "SENT").length,
    accepted: filteredBookings.filter((b) => b.customerResponse === "AMBIL").length,
    hold: filteredBookings.filter((b) => b.customerResponse === "HOLD").length,
    cancelled: filteredBookings.filter((b) => b.customerResponse === "CANCEL").length,
  }), [filteredBookings]);

  function clearFilters() {
    setSearch("");
    setFilterStatus("ALL");
    setFilterResponse("ALL");
    setFilterProduct("ALL");
    setSortBy("newest");
  }

  async function handleUpdateStatus(id: number, status: string) {
    try {
      await api.updateBookingStatus(id, { status });
      loadData();
      if (detailBooking?.id === id) {
        setDetailBooking({ ...detailBooking, status });
      }
    } catch (e) {
      alert("Gagal update status");
    }
  }

  if (!user || (!isAdmin && !isSyao)) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-3xl font-bold text-emerald-800">Booking Management</h1>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" /> Buat Booking
          </button>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
          {[
            { label: "Total", value: stats.total, color: "text-blue-600" },
            { label: "Pending", value: stats.pending, color: "text-yellow-600" },
            { label: "Sent", value: stats.sent, color: "text-blue-600" },
            { label: "Ambil", value: stats.accepted, color: "text-green-600" },
            { label: "Hold", value: stats.hold, color: "text-orange-600" },
            { label: "Cancel", value: stats.cancelled, color: "text-red-600" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-3 text-center shadow border border-gray-100">
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-4 border border-emerald-100 mb-6">
          <div className="flex gap-3 items-center flex-wrap">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, email, HP, ID, produk..."
                className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white appearance-none pr-8 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ArrowUpDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                showFilters ? "bg-emerald-100 border-emerald-300 text-emerald-800" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Filter className="w-4 h-4" /> Filter
              {activeFilterCount > 0 && (
                <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{activeFilterCount}</span>
              )}
            </button>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                <X className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
          {showFilters && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
              <div>
                <label className="text-[10px] font-semibold text-gray-500 uppercase mb-1 block">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {["ALL", "PENDING", "SENT", "ACCEPTED", "HOLD", "CANCELLED"].map((s) => (
                    <option key={s} value={s}>{s === "ALL" ? "Semua Status" : s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-gray-500 uppercase mb-1 block">Response</label>
                <select
                  value={filterResponse}
                  onChange={(e) => setFilterResponse(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {["ALL", "PENDING", "AMBIL", "CANCEL", "HOLD"].map((r) => (
                    <option key={r} value={r}>{r === "ALL" ? "Semua Response" : r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-gray-500 uppercase mb-1 block">Produk</label>
                <select
                  value={filterProduct}
                  onChange={(e) => setFilterProduct(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="ALL">Semua Produk</option>
                  {PRODUCTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="hidden md:block bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-emerald-50 border-b border-emerald-100">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-800">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-800">Customer</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-800">Produk</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-800">DP</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-800">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-800">Response</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-800">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      {[...Array(7)].map((_, j) => (
                        <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse w-16" /></td>
                      ))}
                    </tr>
                  ))
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-gray-400">
                      {bookings.length === 0 ? "Belum ada booking" : "Tidak ada data yang cocok"}
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => setDetailBooking(b)}>
                      <td className="px-4 py-3 text-sm text-gray-500">#{b.id}</td>
                      <td className="px-4 py-3 text-sm">
                        <p className="font-medium text-gray-800">{b.customer?.fullName || "-"}</p>
                        {b.customer?.phone && <p className="text-xs text-gray-400">{b.customer.phone}</p>}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-medium">
                          {PRODUCTS.find((p) => p.value === b.productType)?.label || b.productType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">Rp {Number(b.nominalDp || 0).toLocaleString("id-ID")}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                          b.status === "ACCEPTED" ? "bg-green-100 text-green-700" :
                          b.status === "SENT" ? "bg-blue-100 text-blue-700" :
                          b.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                          b.status === "HOLD" ? "bg-orange-100 text-orange-700" :
                          "bg-yellow-100 text-yellow-700"
                        }`}>{b.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                          b.customerResponse === "AMBIL" ? "bg-green-100 text-green-700" :
                          b.customerResponse === "CANCEL" ? "bg-red-100 text-red-700" :
                          b.customerResponse === "HOLD" ? "bg-orange-100 text-orange-700" :
                          "bg-gray-100 text-gray-500"
                        }`}>{b.customerResponse || "PENDING"}</span>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setDetailBooking(b)}
                            className="text-emerald-600 hover:text-emerald-800 p-1.5 rounded-lg hover:bg-emerald-50 transition-colors"
                            title="Detail"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditBooking(b)}
                            className="text-amber-600 hover:text-amber-800 p-1.5 rounded-lg hover:bg-amber-50 transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="md:hidden space-y-3">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 shadow border border-gray-100 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-32 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-48 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-24" />
              </div>
            ))
          ) : filteredBookings.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center text-gray-400 shadow border border-gray-100">
              {bookings.length === 0 ? "Belum ada booking" : "Tidak ada data yang cocok"}
            </div>
          ) : (
            filteredBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-xl p-4 shadow border border-gray-100 hover:border-emerald-200 transition-colors cursor-pointer"
                onClick={() => setDetailBooking(b)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">#{b.id} - {b.customer?.fullName || "-"}</p>
                    <p className="text-xs text-gray-400">{b.customer?.phone || ""} {b.customer?.city ? `- ${b.customer.city}` : ""}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <span className={`px-2 py-0.5 text-[10px] rounded-full font-medium ${
                      b.status === "SENT" ? "bg-blue-100 text-blue-700" :
                      b.status === "ACCEPTED" ? "bg-green-100 text-green-700" :
                      b.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>{b.status}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm font-medium text-emerald-700">
                    {PRODUCTS.find((p) => p.value === b.productType)?.label || b.productType}
                  </span>
                  <span className="text-sm font-bold text-gray-700">Rp {Number(b.nominalDp || 0).toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className={`px-2 py-0.5 text-[10px] rounded-full font-medium ${
                    b.customerResponse === "AMBIL" ? "bg-green-100 text-green-700" :
                    b.customerResponse === "CANCEL" ? "bg-red-100 text-red-700" :
                    b.customerResponse === "HOLD" ? "bg-orange-100 text-orange-700" :
                    "bg-gray-100 text-gray-500"
                  }`}>{b.customerResponse || "PENDING"}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditBooking(b); }}
                    className="text-amber-600 hover:text-amber-800 p-1 rounded-lg hover:bg-amber-50"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showCreate && (
        <CreateBookingModal
          events={events}
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); loadData(); }}
        />
      )}

      {editBooking && (
        <EditBookingModal
          booking={editBooking}
          events={events}
          onClose={() => setEditBooking(null)}
          onUpdated={() => { setEditBooking(null); loadData(); }}
        />
      )}

      {detailBooking && (
        <BookingDetailModal
          booking={detailBooking}
          onClose={() => setDetailBooking(null)}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </main>
  );
}

function CreateBookingModal({ events, onClose, onCreated }: { events: any[]; onClose: () => void; onCreated: () => void }) {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [eventId, setEventId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  const [newCustomer, setNewCustomer] = useState({
    fullName: "", email: "", phone: "", city: "", address: "", gender: "LAKI_LAKI",
  });
  const [ktpFile, setKtpFile] = useState<File | null>(null);

  const [productType, setProductType] = useState("UMROH");
  const [nominalDp, setNominalDp] = useState("5000000");
  const [plafonPembiayaan, setPlafonPembiayaan] = useState("40000000");
  const [tenorPengajuan, setTenorPengajuan] = useState("");
  const [adminFeeStatus, setAdminFeeStatus] = useState("BELUM");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (searchQuery.trim().length < 2) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.searchCustomers(searchQuery);
        setSearchResults(res.data || []);
      } catch { setSearchResults([]); }
      finally { setSearching(false); }
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  function handleProductChange(pt: string) {
    const p = getProduct(pt);
    setProductType(pt);
    setNominalDp(p?.dpRequired ? "5000000" : "");
    setPlafonPembiayaan(String(p?.maxPlafon || 40000000));
    setTenorPengajuan("");
  }

  function selectCustomer(c: any) {
    setSelectedCustomer(c);
    setNewCustomer({
      fullName: c.fullName || "",
      email: c.email || "",
      phone: c.phone || "",
      city: c.city || "",
      address: c.address || "",
      gender: c.gender || "LAKI_LAKI",
    });
    setStep(3);
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      if (selectedCustomer) {
        await api.createBooking({
          customerId: selectedCustomer.id,
          eventId: eventId,
          productType,
          nominalDp: nominalDp ? Number(nominalDp) : 0,
          plafonPembiayaan: plafonPembiayaan ? Number(plafonPembiayaan) : null,
          tenorPengajuan: tenorPengajuan ? Number(tenorPengajuan) : null,
          adminFeeStatus,
          notes,
        });
      } else {
        const fd = new FormData();
        fd.append("fullName", newCustomer.fullName);
        fd.append("email", newCustomer.email);
        fd.append("phone", newCustomer.phone);
        fd.append("city", newCustomer.city);
        fd.append("address", newCustomer.address);
        fd.append("gender", newCustomer.gender);
        if (eventId) fd.append("eventId", String(eventId));
        fd.append("productType", productType);
        fd.append("nominalDp", nominalDp || "0");
        if (plafonPembiayaan) fd.append("plafonPembiayaan", plafonPembiayaan);
        if (tenorPengajuan) fd.append("tenorPengajuan", tenorPengajuan);
        fd.append("adminFeeStatus", adminFeeStatus);
        fd.append("notes", notes);
        if (ktpFile) fd.append("ktpPhoto", ktpFile);
        await api.createBookingWithCustomer(fd);
      }
      onCreated();
    } catch (e) {
      alert("Gagal membuat booking");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedEvent = events.find((e) => e.id === eventId);
  const product = getProduct(productType);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl z-10">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xl font-bold text-emerald-800">Buat Booking Baru</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-1">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="flex items-center gap-1 flex-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  i + 1 < step ? "bg-emerald-600 text-white" :
                  i + 1 === step ? "bg-emerald-600 text-white" :
                  "bg-gray-100 text-gray-400"
                }`}>
                  {i + 1 < step ? "✓" : i + 1}
                </div>
                {i < STEP_LABELS.length - 1 && (
                  <div className={`h-0.5 flex-1 rounded ${i + 1 < step ? "bg-emerald-600" : "bg-gray-200"}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {STEP_LABELS.map((label, i) => (
              <span key={i} className={`text-[10px] font-medium ${i + 1 === step ? "text-emerald-600" : "text-gray-400"}`}>{label}</span>
            ))}
          </div>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <h4 className="font-bold text-gray-800">Pilih Event</h4>
              <select
                value={eventId || ""}
                onChange={(e) => setEventId(e.target.value ? Number(e.target.value) : null)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">-- Pilih Event (opsional) --</option>
                {events.filter((e) => e.status === "ACTIVE").map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.title} - {new Date(ev.eventDate).toLocaleDateString("id-ID")}</option>
                ))}
              </select>
              {selectedEvent && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <p className="font-medium text-emerald-800">{selectedEvent.title}</p>
                  <p className="text-sm text-emerald-600">{selectedEvent.location} - {new Date(selectedEvent.eventDate).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h4 className="font-bold text-gray-800">Cari Customer</h4>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ketik nama, email, atau nomor HP..."
                  className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  autoFocus
                />
                {searching && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full" />
                )}
              </div>
              {searchResults.length > 0 && (
                <div className="border border-gray-200 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                  {searchResults.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => selectCustomer(c)}
                      className="w-full text-left px-4 py-3 hover:bg-emerald-50 border-b border-gray-50 last:border-0 transition-colors"
                    >
                      <p className="font-medium text-gray-800">{c.fullName}</p>
                      <p className="text-xs text-gray-400">{c.email} {c.phone ? `- ${c.phone}` : ""} {c.city ? `- ${c.city}` : ""}</p>
                    </button>
                  ))}
                </div>
              )}
              {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                <div className="text-center py-4">
                  <p className="text-gray-400 text-sm mb-3">Customer tidak ditemukan</p>
                  <button
                    onClick={() => { setNewCustomer({ ...newCustomer, email: searchQuery.includes("@") ? searchQuery : "" }); setStep(2.5); }}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors"
                  >
                    Buat Customer Baru
                  </button>
                </div>
              )}
              {searchQuery.length < 2 && (
                <button
                  onClick={() => setStep(2.5)}
                  className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 text-gray-400 hover:border-emerald-300 hover:text-emerald-600 transition-colors text-sm"
                >
                  + Buat Customer Baru
                </button>
              )}
            </div>
          )}

          {step === 2.5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-800">Data Customer Baru</h4>
                <button onClick={() => setStep(2)} className="text-sm text-emerald-600 hover:text-emerald-800">← Kembali cari</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
                  <input type="text" value={newCustomer.fullName} onChange={(e) => setNewCustomer({ ...newCustomer, fullName: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input type="email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nomor HP *</label>
                  <input type="tel" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select value={newCustomer.gender} onChange={(e) => setNewCustomer({ ...newCustomer, gender: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="LAKI_LAKI">Laki-laki</option>
                    <option value="PEREMPUAN">Perempuan</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kota</label>
                  <CitySelect value={newCustomer.city} onChange={(city) => setNewCustomer({ ...newCustomer, city })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                  <input type="text" value={newCustomer.address} onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Foto KTP</label>
                  <KtpDropzone file={ktpFile} onChange={setKtpFile} />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h4 className="font-bold text-gray-800">Pilih Produk</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRODUCTS.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => handleProductChange(p.value)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      productType === p.value
                        ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500"
                        : "border-gray-200 hover:border-emerald-300"
                    }`}
                  >
                    <p className="font-bold text-gray-800">{p.label}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {p.dpRequired
                        ? `DP wajib · Plafon ${formatRupiah(p.maxPlafon)}`
                        : `DP opsional · Plafon ${formatRupiah(p.maxPlafon)}`}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">Tenor maksimal {p.maxTenor} tahun</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h4 className="font-bold text-gray-800">Detail Booking</h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nominal DP {product?.dpRequired ? "(wajib)" : "(opsional)"}
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
                  <input
                    type="number"
                    value={nominalDp}
                    onChange={(e) => setNominalDp(e.target.value)}
                    placeholder={product?.dpRequired ? "" : "0 (kosongkan jika tidak ada)"}
                    className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Maksimal {formatRupiah(product?.maxPlafon)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plafon Pembiayaan</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
                  <input
                    type="number"
                    value={plafonPembiayaan}
                    onChange={(e) => setPlafonPembiayaan(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Maksimal {formatRupiah(product?.maxPlafon)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tenor Pengajuan (tahun)</label>
                <input
                  type="number"
                  value={tenorPengajuan}
                  onChange={(e) => setTenorPengajuan(e.target.value)}
                  placeholder={`1 - ${product?.maxTenor} tahun`}
                  min={1}
                  max={product?.maxTenor}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-xs text-gray-400 mt-1">Maksimal {product?.maxTenor} tahun</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Admin Fee</label>
                <select
                  value={adminFeeStatus}
                  onChange={(e) => setAdminFeeStatus(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="BELUM">Belum Bayar</option>
                  <option value="SUDAH">Sudah Bayar</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  rows={3}
                  placeholder="Catatan tambahan..."
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h4 className="font-bold text-gray-800">Review Booking</h4>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                {selectedEvent && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Event</span>
                    <span className="font-medium text-gray-800">{selectedEvent.title}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Customer</span>
                  <span className="font-medium text-gray-800">
                    {selectedCustomer?.fullName || newCustomer.fullName || "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Email</span>
                  <span className="font-medium text-gray-800">
                    {selectedCustomer?.email || newCustomer.email || "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">HP</span>
                  <span className="font-medium text-gray-800">
                    {selectedCustomer?.phone || newCustomer.phone || "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Kota</span>
                  <span className="font-medium text-gray-800">
                    {selectedCustomer?.city || newCustomer.city || "-"}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between text-sm">
                  <span className="text-gray-500">Produk</span>
                  <span className="font-medium text-emerald-700">{product?.label}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Nominal DP</span>
                  <span className="font-bold text-gray-800">{nominalDp ? formatRupiah(Number(nominalDp)) : "Rp 0"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Plafon Pembiayaan</span>
                  <span className="font-bold text-gray-800">{formatRupiah(Number(plafonPembiayaan || 0))}</span>
                </div>
                {tenorPengajuan && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tenor Pengajuan</span>
                    <span className="font-bold text-gray-800">{tenorPengajuan} tahun</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Admin Fee</span>
                  <span className={`font-medium ${adminFeeStatus === "SUDAH" ? "text-green-600" : "text-red-600"}`}>
                    {adminFeeStatus}
                  </span>
                </div>
                {notes && (
                  <div className="border-t border-gray-200 pt-3">
                    <p className="text-gray-500 text-sm">Catatan:</p>
                    <p className="text-sm text-gray-700">{notes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
            {step > 1 ? (
              <button
                onClick={() => setStep(step === 2.5 ? 2 : Math.floor(step) - 1)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors text-sm font-medium"
              >
                <ChevronLeft className="w-4 h-4" /> Kembali
              </button>
            ) : <div />}
            {step < 5 ? (
              <button
                onClick={() => {
                  if (step === 2 && !selectedCustomer) return;
                  if (step === 2.5 && !newCustomer.fullName) return;
                  if (step === 2.5) setStep(3);
                  else setStep(step + 1);
                }}
                disabled={(step === 2 && !selectedCustomer) || (step === 2.5 && !newCustomer.fullName)}
                className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Selanjutnya <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-50"
              >
                {submitting ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <CheckCircle className="w-4 h-4" />}
                {submitting ? "Membuat..." : "Submit Booking"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EditBookingModal({ booking, events, onClose, onUpdated }: { booking: any; events: any[]; onClose: () => void; onUpdated: () => void }) {
  const [form, setForm] = useState({
    eventId: String(booking.event?.id || ""),
    productType: booking.productType || "UMROH",
    nominalDp: String(booking.nominalDp || 0),
    plafonPembiayaan: String(booking.plafonPembiayaan || getProduct(booking.productType)?.maxPlafon || 40000000),
    tenorPengajuan: booking.tenorPengajuan ? String(booking.tenorPengajuan) : "",
    adminFeeStatus: booking.adminFeeStatus || "BELUM",
    status: booking.status || "PENDING",
    notes: booking.notes || "",
  });
  const [saving, setSaving] = useState(false);

  function handleProductChange(pt: string) {
    const p = getProduct(pt);
    setForm({ ...form, productType: pt, nominalDp: p?.dpRequired ? String(booking.nominalDp || 5000000) : "", plafonPembiayaan: String(p?.maxPlafon || 40000000), tenorPengajuan: "" });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateBooking(booking.id, {
        eventId: form.eventId ? Number(form.eventId) : null,
        productType: form.productType,
        nominalDp: form.nominalDp ? Number(form.nominalDp) : 0,
        plafonPembiayaan: form.plafonPembiayaan ? Number(form.plafonPembiayaan) : null,
        tenorPengajuan: form.tenorPengajuan ? Number(form.tenorPengajuan) : null,
        adminFeeStatus: form.adminFeeStatus,
        status: form.status,
        notes: form.notes,
      });
      onUpdated();
    } catch (e) {
      alert("Gagal update booking");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-2xl">
          <h3 className="text-xl font-bold text-amber-800 flex items-center gap-2">
            <Edit3 className="w-5 h-5" /> Edit Booking #{booking.id}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event</label>
            <select
              value={form.eventId}
              onChange={(e) => setForm({ ...form, eventId: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">Tanpa Event</option>
              {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Produk</label>
            <select
              value={form.productType}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {PRODUCTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nominal DP {getProduct(form.productType)?.dpRequired ? "(wajib)" : "(opsional)"}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
              <input
                type="number"
                value={form.nominalDp}
                onChange={(e) => setForm({ ...form, nominalDp: e.target.value })}
                className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Plafon Pembiayaan</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
              <input
                type="number"
                value={form.plafonPembiayaan}
                onChange={(e) => setForm({ ...form, plafonPembiayaan: e.target.value })}
                className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tenor Pengajuan (tahun)</label>
              <input
                type="number"
                value={form.tenorPengajuan}
                onChange={(e) => setForm({ ...form, tenorPengajuan: e.target.value })}
                min={1}
                max={getProduct(form.productType)?.maxTenor}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Admin Fee</label>
              <select
                value={form.adminFeeStatus}
                onChange={(e) => setForm({ ...form, adminFeeStatus: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="BELUM">Belum</option>
                <option value="SUDAH">Sudah</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {["PENDING", "SENT", "ACCEPTED", "HOLD", "CANCELLED"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              rows={3}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-amber-600 text-white px-6 py-3 rounded-xl hover:bg-amber-700 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save className="w-4 h-4" />}
              {saving ? "Menyimpan..." : "Update Booking"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium transition-colors"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BookingDetailModal({ booking, onClose, onUpdateStatus }: { booking: any; onClose: () => void; onUpdateStatus: (id: number, status: string) => void }) {
  const product = getProduct(booking.productType);
  const [waSending, setWaSending] = useState(false);
  const [waLink, setWaLink] = useState<string | null>(null);

  async function handleSendWA() {
    setWaSending(true);
    try {
      const res = await api.sendBookingWA(booking.id);
      const link = res.data?.waLink;
      if (link) {
        window.open(link, "_blank");
        setWaLink(link);
      } else {
        alert("Customer tidak memiliki nomor HP");
      }
    } catch (e) {
      alert("Gagal membuat link WhatsApp");
    } finally {
      setWaSending(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-2xl">
          <h3 className="text-xl font-bold text-emerald-800">Booking #{booking.id}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <span className={`px-3 py-1 text-sm rounded-full font-medium ${
              booking.status === "SENT" ? "bg-blue-100 text-blue-700" :
              booking.status === "ACCEPTED" ? "bg-green-100 text-green-700" :
              booking.status === "CANCELLED" ? "bg-red-100 text-red-700" :
              booking.status === "HOLD" ? "bg-orange-100 text-orange-700" :
              "bg-yellow-100 text-yellow-700"
            }`}>{booking.status}</span>
            <span className={`px-3 py-1 text-sm rounded-full font-medium ${
              booking.customerResponse === "AMBIL" ? "bg-green-100 text-green-700" :
              booking.customerResponse === "CANCEL" ? "bg-red-100 text-red-700" :
              booking.customerResponse === "HOLD" ? "bg-orange-100 text-orange-700" :
              "bg-gray-100 text-gray-500"
            }`}>{booking.customerResponse || "PENDING"}</span>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <User className="w-4 h-4" /> Customer
            </h4>
            <div className="space-y-1 text-sm">
              <p><span className="text-gray-500">Nama:</span> <span className="font-medium">{booking.customer?.fullName || "-"}</span></p>
              <p><span className="text-gray-500">Email:</span> <span className="font-medium">{booking.customer?.email || "-"}</span></p>
              <p><span className="text-gray-500">HP:</span> <span className="font-medium">{booking.customer?.phone || "-"}</span></p>
              <p><span className="text-gray-500">Kota:</span> <span className="font-medium">{booking.customer?.city || "-"}</span></p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <CreditCard className="w-4 h-4" /> Detail Booking
            </h4>
            <div className="space-y-1 text-sm">
              <p><span className="text-gray-500">Produk:</span> <span className="font-medium text-emerald-700">{product?.label || booking.productType}</span></p>
              <p><span className="text-gray-500">DP:</span> <span className="font-bold">{formatRupiah(Number(booking.nominalDp || 0))}</span></p>
              <p><span className="text-gray-500">Plafon:</span> <span className="font-medium">{formatRupiah(Number(booking.plafonPembiayaan || product?.maxPlafon || 0))}</span></p>
              {booking.tenorPengajuan != null && (
                <p><span className="text-gray-500">Tenor Pengajuan:</span> <span className="font-medium">{booking.tenorPengajuan} tahun</span></p>
              )}
              <p><span className="text-gray-500">Admin Fee:</span>
                <span className={`ml-1 font-medium ${booking.adminFeeStatus === "SUDAH" ? "text-green-600" : "text-red-600"}`}>
                  {booking.adminFeeStatus || "BELUM"}
                </span>
              </p>
              {booking.event && (
                <p><span className="text-gray-500">Event:</span> <span className="font-medium">{booking.event.title}</span></p>
              )}
              {booking.notes && (
                <p><span className="text-gray-500">Catatan:</span> <span className="font-medium">{booking.notes}</span></p>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Update Status
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {["PENDING", "SENT", "ACCEPTED", "HOLD", "CANCELLED"].map((s) => (
                <button
                  key={s}
                  onClick={() => onUpdateStatus(booking.id, s)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                    booking.status === s
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            {booking.customer?.phone && (
              <button
                onClick={handleSendWA}
                disabled={waSending}
                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-xl hover:bg-green-700 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {waSending
                  ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  : <MessageCircle className="w-4 h-4" />}
                {waSending ? "Membuat..." : "Buka WhatsApp"}
              </button>
            )}
            <button onClick={onClose} className="flex-1 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-200 font-medium transition-colors">
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function KtpDropzone({ file, onChange }: { file: File | null; onChange: (f: File | null) => void }) {
  const [drag, setDrag] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files[0];
        if (f?.type.startsWith("image/")) onChange(f);
      }}
      className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
        drag ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:border-emerald-300"
      }`}
      onClick={() => document.getElementById("ktp-input")?.click()}
    >
      <input id="ktp-input" type="file" accept="image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onChange(f); }} />
      {file ? (
        <div className="flex items-center justify-center gap-2 text-emerald-700">
          <ImagePlus className="w-5 h-5" />
          <span className="text-sm font-medium">{file.name}</span>
          <button onClick={(e) => { e.stopPropagation(); onChange(null); }} className="text-red-400 hover:text-red-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="text-gray-400">
          <Upload className="w-8 h-8 mx-auto mb-1" />
          <p className="text-sm">Seret & lepas foto KTP atau klik untuk upload</p>
        </div>
      )}
    </div>
  );
}
