"use client";

import { useState } from "react";
import { PROVINCES } from "@/lib/indonesia";
import { ChevronDown, MapPin, X, Check } from "lucide-react";

interface MultiCitySelectProps {
  value: string[];
  onChange: (cities: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function MultiCitySelect({
  value,
  onChange,
  placeholder = "Pilih domisili / kota",
  disabled = false,
  className = "",
}: MultiCitySelectProps) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const allCities: { city: string; province: string }[] = [];
  PROVINCES.forEach((p) => p.cities.forEach((c) => allCities.push({ city: c, province: p.name })));

  const filtered = search
    ? allCities.filter(
        (c) =>
          c.city.toLowerCase().includes(search.toLowerCase()) ||
          c.province.toLowerCase().includes(search.toLowerCase())
      )
    : allCities;

  function toggle(city: string) {
    if (value.includes(city)) {
      onChange(value.filter((c) => c !== city));
    } else {
      onChange([...value, city]);
    }
  }

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={`w-full border border-gray-200 rounded-xl px-4 py-3 text-left bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 flex items-center justify-between disabled:opacity-40 ${
          value.length === 0 ? "text-gray-400" : "text-gray-800"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          <MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          {value.length === 0 ? placeholder : `${value.length} kota dipilih`}
        </span>
        <ChevronDown className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {value.map((city) => (
            <span
              key={city}
              className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs font-medium px-2.5 py-1 rounded-full"
            >
              <MapPin className="w-3 h-3" /> {city}
              <button
                type="button"
                onClick={() => toggle(city)}
                className="hover:text-emerald-900"
                aria-label={`Hapus ${city}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-hidden">
            <div className="p-2 border-b flex gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kota atau provinsi..."
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                autoFocus
              />
            </div>
            <div className="overflow-y-auto max-h-60">
              {filtered.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">Tidak ditemukan</p>
              ) : (
                filtered.map((c) => {
                  const selected = value.includes(c.city);
                  return (
                    <button
                      key={c.city}
                      type="button"
                      onClick={() => toggle(c.city)}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 flex items-center justify-between gap-2 ${
                        selected ? "bg-emerald-50 text-emerald-800 font-medium" : "text-gray-700"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>
                          {c.city}
                          <span className="block text-[11px] text-gray-400">{c.province}</span>
                        </span>
                      </span>
                      {selected && <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
