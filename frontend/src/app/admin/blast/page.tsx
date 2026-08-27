"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { TargetCitySelect } from "@/components/CitySelect";
import {
  ArrowLeft, Mail, Upload, Plus, Trash2, Send, ChevronDown,
  CheckCircle, XCircle, Clock, AlertTriangle, BarChart3, FileText,
  Loader2,
} from "lucide-react";

interface BlastEntry {
  name: string;
  email: string;
  phone?: string;
  city?: string;
}

export default function BlastPage() {
  const { user, isAdmin } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [contacts, setContacts] = useState<BlastEntry[]>([]);
  const [manualName, setManualName] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualCity, setManualCity] = useState("");
  const [defaultCity, setDefaultCity] = useState("");
  const [sending, setSending] = useState(false);
  const [blastStats, setBlastStats] = useState<any>(null);
  const [blastLogs, setBlastLogs] = useState<any[]>([]);
  const [uploadMode, setUploadMode] = useState<"csv" | "manual">("manual");
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [sendResult, setSendResult] = useState<any>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user || !isAdmin) return;
    api.getEvents().then((res) => {
      setEvents(res.data || []);
      setLoading(false);
    });
  }, [user, isAdmin]);

  useEffect(() => {
    if (selectedEventId) {
      loadBlastStats(Number(selectedEventId));
      loadBlastLogs(Number(selectedEventId));
    }
  }, [selectedEventId]);

  async function loadBlastStats(eventId: number) {
    try {
      const res = await api.getBlastStats(eventId);
      if (res.success) setBlastStats(res.data);
    } catch (e) { console.error(e); }
  }

  async function loadBlastLogs(eventId: number) {
    setLogsLoading(true);
    try {
      const res = await api.getBlastLogs(eventId);
      if (res.success) setBlastLogs(res.data || []);
    } catch (e) { console.error(e); } finally { setLogsLoading(false); }
  }

  function handleAddManual() {
    if (!manualName.trim() || !manualEmail.trim()) return;
    if (!manualEmail.includes("@")) return;
    setContacts((prev) => [...prev, {
      name: manualName.trim(),
      email: manualEmail.trim(),
      phone: manualPhone.trim() || undefined,
      city: manualCity.trim() || defaultCity || undefined,
    }]);
    setManualName("");
    setManualEmail("");
    setManualPhone("");
    setManualCity("");
  }

  function handleRemoveContact(idx: number) {
    setContacts((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleCsvUpload(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return;
      const lines = text.split("\n").filter((l) => l.trim());
      const parsed: BlastEntry[] = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (i === 0 && (line.toLowerCase().includes("name") || line.toLowerCase().includes("email"))) continue;
        const parts = line.split(",").map((p) => p.trim().replace(/^"|"$/g, ""));
        if (parts.length >= 2 && parts[1].includes("@")) {
          parsed.push({
            name: parts[0],
            email: parts[1],
            phone: parts.length >= 3 ? parts[2] || undefined : undefined,
            city: parts.length >= 4 ? parts[3] || defaultCity || undefined : (defaultCity || undefined),
          });
        }
      }
      setContacts((prev) => [...prev, ...parsed]);
    };
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith(".csv")) handleCsvUpload(file);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleCsvUpload(file);
  }

  async function handleSendBlast() {
    if (!selectedEventId || contacts.length === 0) return;
    setSending(true);
    setSendResult(null);
    try {
      const entries = contacts.map((c) => ({ name: c.name, email: c.email, phone: c.phone, city: c.city }));
      const res = await api.sendEmailBlast(Number(selectedEventId), entries, defaultCity || undefined);
      setSendResult(res);
      if (res.success) {
        setContacts([]);
        loadBlastStats(Number(selectedEventId));
        loadBlastLogs(Number(selectedEventId));
      }
    } catch (e) {
      console.error(e);
      setSendResult({ success: false, message: "Gagal mengirim blast" });
    } finally {
      setSending(false);
    }
  }

  if (!user || !isAdmin) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-emerald-800 flex items-center gap-2">
            <Mail className="w-7 h-7" /> Email Blast
          </h1>
          <p className="text-emerald-600">Kirim email blast ke customer</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <span className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Select Event */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
              <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600" /> Pilih Event
              </h2>
              <div className="relative">
                <select
                  value={selectedEventId}
                  onChange={(e) => {
                    setSelectedEventId(e.target.value);
                    setSendResult(null);
                    setBlastStats(null);
                    setBlastLogs([]);
                  }}
                  className="w-full border-2 rounded-xl px-4 py-3 appearance-none bg-white text-gray-800 font-medium focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">-- Pilih Event --</option>
                  {events.map((ev: any) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} — {new Date(ev.eventDate).toLocaleDateString("id-ID")}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {selectedEventId && (
              <>
                {/* Contact List Upload */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-emerald-600" /> Upload Contact List
                  </h2>

                  {/* Mode Toggle */}
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => setUploadMode("manual")}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${uploadMode === "manual" ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                    >
                      Manual Entry
                    </button>
                    <button
                      onClick={() => setUploadMode("csv")}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${uploadMode === "csv" ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                    >
                      Upload CSV
                    </button>
                  </div>

                  {/* Manual Entry */}
                  {uploadMode === "manual" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Kota default (untuk kontak tanpa kota)</label>
                        <TargetCitySelect value={defaultCity} onChange={(c) => setDefaultCity(c)} />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={manualName}
                          onChange={(e) => setManualName(e.target.value)}
                          placeholder="Nama"
                          className="flex-1 border-2 rounded-xl px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                          onKeyDown={(e) => e.key === "Enter" && handleAddManual()}
                        />
                        <input
                          type="email"
                          value={manualEmail}
                          onChange={(e) => setManualEmail(e.target.value)}
                          placeholder="Email"
                          className="flex-1 border-2 rounded-xl px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                          onKeyDown={(e) => e.key === "Enter" && handleAddManual()}
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={manualPhone}
                          onChange={(e) => setManualPhone(e.target.value)}
                          placeholder="Nomor HP (opsional)"
                          className="flex-1 border-2 rounded-xl px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                          onKeyDown={(e) => e.key === "Enter" && handleAddManual()}
                        />
                        <input
                          type="text"
                          value={manualCity}
                          onChange={(e) => setManualCity(e.target.value)}
                          placeholder={`Kota (opsional)${defaultCity ? ` · default ${defaultCity}` : ""}`}
                          className="flex-1 border-2 rounded-xl px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                          onKeyDown={(e) => e.key === "Enter" && handleAddManual()}
                        />
                        <button
                          onClick={handleAddManual}
                          disabled={!manualName.trim() || !manualEmail.trim()}
                          className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl hover:bg-emerald-700 disabled:opacity-40 font-semibold flex items-center gap-1 text-sm"
                        >
                          <Plus className="w-4 h-4" /> Add
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CSV Upload */}
                  {uploadMode === "csv" && (
                    <div
                      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${dragOver ? "border-emerald-500 bg-emerald-50" : "border-gray-300 hover:border-emerald-400"}`}
                    >
                      <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 font-medium">Drag & drop CSV file atau klik untuk upload</p>
                      <p className="text-xs text-gray-400 mt-1">Format: name, email, phone, city (satu baris per kontak)</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleFileInput}
                        className="hidden"
                      />
                    </div>
                  )}

                  {/* Contact Preview */}
                  {contacts.length > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-semibold text-gray-700">Preview ({contacts.length} kontak)</p>
                        <button onClick={() => setContacts([])} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                          <Trash2 className="w-3 h-3" /> Hapus Semua
                        </button>
                      </div>
                      <div className="max-h-48 overflow-y-auto border rounded-xl">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50 text-gray-600 text-xs">
                              <th className="text-left px-3 py-2 font-medium">#</th>
                              <th className="text-left px-3 py-2 font-medium">Nama</th>
                              <th className="text-left px-3 py-2 font-medium">Email</th>
                              <th className="px-3 py-2"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {contacts.slice(0, 20).map((c, idx) => (
                              <tr key={idx} className="border-t">
                                <td className="px-3 py-2 text-gray-400">{idx + 1}</td>
                                <td className="px-3 py-2 font-medium text-gray-800">{c.name}</td>
                                <td className="px-3 py-2 text-gray-600">{c.email}</td>
                                <td className="px-3 py-2 text-right">
                                  <button onClick={() => handleRemoveContact(idx)} className="text-red-400 hover:text-red-600">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {contacts.length > 20 && (
                          <p className="text-xs text-gray-400 text-center py-2">...dan {contacts.length - 20} kontak lainnya</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Email Preview */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-500" /> Email Preview
                  </h2>
                  <div className="bg-gray-50 rounded-xl p-4 border text-sm text-gray-600">
                    <p className="font-semibold text-gray-800 mb-1">Subject: Undangan Event</p>
                    <p>Anda mendapatkan undangan untuk event ini. Silakan cek detail dan booking melalui aplikasi.</p>
                  </div>
                </div>

                {/* Send Button */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-gray-800">Send Blast</h2>
                      <p className="text-sm text-gray-500">Kirim ke {contacts.length} kontak</p>
                    </div>
                    <button
                      onClick={handleSendBlast}
                      disabled={sending || contacts.length === 0}
                      className="bg-emerald-600 text-white px-8 py-3.5 rounded-xl hover:bg-emerald-700 disabled:opacity-40 font-semibold flex items-center gap-2 text-lg shadow-lg shadow-emerald-600/20"
                    >
                      {sending ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> Mengirim...</>
                      ) : (
                        <><Send className="w-5 h-5" /> Send Blast</>
                      )}
                    </button>
                  </div>

                  {sendResult && (
                    <div className={`mt-4 p-4 rounded-xl border ${sendResult.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                      <div className="flex items-center gap-2">
                        {sendResult.success ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                        <p className={`text-sm font-medium ${sendResult.success ? "text-green-700" : "text-red-700"}`}>
                          {sendResult.message || (sendResult.success ? "Blast berhasil dikirim!" : "Gagal mengirim blast")}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Progress Bar */}
                  {sending && (
                    <div className="mt-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-emerald-500 h-2 rounded-full animate-pulse" style={{ width: "60%" }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Blast Results Dashboard */}
                {blastStats && (
                  <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
                    <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-emerald-600" /> Blast Results
                    </h2>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="bg-blue-50 rounded-xl p-4 text-center border border-blue-100">
                        <p className="text-2xl font-bold text-blue-700">{blastStats.total || 0}</p>
                        <p className="text-xs text-blue-600 font-medium">Total Sent</p>
                      </div>
                      <div className="bg-green-50 rounded-xl p-4 text-center border border-green-100">
                        <p className="text-2xl font-bold text-green-700">{blastStats.success || 0}</p>
                        <p className="text-xs text-green-600 font-medium">Success</p>
                      </div>
                      <div className="bg-red-50 rounded-xl p-4 text-center border border-red-100">
                        <p className="text-2xl font-bold text-red-700">{blastStats.failed || 0}</p>
                        <p className="text-xs text-red-600 font-medium">Failed</p>
                      </div>
                    </div>
                    {blastStats.total > 0 && (
                      <div className="w-full bg-gray-100 rounded-full h-3">
                        <div
                          className="bg-emerald-500 h-3 rounded-full transition-all"
                          style={{ width: `${Math.round(((blastStats.success || 0) / blastStats.total) * 100)}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Blast History / Logs */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-emerald-600" /> Blast History
                  </h2>
                  {logsLoading ? (
                    <div className="text-center py-6">
                      <span className="animate-spin w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" />
                    </div>
                  ) : blastLogs.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-6">Belum ada blast logs</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2 font-medium">Recipient</th>
                            <th className="pb-2 font-medium">Email</th>
                            <th className="pb-2 font-medium">Kota</th>
                            <th className="pb-2 font-medium text-center">Status</th>
                            <th className="pb-2 font-medium text-right">Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {blastLogs.map((log: any, idx: number) => (
                            <tr key={idx} className="border-b last:border-0">
                              <td className="py-3 font-medium text-gray-800">{log.name || log.recipientName || "-"}</td>
                              <td className="py-3 text-gray-600">{log.email || log.recipientEmail || "-"}</td>
                              <td className="py-3 text-gray-500">{log.city || "-"}</td>
                              <td className="py-3 text-center">
                                <StatusBadge status={log.status} />
                              </td>
                              <td className="py-3 text-right text-gray-400 text-xs">
                                {log.sentAt ? new Date(log.sentAt).toLocaleString("id-ID") : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {!selectedEventId && (
              <div className="text-center py-12">
                <Mail className="w-16 h-16 text-emerald-300 mx-auto mb-3" />
                <p className="text-gray-400">Pilih event terlebih dahulu untuk memulai blast</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toUpperCase();
  if (s === "SENT" || s === "SUCCESS" || s === "DELIVERED") {
    return <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-bold"><CheckCircle className="w-3 h-3" /> {s}</span>;
  }
  if (s === "FAILED" || s === "ERROR") {
    return <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs font-bold"><XCircle className="w-3 h-3" /> {s}</span>;
  }
  return <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-bold"><Clock className="w-3 h-3" /> {s || "PENDING"}</span>;
}
