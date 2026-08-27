"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, Camera, CameraOff, CheckCircle, XCircle, RotateCcw,
  History, ChevronDown, Zap, AlertTriangle, User, Clock, Keyboard,
  UserCheck, MapPin, Mail, List, Filter,
} from "lucide-react";
import { api } from "@/lib/api";

interface ScanResult {
  id: number;
  timestamp: string;
  success: boolean;
  customerName: string;
  customerEmail?: string;
  customerCity?: string;
  message: string;
  eventId: number;
  scanMethod?: string;
  duplicate?: boolean;
}

interface AttendanceRecord {
  id: number;
  eventId: number;
  customerId: number;
  customerName: string;
  customerEmail: string;
  customerCity: string;
  status: string;
  scanMethod: string;
  scannedAt: string;
}

export default function QRScannerPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [cameraError, setCameraError] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"camera" | "manual">("camera");
  const [manualToken, setManualToken] = useState("");
  const [manualLoading, setManualLoading] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [showAttendance, setShowAttendance] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [cameraList, setCameraList] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const scannerRef = useRef<any>(null);
  const lastDecodedRef = useRef<string>("");
  const lastDecodeTimeRef = useRef<number>(0);

  useEffect(() => {
    api.getEvents().then((res) => setEvents(res.data || []));
    return () => { stopScanner(); };
  }, []);

  useEffect(() => {
    if (selectedEventId && showAttendance) loadAttendance();
  }, [selectedEventId, showAttendance]);

  async function loadAttendance() {
    if (!selectedEventId) return;
    setAttendanceLoading(true);
    try {
      const res = await api.getAttendanceByEvent(Number(selectedEventId));
      setAttendance(res.data?.records || []);
    } catch {} finally { setAttendanceLoading(false); }
  }

  function stopScanner() {
    if (scannerRef.current) {
      try { scannerRef.current.stop(); } catch {}
      try { scannerRef.current.clear(); } catch {}
      scannerRef.current = null;
    }
    setIsScanning(false);
  }

  async function startScanner() {
    if (!selectedEventId) return;
    setCameraError("");
    stopScanner();

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const container = document.getElementById("qr-reader");
      if (container) container.innerHTML = "";

      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      let cameras = [];
      try {
        cameras = await Html5Qrcode.getCameras();
      } catch {
        setCameraError("Tidak bisa mengakses kamera. Berikan izin kamera di browser.");
        return;
      }

      if (!cameras || cameras.length === 0) {
        setCameraError("Tidak ada kamera ditemukan di perangkat ini.");
        return;
      }

      setCameraList(cameras.map((c: any) => ({ id: c.id, label: c.label || `Kamera ${c.id}` })));

      let cameraId = selectedCameraId;
      if (!cameraId) {
        if (cameraFacing === "environment") {
          cameraId = cameras.length > 1 ? cameras[cameras.length - 1].id : cameras[0].id;
        } else {
          cameraId = cameras[0].id;
        }
      }

      lastDecodedRef.current = "";
      lastDecodeTimeRef.current = 0;

      await scanner.start(
        { deviceId: { exact: cameraId } },
        { fps: 15, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
        async (decodedText) => {
          const now = Date.now();
          if (decodedText === lastDecodedRef.current && now - lastDecodeTimeRef.current < 5000) return;
          lastDecodedRef.current = decodedText;
          lastDecodeTimeRef.current = now;
          await processToken(decodedText, "QR_CAMERA");
        },
        () => {}
      );
      setIsScanning(true);
    } catch (err: any) {
      const msg = err?.toString?.() || "";
      if (msg.includes("NotAllowedError") || msg.includes("PermissionDeniedError")) {
        setCameraError("Akses kamera ditolak. Klik icon kamera di address bar browser untuk memberikan izin.");
      } else if (msg.includes("NotFoundError") || msg.includes("DevicesNotFoundError")) {
        setCameraError("Kamera tidak ditemukan. Pastikan perangkat memiliki kamera.");
      } else if (msg.includes("NotReadableError") || msg.includes("TrackStartError")) {
        setCameraError("Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain yang menggunakan kamera.");
      } else {
        setCameraError("Gagal memulai kamera: " + (err?.message || String(err)));
      }
    }
  }

  async function processToken(token: string, method: string) {
    if (!selectedEventId || !token.trim()) return;
    try {
      const apiCall = method === "MANUAL_TOKEN" ? api.manualScanQR : api.scanQR;
      const res = await apiCall({ qrToken: token.trim(), eventId: Number(selectedEventId) });
      const scanResult: ScanResult = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString("id-ID"),
        success: res.success,
        customerName: res.data?.customerName || "-",
        customerEmail: res.data?.customerEmail || "",
        customerCity: res.data?.customerCity || "",
        message: res.message,
        eventId: Number(selectedEventId),
        scanMethod: method,
        duplicate: res.data?.duplicate || false,
      };
      setLastResult(scanResult);
      setScanHistory((prev) => [scanResult, ...prev].slice(0, 50));
      playBeep(res.success);
      if (res.success && showAttendance) loadAttendance();
    } catch (e: any) {
      let msg = "Gagal memproses";
      try { const d = await e?.json?.(); msg = d?.message || msg; } catch {}
      const scanResult: ScanResult = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString("id-ID"),
        success: false, customerName: "-", message: msg,
        eventId: Number(selectedEventId), scanMethod: method,
      };
      setLastResult(scanResult);
      setScanHistory((prev) => [scanResult, ...prev].slice(0, 50));
      playBeep(false);
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualToken.trim()) return;
    setManualLoading(true);
    await processToken(manualToken.trim(), "MANUAL_TOKEN");
    setManualToken("");
    setManualLoading(false);
  }

  function playBeep(success: boolean) {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = success ? 880 : 220;
      gain.gain.value = 0.3;
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.stop(ctx.currentTime + 0.3);
    } catch {}
  }

  const successCount = scanHistory.filter((r) => r.success).length;
  const failCount = scanHistory.filter((r) => !r.success).length;

  const filteredAttendance = selectedEventId
    ? attendance.filter((a) => a.eventId === Number(selectedEventId))
    : attendance;

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Link href="/admin" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-blue-800 flex items-center gap-2">
            <Zap className="w-6 h-6" /> QR Scanner Presensi
          </h1>
          <div className="flex gap-2">
            <button onClick={() => { setShowHistory(!showHistory); setShowAttendance(false); }}
              className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl shadow border text-sm text-gray-700 hover:bg-gray-50">
              <History className="w-4 h-4" /> Riwayat ({scanHistory.length})
            </button>
            <button onClick={() => { setShowAttendance(!showAttendance); setShowHistory(false); if (!showAttendance) loadAttendance(); }}
              className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl shadow border text-sm text-emerald-700 hover:bg-gray-50">
              <List className="w-4 h-4" /> Hadir ({attendance.length})
            </button>
          </div>
        </div>

        {/* Event Selector */}
        <div className="bg-white rounded-2xl shadow-lg p-5 border border-blue-100 mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Pilih Event</label>
          <div className="relative">
            <select value={selectedEventId}
              onChange={(e) => { setSelectedEventId(e.target.value); setLastResult(null); stopScanner(); }}
              className="w-full border-2 rounded-xl px-4 py-3 appearance-none bg-white text-gray-800 font-medium focus:border-blue-500 focus:outline-none">
              <option value="">-- Pilih Event --</option>
              {events.map((ev: any) => (
                <option key={ev.id} value={ev.id}>{ev.title} — {ev.location} — {new Date(ev.eventDate).toLocaleDateString("id-ID")}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 mb-4">
          <button onClick={() => { setActiveTab("camera"); stopScanner(); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${activeTab === "camera" ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
            <Camera className="w-5 h-5" /> Scan Kamera
          </button>
          <button onClick={() => { setActiveTab("manual"); stopScanner(); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${activeTab === "manual" ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
            <Keyboard className="w-5 h-5" /> Input Token
          </button>
        </div>

        {/* Camera Tab */}
        {activeTab === "camera" && (
          <>
            <div className="relative bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden mb-4">
              <div id="qr-reader" className="w-full min-h-[320px] bg-gray-900" />
              {!isScanning && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <Camera className="w-16 h-16 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Kamera tidak aktif</p>
                  </div>
                </div>
              )}
            </div>

            {cameraList.length > 1 && (
              <div className="bg-white rounded-xl shadow border p-3 mb-4">
                <label className="text-xs font-medium text-gray-500 block mb-1">Pilih Kamera</label>
                <select value={selectedCameraId || cameraList[0]?.id}
                  onChange={(e) => { setSelectedCameraId(e.target.value); if (isScanning) setTimeout(() => startScanner(), 200); }}
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-white">
                  {cameraList.map((cam, i) => (
                    <option key={cam.id} value={cam.id}>{cam.label || `Kamera ${i + 1}`}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex gap-3 mb-4">
              {!isScanning ? (
                <button onClick={startScanner} disabled={!selectedEventId}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 disabled:opacity-40 font-semibold text-lg shadow-lg shadow-blue-600/20">
                  <Camera className="w-5 h-5" /> Mulai Scan
                </button>
              ) : (
                <button onClick={stopScanner}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white py-3.5 rounded-xl hover:bg-red-600 font-semibold text-lg shadow-lg shadow-red-500/20">
                  <CameraOff className="w-5 h-5" /> Stop Scan
                </button>
              )}
              <button onClick={() => { setCameraFacing((p) => p === "environment" ? "user" : "environment"); setSelectedCameraId(""); if (isScanning) setTimeout(() => startScanner(), 200); }}
                className="flex items-center justify-center gap-2 bg-white border-2 text-gray-700 px-5 py-3.5 rounded-xl hover:bg-gray-50 font-medium">
                <RotateCcw className="w-5 h-5" /> Ganti
              </button>
            </div>

            {cameraError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{cameraError}</p>
              </div>
            )}
          </>
        )}

        {/* Manual Token Tab */}
        {activeTab === "manual" && (
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100 mb-4">
            <div className="flex items-center gap-3 mb-5">
              <Keyboard className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-gray-800">Masukkan Token QR Manual</h2>
            </div>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-500 mb-1">QR Token dari customer</label>
                <input type="text" value={manualToken} onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Paste atau ketik token QR di sini..."
                  className="w-full border-2 rounded-xl px-4 py-3.5 font-mono text-sm focus:border-blue-500 focus:outline-none"
                  disabled={manualLoading || !selectedEventId} required />
              </div>
              <button type="submit" disabled={manualLoading || !selectedEventId || !manualToken.trim()}
                className="w-full bg-emerald-600 text-white py-3.5 rounded-xl hover:bg-emerald-700 disabled:opacity-40 font-semibold flex items-center justify-center gap-2">
                {manualLoading ? <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" /> : <><CheckCircle className="w-5 h-5" /> Validasi & Catat Hadir</>}
              </button>
            </form>
            {!selectedEventId && <p className="text-xs text-amber-600 mt-3 text-center">Pilih event terlebih dahulu di atas</p>}
          </div>
        )}

        {/* Stats */}
        {scanHistory.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-white rounded-xl shadow p-3 text-center border">
              <p className="text-2xl font-bold text-blue-600">{scanHistory.length}</p>
              <p className="text-xs text-gray-500">Total Scan</p>
            </div>
            <div className="bg-white rounded-xl shadow p-3 text-center border">
              <p className="text-2xl font-bold text-green-600">{successCount}</p>
              <p className="text-xs text-gray-500">Berhasil</p>
            </div>
            <div className="bg-white rounded-xl shadow p-3 text-center border">
              <p className="text-2xl font-bold text-red-600">{failCount}</p>
              <p className="text-xs text-gray-500">Gagal</p>
            </div>
          </div>
        )}

        {/* Last Result Detail */}
        {lastResult && (
          <div className={`rounded-2xl shadow-lg p-5 border-2 mb-4 transition-all ${lastResult.success ? "bg-green-50 border-green-300" : "bg-red-50 border-red-300"}`}>
            <div className="flex items-start gap-3">
              {lastResult.success ? <CheckCircle className="w-10 h-10 text-green-600 flex-shrink-0 mt-1" /> : <XCircle className="w-10 h-10 text-red-600 flex-shrink-0 mt-1" />}
              <div className="flex-1">
                <p className={`text-lg font-bold ${lastResult.success ? "text-green-800" : "text-red-800"}`}>{lastResult.success ? "Presensi Berhasil!" : "Gagal"}</p>
                <p className={`text-sm ${lastResult.success ? "text-green-700" : "text-red-700"}`}>{lastResult.message}</p>
                {lastResult.success && lastResult.customerName !== "-" && (
                  <div className="mt-3 bg-white/80 rounded-xl p-4 border">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Data Kehadiran</p>
                    <div className="space-y-1.5">
                      <p className="text-sm font-bold text-gray-800 flex items-center gap-2"><User className="w-4 h-4 text-blue-500" /> {lastResult.customerName}</p>
                      {lastResult.customerEmail && <p className="text-xs text-gray-600 flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-gray-400" /> {lastResult.customerEmail}</p>}
                      {lastResult.customerCity && <p className="text-xs text-gray-600 flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-gray-400" /> {lastResult.customerCity}</p>}
                      <p className="text-xs text-gray-500 flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-gray-400" /> {lastResult.timestamp}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-2">
                        {lastResult.scanMethod === "QR_CAMERA" ? <Camera className="w-3.5 h-3.5 text-gray-400" /> : <Keyboard className="w-3.5 h-3.5 text-gray-400" />}
                        {lastResult.scanMethod === "QR_CAMERA" ? "Via Kamera QR" : "Via Input Token Manual"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* History Panel */}
        {showHistory && (
          <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-5 mb-4">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><History className="w-4 h-4" /> Riwayat Scan</h3>
            {scanHistory.length === 0 ? <p className="text-gray-400 text-sm">Belum ada scan</p> : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {scanHistory.map((r) => (
                  <div key={r.id} className={`flex items-center gap-3 p-3 rounded-xl text-sm ${r.success ? "bg-green-50" : "bg-red-50"}`}>
                    {r.success ? <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" /> : <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium truncate ${r.success ? "text-green-800" : "text-red-800"}`}>{r.customerName}</p>
                      <p className="text-xs text-gray-500 truncate">{r.message}</p>
                    </div>
                    <div className="flex flex-col items-end flex-shrink-0">
                      <span className="text-xs text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {r.timestamp}</span>
                      <span className="text-[10px] text-gray-400">{r.scanMethod === "QR_CAMERA" ? "📷 Kamera" : "⌨ Token"}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Attendance List */}
        {showAttendance && (
          <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2"><UserCheck className="w-4 h-4 text-emerald-600" /> Data Kehadiran</h3>
              <div className="flex items-center gap-2">
                {selectedEventId && (
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-medium flex items-center gap-1">
                    <Filter className="w-3 h-3" /> Filtered
                  </span>
                )}
                <button onClick={loadAttendance} className="text-xs text-blue-600 hover:underline">Refresh</button>
              </div>
            </div>
            {attendanceLoading ? (
              <div className="text-center py-8"><span className="animate-spin w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full inline-block" /></div>
            ) : filteredAttendance.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">Belum ada yang hadir</p>
            ) : (
              <>
                <p className="text-xs text-gray-500 mb-3">Total hadir: <span className="font-bold text-emerald-700">{filteredAttendance.length}</span> orang</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-2 font-medium">#</th>
                        <th className="pb-2 font-medium">Nama</th>
                        <th className="pb-2 font-medium hidden md:table-cell">Email</th>
                        <th className="pb-2 font-medium hidden md:table-cell">Kota</th>
                        <th className="pb-2 font-medium text-center">Status</th>
                        <th className="pb-2 font-medium text-center hidden md:table-cell">Metode</th>
                        <th className="pb-2 font-medium text-right">Waktu</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAttendance.map((a, idx) => (
                        <tr key={a.id} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="py-3 text-gray-400">{idx + 1}</td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-xs flex-shrink-0">
                                {a.customerName?.[0]?.toUpperCase() || "?"}
                              </div>
                              <span className="font-medium text-gray-800">{a.customerName}</span>
                            </div>
                          </td>
                          <td className="py-3 text-gray-500 text-xs hidden md:table-cell">{a.customerEmail}</td>
                          <td className="py-3 text-gray-500 text-xs hidden md:table-cell">{a.customerCity}</td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${a.status === "CONFIRMED" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                              {a.status}
                            </span>
                          </td>
                          <td className="py-3 text-center text-xs text-gray-400 hidden md:table-cell">
                            {a.scanMethod === "QR_CAMERA" ? "📷 Kamera" : "⌨ Token"}
                          </td>
                          <td className="py-3 text-right text-xs text-gray-400">
                            {new Date(a.scannedAt).toLocaleTimeString("id-ID")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <style jsx global>{`
        #qr-reader { border: none !important; border-radius: 0 !important; }
        #qr-reader video { border-radius: 0 !important; object-fit: cover !important; }
        #qr-reader img[alt="Info icon"] { display: none !important; }
        #qr-reader__dashboard_section, #qr-reader__dashboard_section_csr, #qr-reader__dashboard_section_fsr, #qr-reader__header_message, #qr-reader__status_span { display: none !important; }
        #qr-reader__scan_region { min-height: 320px !important; }
        #qr-reader__scan_region video { width: 100% !important; height: auto !important; }
        #qr-reader__scan_region > br { display: none !important; }
      `}</style>
    </main>
  );
}
