"use client";

import { useState } from "react";
import { PROVINCES } from "@/lib/indonesia";
import { ChevronDown, MapPin } from "lucide-react";

interface CitySelectProps {
  value: string;
  onChange: (city: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function CitySelect({ value, onChange, placeholder = "Pilih kota", required = false, disabled = false, className = "" }: CitySelectProps) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const allCities: { city: string; province: string }[] = [];
  PROVINCES.forEach((p) => p.cities.forEach((c) => allCities.push({ city: c, province: p.name })));

  const filtered = search
    ? allCities.filter((c) => c.city.toLowerCase().includes(search.toLowerCase()) || c.province.toLowerCase().includes(search.toLowerCase()))
    : allCities;

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-left bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 flex items-center justify-between disabled:opacity-40 ${!value ? "text-gray-400" : "text-gray-800"}`}
      >
        <span className="flex items-center gap-2 truncate">
          {value ? <><MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {value}</> : placeholder}
        </span>
        <ChevronDown className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-72 overflow-hidden">
            <div className="p-2 border-b">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kota atau provinsi..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                autoFocus
              />
            </div>
            <div className="overflow-y-auto max-h-56">
              {filtered.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">Tidak ditemukan</p>
              ) : (
                filtered.map((c) => (
                  <button
                    key={c.city}
                    type="button"
                    onClick={() => { onChange(c.city); setOpen(false); setSearch(""); }}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 flex items-center gap-2 ${value === c.city ? "bg-emerald-100 text-emerald-800 font-medium" : "text-gray-700"}`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <div>
                      <p>{c.city}</p>
                      <p className="text-[11px] text-gray-400">{c.province}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function TargetCitySelect({ value, onChange, disabled = false }: { value: string; onChange: (city: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const allCities: { city: string; province: string }[] = [];
  PROVINCES.forEach((p) => p.cities.forEach((c) => allCities.push({ city: c, province: p.name })));

  const filtered = search
    ? allCities.filter((c) => c.city.toLowerCase().includes(search.toLowerCase()) || c.province.toLowerCase().includes(search.toLowerCase()))
    : allCities;

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-left bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 flex items-center justify-between disabled:opacity-40 ${!value ? "text-gray-400" : "text-gray-800"}`}
      >
        <span className="flex items-center gap-2 truncate">
          {value ? <><MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" /> {value}</> : "Target kota customer (opsional)"}
        </span>
        <ChevronDown className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-72 overflow-hidden">
            <div className="p-2 border-b flex gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kota..."
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                autoFocus
              />
              {value && (
                <button type="button" onClick={() => { onChange(""); setOpen(false); setSearch(""); }}
                  className="text-xs text-red-500 hover:text-red-700 px-2">Clear</button>
              )}
            </div>
            <div className="overflow-y-auto max-h-56">
              <button
                type="button"
                onClick={() => { onChange(""); setOpen(false); setSearch(""); }}
                className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 ${!value ? "bg-blue-100 text-blue-800 font-medium" : "text-gray-700"}`}
              >
                Semua Kota
              </button>
              {filtered.map((c) => (
                <button
                  key={c.city}
                  type="button"
                  onClick={() => { onChange(c.city); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 flex items-center gap-2 ${value === c.city ? "bg-blue-100 text-blue-800 font-medium" : "text-gray-700"}`}
                >
                  <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <div>
                    <p>{c.city}</p>
                    <p className="text-[11px] text-gray-400">{c.province}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
