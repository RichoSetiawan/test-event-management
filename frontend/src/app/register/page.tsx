"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PROVINCES, findProvinceByCity } from "@/lib/indonesia";
import { MapPin, ChevronDown } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", city: "", username: "", password: "" });
  const [selectedProvince, setSelectedProvince] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const citiesInProvince = PROVINCES.find((p) => p.name === selectedProvince)?.cities || [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.city) { setError("Pilih kota domisili"); return; }
    setError("");
    setLoading(true);
    const success = await register(form);
    setLoading(false);
    if (success) router.push("/customer");
    else setError("Register gagal, coba lagi");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center text-emerald-800 mb-6">Register Akun Baru</h1>
        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
            <input type="text" placeholder="Nama lengkap" value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" placeholder="email@contoh.com" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
            <input type="text" placeholder="08xxxxxxxxxx" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
          </div>

          {/* Province Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Provinsi</label>
            <div className="relative">
              <select value={selectedProvince}
                onChange={(e) => {
                  setSelectedProvince(e.target.value);
                  setForm({ ...form, city: "" });
                }}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10">
                <option value="">-- Pilih Provinsi --</option>
                {PROVINCES.map((p) => (
                  <option key={p.name} value={p.name}>{p.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* City Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kota / Kabupaten</label>
            <div className="relative">
              <select value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                disabled={!selectedProvince}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10 disabled:opacity-40 disabled:cursor-not-allowed">
                <option value="">
                  {selectedProvince ? "-- Pilih Kota --" : "Pilih provinsi terlebih dahulu"}
                </option>
                {citiesInProvince.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
            {form.city && (
              <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {form.city}, {selectedProvince}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input type="text" placeholder="Username untuk login" value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" placeholder="Minimal 6 karakter" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required minLength={6} />
          </div>

          <button type="submit" disabled={loading || !form.city}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl hover:bg-emerald-700 disabled:opacity-50 font-medium">
            {loading ? "Loading..." : "Register"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          Sudah punya akun? <Link href="/login" className="text-emerald-600 hover:underline">Login</Link>
        </p>
      </div>
    </main>
  );
}
