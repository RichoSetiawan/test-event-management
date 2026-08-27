"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Calendar, Edit3, XCircle, Save, Upload, ImagePlus,
  X, Filter, ChevronDown, Send, Users, Megaphone, Loader2, CheckCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { TargetCitySelect } from "@/components/CitySelect";
import MultiCitySelect from "@/components/MultiCitySelect";

const TARGET_CITIES = ["Jakarta", "Surabaya", "Bogor", "Depok"];

export default function AdminEventsPage() {
  const { user, isAdmin, isSyao } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editEvent, setEditEvent] = useState<any>(null);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [blastEvent, setBlastEvent] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [createImage, setCreateImage] = useState<File | null>(null);
  const [editImage, setEditImage] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [blastForm, setBlastForm] = useState({
    cities: [] as string[],
    targetRepeatOrderOnly: false,
    title: "",
    message: "",
  });
  const [blastEstimasi, setBlastEstimasi] = useState<number | null>(null);
  const [sendingBlast, setSendingBlast] = useState(false);
  const [blastResult, setBlastResult] = useState<any>(null);

  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    eventDate: "",
    location: "",
    targetCity: "",
    targetRepeatOrderOnly: false,
  });

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    eventDate: "",
    location: "",
    targetCity: "",
    targetRepeatOrderOnly: false,
  });

  useEffect(() => {
    if (!user) router.push("/login");
    else if (!isAdmin && !isSyao) router.push("/customer");
    else loadEvents();
  }, [user, isAdmin, isSyao, router]);

  async function loadEvents() {
    try {
      const res = isSyao && user?.assignedCity
        ? await api.getEventsByCity(user.assignedCity)
        : await api.getEvents();
      setEvents(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const filteredEvents = events.filter((ev) => {
    if (statusFilter === "ACTIVE") return ev.status === "ACTIVE";
    if (statusFilter === "CANCELLED") return ev.status === "CANCELLED";
    return true;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.createEvent(createForm);
      if (createImage && res.data?.id) {
        await api.uploadEventImage(res.data.id, createImage);
      }
      setShowCreate(false);
      setCreateImage(null);
      setCreateForm({ title: "", description: "", eventDate: "", location: "", targetCity: "", targetRepeatOrderOnly: false });
      loadEvents();
    } catch (e) {
      alert("Gagal membuat event");
    } finally {
      setCreating(false);
    }
  }

  function openEdit(ev: any) {
    setEditEvent(ev);
    setEditForm({
      title: ev.title || "",
      description: ev.description || "",
      eventDate: ev.eventDate ? ev.eventDate.slice(0, 16) : "",
      location: ev.location || "",
      targetCity: ev.targetCity || "",
      targetRepeatOrderOnly: ev.targetRepeatOrderOnly || false,
    });
    setEditImage(null);
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editEvent) return;
    setUpdating(true);
    try {
      await api.updateEvent(editEvent.id, editForm);
      if (editImage) {
        await api.uploadEventImage(editEvent.id, editImage);
      }
      setEditEvent(null);
      setEditImage(null);
      loadEvents();
    } catch (e) {
      alert("Gagal update event");
    } finally {
      setUpdating(false);
    }
  }

  async function handleCancel(id: number) {
    try {
      await api.cancelEvent(id);
      setCancelId(null);
      loadEvents();
    } catch (e) {
      alert("Gagal membatalkan event");
    }
  }

  function openBlast(ev: any) {
    setBlastEvent(ev);
    setBlastResult(null);
    setBlastEstimasi(null);
    setBlastForm({
      cities: ev.targetCity ? [ev.targetCity] : [],
      targetRepeatOrderOnly: ev.targetRepeatOrderOnly || false,
      title: `Undangan Event: ${ev.title}`,
      message: `Anda diundang ke "${ev.title}". Terima undangan untuk mendapatkan QR code kehadiran.`,
    });
  }

  async function loadBlastEstimasi() {
    if (!blastEvent) return;
    try {
      const res = await api.previewBlast(blastEvent.id, blastForm);
      if (res.success) setBlastEstimasi(res.data?.eligible ?? 0);
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    if (blastEvent) loadBlastEstimasi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blastForm.cities, blastForm.targetRepeatOrderOnly, blastEvent]);

  async function handleSendBlast() {
    if (!blastEvent) return;
    setSendingBlast(true);
    setBlastResult(null);
    try {
      const res = await api.blastNotification(blastEvent.id, blastForm);
      setBlastResult(res);
    } catch (e) {
      setBlastResult({ success: false, message: "Gagal mengirim blast" });
    } finally {
      setSendingBlast(false);
    }
  }

  const CreateDropzone = useCallback(() => {
    const [drag, setDrag] = useState(false);
    return (
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f?.type.startsWith("image/")) setCreateImage(f); }}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${drag ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:border-emerald-300"}`}
        onClick={() => document.getElementById("create-image-input")?.click()}
      >
        <input id="create-image-input" type="file" accept="image/*" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) setCreateImage(f); }} />
        {createImage ? (
          <div className="flex items-center justify-center gap-2 text-emerald-700">
            <ImagePlus className="w-5 h-5" />
            <span className="text-sm font-medium">{createImage.name}</span>
            <button onClick={(e) => { e.stopPropagation(); setCreateImage(null); }} className="text-red-400 hover:text-red-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-gray-400">
            <Upload className="w-8 h-8 mx-auto mb-1" />
            <p className="text-sm">Seret & lepas gambar atau klik untuk upload</p>
          </div>
        )}
      </div>
    );
  }, [createImage]);

  const EditDropzone = useCallback(() => {
    const [drag, setDrag] = useState(false);
    return (
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f?.type.startsWith("image/")) setEditImage(f); }}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${drag ? "border-amber-500 bg-amber-50" : "border-gray-200 hover:border-amber-300"}`}
        onClick={() => document.getElementById("edit-image-input")?.click()}
      >
        <input id="edit-image-input" type="file" accept="image/*" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) setEditImage(f); }} />
        {editImage ? (
          <div className="flex items-center justify-center gap-2 text-amber-700">
            <ImagePlus className="w-5 h-5" />
            <span className="text-sm font-medium">{editImage.name}</span>
            <button onClick={(e) => { e.stopPropagation(); setEditImage(null); }} className="text-red-400 hover:text-red-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : editEvent?.imageUrl ? (
          <div className="flex items-center justify-center gap-2 text-gray-500">
            <img src={editEvent.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover" />
            <span className="text-sm">Klik untuk ganti gambar</span>
          </div>
        ) : (
          <div className="text-gray-400">
            <Upload className="w-8 h-8 mx-auto mb-1" />
            <p className="text-sm">Seret & lepas gambar atau klik untuk upload</p>
          </div>
        )}
      </div>
    );
  }, [editImage, editEvent]);

  if (!user || (!isAdmin && !isSyao)) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold text-emerald-800">Kelola Event</h1>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors font-medium"
          >
            <Calendar className="w-4 h-4" /> Buat Event
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center gap-1 bg-white rounded-xl p-1 border border-gray-200 shadow-sm">
            {["ALL", "ACTIVE", "CANCELLED"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  statusFilter === s
                    ? "bg-emerald-600 text-white shadow"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {s === "ALL" ? "Semua" : s === "ACTIVE" ? "Aktif" : "Dibatalkan"}
              </button>
            ))}
          </div>
          <span className="text-sm text-gray-400">{filteredEvents.length} event</span>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 animate-pulse">
                <div className="flex justify-between mb-3">
                  <div className="h-5 bg-gray-200 rounded w-32" />
                  <div className="h-5 bg-gray-200 rounded-full w-16" />
                </div>
                <div className="h-4 bg-gray-100 rounded w-full mb-2" />
                <div className="h-4 bg-gray-100 rounded w-2/3 mb-4" />
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-40" />
                  <div className="h-3 bg-gray-100 rounded w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
            <Calendar className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">
              {events.length === 0 ? "Belum ada event" : "Tidak ada event yang cocok"}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className={`bg-white rounded-2xl shadow-md overflow-hidden border transition-all hover:shadow-lg ${
                  ev.status === "CANCELLED" ? "border-red-200 opacity-70" : "border-emerald-50"
                }`}
              >
                {ev.imageUrl ? (
                  <img src={ev.imageUrl} alt={ev.title} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-gradient-to-br from-emerald-100 to-green-50 flex items-center justify-center">
                    <Calendar className="w-12 h-12 text-emerald-300" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-800 leading-tight">{ev.title}</h3>
                    <span className={`px-2.5 py-1 text-xs rounded-full font-medium whitespace-nowrap ${
                      ev.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {ev.status}
                    </span>
                  </div>
                  {ev.description && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">{ev.description}</p>
                  )}
                  <div className="text-sm text-gray-400 space-y-1 mb-4">
                    <p>📍 {ev.location || "TBA"}</p>
                    <p>🎯 Target: {ev.targetCity || "Semua Kota"} {ev.targetRepeatOrderOnly ? "(Repeat Order)" : ""}</p>
                    <p>📅 {new Date(ev.eventDate).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
                  </div>
                  {ev.status === "ACTIVE" && (
                    <div className="flex gap-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => openEdit(ev)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-amber-50 text-amber-700 py-2 rounded-xl hover:bg-amber-100 text-sm font-medium border border-amber-200 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => openBlast(ev)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-50 text-emerald-700 py-2 rounded-xl hover:bg-emerald-100 text-sm font-medium border border-emerald-200 transition-colors"
                      >
                        <Megaphone className="w-3.5 h-3.5" /> Blast
                      </button>
                      <button
                        onClick={() => setCancelId(ev.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 text-red-700 py-2 rounded-xl hover:bg-red-100 text-sm font-medium border border-red-200 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowCreate(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <h3 className="text-xl font-bold text-emerald-800">Buat Event Baru</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Event *</label>
                <input
                  type="text"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Contoh: Grand Launching Umroh 2026"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  rows={3}
                  placeholder="Deskripsi singkat event..."
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Event *</label>
                  <input
                    type="datetime-local"
                    value={createForm.eventDate}
                    onChange={(e) => setCreateForm({ ...createForm, eventDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lokasi</label>
                  <input
                    type="text"
                    value={createForm.location}
                    onChange={(e) => setCreateForm({ ...createForm, location: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Hotel Grand Mercure Jakarta"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target City</label>
                <TargetCitySelect
                  value={createForm.targetCity}
                  onChange={(city) => setCreateForm({ ...createForm, targetCity: city })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Event</label>
                <CreateDropzone />
              </div>
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={createForm.targetRepeatOrderOnly}
                  onChange={(e) => setCreateForm({ ...createForm, targetRepeatOrderOnly: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">Target Repeat Order Only</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save className="w-4 h-4" />}
                  {creating ? "Menyimpan..." : "Simpan Event"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium transition-colors"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setEditEvent(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <h3 className="text-xl font-bold text-amber-800 flex items-center gap-2">
                <Edit3 className="w-5 h-5" /> Edit Event
              </h3>
              <button onClick={() => setEditEvent(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Event *</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Event</label>
                  <input
                    type="datetime-local"
                    value={editForm.eventDate}
                    onChange={(e) => setEditForm({ ...editForm, eventDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lokasi</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target City</label>
                <TargetCitySelect
                  value={editForm.targetCity}
                  onChange={(city) => setEditForm({ ...editForm, targetCity: city })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Event</label>
                <EditDropzone />
              </div>
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.targetRepeatOrderOnly}
                  onChange={(e) => setEditForm({ ...editForm, targetRepeatOrderOnly: e.target.checked })}
                  className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700">Target Repeat Order Only</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 bg-amber-600 text-white px-6 py-3 rounded-xl hover:bg-amber-700 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {updating ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Save className="w-4 h-4" />}
                  {updating ? "Menyimpan..." : "Update Event"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditEvent(null)}
                  className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium transition-colors"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {blastEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setBlastEvent(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <h3 className="text-xl font-bold text-emerald-800 flex items-center gap-2">
                <Megaphone className="w-5 h-5" /> Blast Undangan — {blastEvent.title}
              </h3>
              <button onClick={() => setBlastEvent(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Domisili / Kota Target</label>
                <MultiCitySelect
                  value={blastForm.cities}
                  onChange={(cities) => setBlastForm({ ...blastForm, cities })}
                />
                <p className="text-xs text-gray-400 mt-1">
                  Default: domisili area event ({blastEvent.targetCity || "tidak diatur"}). Bisa tambah/pilih kota lain. Kosongkan semua = seluruh user.
                </p>
              </div>
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={blastForm.targetRepeatOrderOnly}
                  onChange={(e) => setBlastForm({ ...blastForm, targetRepeatOrderOnly: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">Hanya User Repeat Order</span>
              </label>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Notifikasi</label>
                <input
                  type="text"
                  value={blastForm.title}
                  onChange={(e) => setBlastForm({ ...blastForm, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pesan</label>
                <textarea
                  value={blastForm.message}
                  onChange={(e) => setBlastForm({ ...blastForm, message: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  rows={3}
                />
              </div>

              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-700">
                <Users className="w-4 h-4" />
                {blastEstimasi === null ? (
                  <span>Menghitung user eligible...</span>
                ) : (
                  <span>Estimasi <strong>{blastEstimasi}</strong> user eligible akan menerima notifikasi.</span>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSendBlast}
                  disabled={sendingBlast}
                  className="flex-1 bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {sendingBlast ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {sendingBlast ? "Mengirim..." : "Kirim Blast"}
                </button>
                <button
                  onClick={() => setBlastEvent(null)}
                  className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium transition-colors"
                >
                  Tutup
                </button>
              </div>

              {blastResult && (
                <div className={`p-4 rounded-xl border ${blastResult.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                  <div className="flex items-center gap-2">
                    {blastResult.success ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                    <p className={`text-sm font-medium ${blastResult.success ? "text-green-700" : "text-red-700"}`}>
                      {blastResult.success
                        ? `Blast berhasil dikirim ke ${blastResult.data?.sent ?? 0} user.`
                        : (blastResult.message || "Gagal mengirim blast")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {cancelId !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setCancelId(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Batalkan Event?</h3>
              <p className="text-gray-500 text-sm mb-6">
                Event yang dibatalkan tidak dapat diaktifkan kembali. Customer yang sudah diundang akan diberitahu.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleCancel(cancelId)}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-xl hover:bg-red-700 font-medium transition-colors"
                >
                  Ya, Batalkan
                </button>
                <button
                  onClick={() => setCancelId(null)}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-200 font-medium transition-colors"
                >
                  Tidak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
