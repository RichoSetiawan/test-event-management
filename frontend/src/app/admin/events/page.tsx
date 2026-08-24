"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Calendar, Edit3, XCircle, Save } from "lucide-react";
import { api } from "@/lib/api";
import { TargetCitySelect } from "@/components/CitySelect";

export default function AdminEventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", eventDate: "", location: "", targetCity: "", targetRepeatOrderOnly: false });
  const [showBlast, setShowBlast] = useState(false);
  const [blastForm, setBlastForm] = useState({ eventId: 0, title: "", message: "", targetCity: "", targetRepeatOrderOnly: false });
  const [editEvent, setEditEvent] = useState<any>(null);
  const [editForm, setEditForm] = useState({ title: "", description: "", eventDate: "", location: "", targetCity: "", targetRepeatOrderOnly: false });

  useEffect(() => { loadEvents(); }, []);

  async function loadEvents() {
    try { const res = await api.getEvents(); setEvents(res.data || []); } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.createEvent(formData, "ADMIN");
      setShowForm(false);
      setFormData({ title: "", description: "", eventDate: "", location: "", targetCity: "", targetRepeatOrderOnly: false });
      loadEvents();
    } catch (e) { alert("Gagal membuat event"); }
  }

  async function handleBlast(e: React.FormEvent) {
    e.preventDefault();
    try { const res = await api.blastNotification(blastForm.eventId, blastForm, "ADMIN"); alert(res.message); setShowBlast(false); } catch (e) { alert("Gagal blast"); }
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
  }

  async function handleUpdateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!editEvent) return;
    try { await api.updateEvent(editEvent.id, editForm, "ADMIN"); setEditEvent(null); loadEvents(); } catch (e) { alert("Gagal update event"); }
  }

  async function handleCancelEvent(id: number) {
    if (!confirm("Yakin ingin membatalkan event ini?")) return;
    try { await api.cancelEvent(id, "ADMIN"); loadEvents(); } catch (e) { alert("Gagal cancel event"); }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-800">Kelola Event</h1>
          <div className="flex gap-3">
            <button onClick={() => setShowBlast(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700">
              <Send className="w-4 h-4" /> Blast
            </button>
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700">
              <Calendar className="w-4 h-4" /> Buat Event
            </button>
          </div>
        </div>

        {/* Create Event Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-emerald-100">
            <h3 className="text-xl font-bold mb-4">Buat Event Baru</h3>
            <form onSubmit={handleCreateEvent} className="grid md:grid-cols-2 gap-4">
              <input type="text" placeholder="Judul Event" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
              <input type="datetime-local" value={formData.eventDate} onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
              <input type="text" placeholder="Lokasi Event (contoh: Hotel Grand Mercure Jakarta)" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <TargetCitySelect value={formData.targetCity} onChange={(city) => setFormData({ ...formData, targetCity: city })} />
              <textarea placeholder="Deskripsi" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 md:col-span-2" rows={3} />
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={formData.targetRepeatOrderOnly} onChange={(e) => setFormData({ ...formData, targetRepeatOrderOnly: e.target.checked })} className="w-4 h-4" />
                <span className="text-sm text-gray-600">Repeat Order Only</span>
              </label>
              <div className="flex gap-3 md:col-span-2">
                <button type="submit" className="bg-emerald-600 text-white px-6 py-2 rounded-xl hover:bg-emerald-700">Simpan</button>
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-xl">Batal</button>
              </div>
            </form>
          </div>
        )}

        {/* Edit Event Form */}
        {editEvent && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-amber-100">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Edit3 className="w-5 h-5 text-amber-600" /> Edit Event: {editEvent.title}</h3>
            <form onSubmit={handleUpdateEvent} className="grid md:grid-cols-2 gap-4">
              <input type="text" placeholder="Judul Event" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" required />
              <input type="datetime-local" value={editForm.eventDate} onChange={(e) => setEditForm({ ...editForm, eventDate: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              <input type="text" placeholder="Lokasi Event" value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              <TargetCitySelect value={editForm.targetCity} onChange={(city) => setEditForm({ ...editForm, targetCity: city })} />
              <textarea placeholder="Deskripsi" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 md:col-span-2" rows={3} />
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={editForm.targetRepeatOrderOnly} onChange={(e) => setEditForm({ ...editForm, targetRepeatOrderOnly: e.target.checked })} className="w-4 h-4" />
                <span className="text-sm text-gray-600">Repeat Order Only</span>
              </label>
              <div className="flex gap-3 md:col-span-2">
                <button type="submit" className="bg-amber-600 text-white px-6 py-2 rounded-xl hover:bg-amber-700 flex items-center gap-2"><Save className="w-4 h-4" /> Update</button>
                <button type="button" onClick={() => setEditEvent(null)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-xl">Batal</button>
              </div>
            </form>
          </div>
        )}

        {/* Blast Form */}
        {showBlast && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-blue-100">
            <h3 className="text-xl font-bold mb-4">Blast Notifikasi Geotargeting</h3>
            <form onSubmit={handleBlast} className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Event</label>
                <select value={blastForm.eventId} onChange={(e) => setBlastForm({ ...blastForm, eventId: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                  <option value={0}>-- Pilih Event --</option>
                  {events.filter((e) => e.status === "ACTIVE").map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
                </select>
              </div>
              <input type="text" placeholder="Judul Notifikasi" value={blastForm.title} onChange={(e) => setBlastForm({ ...blastForm, title: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <TargetCitySelect value={blastForm.targetCity} onChange={(city) => setBlastForm({ ...blastForm, targetCity: city })} />
              <textarea placeholder="Pesan" value={blastForm.message} onChange={(e) => setBlastForm({ ...blastForm, message: e.target.value })}
                className="border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 md:col-span-2" rows={3} />
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={blastForm.targetRepeatOrderOnly} onChange={(e) => setBlastForm({ ...blastForm, targetRepeatOrderOnly: e.target.checked })} className="w-4 h-4" />
                <span className="text-sm text-gray-600">Repeat Order Only</span>
              </label>
              <div className="flex gap-3 md:col-span-2">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700">Kirim Blast</button>
                <button type="button" onClick={() => setShowBlast(false)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-xl">Batal</button>
              </div>
            </form>
          </div>
        )}

        {/* Event Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? <p>Loading...</p> : events.length === 0 ? <p>Belum ada event</p> :
            events.map((event: any) => (
              <div key={event.id} className={`bg-white rounded-2xl shadow-md p-6 border ${event.status === "CANCELLED" ? "border-red-200 opacity-70" : "border-emerald-50"}`}>
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-gray-800">{event.title}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${event.status === "ACTIVE" ? "bg-green-100 text-green-700" : event.status === "CANCELLED" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"}`}>{event.status}</span>
                </div>
                <p className="text-sm text-gray-500 mb-2">{event.description}</p>
                <div className="text-sm text-gray-400 space-y-1 mb-4">
                  <p>📍 {event.location || "TBA"}</p>
                  <p>🎯 Target: {event.targetCity || "Semua Kota"} {event.targetRepeatOrderOnly ? "(Repeat Order)" : ""}</p>
                  <p>📅 {new Date(event.eventDate).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
                </div>
                <div className="flex gap-2">
                  {event.status === "ACTIVE" && (
                    <>
                      <button onClick={() => openEdit(event)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-amber-50 text-amber-700 py-2 rounded-xl hover:bg-amber-100 text-sm font-medium border border-amber-200">
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button onClick={() => handleCancelEvent(event.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 text-red-700 py-2 rounded-xl hover:bg-red-100 text-sm font-medium border border-red-200">
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>
    </main>
  );
}
