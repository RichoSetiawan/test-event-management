export interface Province {
  name: string;
  cities: string[];
}

export const PROVINCES: Province[] = [
  {
    name: "Aceh",
    cities: ["Banda Aceh", "Langsa", "Lhokseumawe", "Sabang", "Subulussalam"],
  },
  {
    name: "Sumatera Utara",
    cities: ["Medan", "Binjai", "Tebing Tinggi", "Pematangsiantar", "Tanjungbalai", "Sibolga"],
  },
  {
    name: "Sumatera Barat",
    cities: ["Padang", "Bukittinggi", "Padang Panjang", "Payakumbuh", "Sawahlunto", "Solok"],
  },
  {
    name: "Riau",
    cities: ["Pekanbaru", "Dumai"],
  },
  {
    name: "Jambi",
    cities: ["Jambi", "Sungai Penuh"],
  },
  {
    name: "Sumatera Selatan",
    cities: ["Palembang", "Prabumulih", "Lubuklinggau", "Pagar Alam"],
  },
  {
    name: "Bengkulu",
    cities: ["Bengkulu"],
  },
  {
    name: "Lampung",
    cities: ["Bandar Lampung", "Metro"],
  },
  {
    name: "Kep. Bangka Belitung",
    cities: ["Pangkal Pinang"],
  },
  {
    name: "Kep. Riau",
    cities: ["Batam", "Tanjung Pinang"],
  },
  {
    name: "DKI Jakarta",
    cities: ["Jakarta Pusat", "Jakarta Utara", "Jakarta Barat", "Jakarta Selatan", "Jakarta Timur", "Kepulauan Seribu"],
  },
  {
    name: "Jawa Barat",
    cities: ["Bandung", "Bogor", "Bekasi", "Depok", "Cimahi", "Cirebon", "Tasikmalaya", "Sukabumi", "Karawang", "Purwakarta", "Subang", "Indramayu", "Garut", "Sumedang", "Majalaya"],
  },
  {
    name: "Jawa Tengah",
    cities: ["Semarang", "Solo", "Pekalongan", "Tegal", "Magelang", "Purwokerto", "Kudus", "Brebes", "Sukoharjo", "Demak", "Klaten"],
  },
  {
    name: "DI Yogyakarta",
    cities: ["Yogyakarta", "Sleman", "Bantul", "Gunung Kidul", "Kulon Progo"],
  },
  {
    name: "Jawa Timur",
    cities: ["Surabaya", "Malang", "Batu", "Kediri", "Blitar", "Madiun", "Probolinggo", "Pasuruan", "Mojokerto", "Jember", "Lumajang", "Banyuwangi", "Tulungagung", "Trenggalek", "Nganjuk", "Bojonegoro", "Tuban", "Sidoarjo", "Gresik", "Lamongan", "Ponorogo", "Pacitan", "Magetan", "Ngawi", "Situbondo"],
  },
  {
    name: "Banten",
    cities: ["Serang", "Tangerang", "Tangerang Selatan", "Cilegon", "South Tangerang", "Lebak", "Pandeglang"],
  },
  {
    name: "Bali",
    cities: ["Denpasar", "Badung", "Gianyar", "Tabanan", "Karangasem", "Buleleng", "Klungkung", "Jembrana"],
  },
  {
    name: "Nusa Tenggara Barat",
    cities: ["Mataram", "Bima", "Lombok", "Sumbawa"],
  },
  {
    name: "Nusa Tenggara Timur",
    cities: ["Kupang", "Ende", "Maumere", "Labuan Bajo", "Atambua"],
  },
  {
    name: "Kalimantan Barat",
    cities: ["Pontianak", "Singkawang"],
  },
  {
    name: "Kalimantan Tengah",
    cities: ["Palangkaraya", "Banjarmasin"],
  },
  {
    name: "Kalimantan Selatan",
    cities: ["Banjarmasin", "Banjarbaru", "Martapura", "Barabai", "Tapin"],
  },
  {
    name: "Kalimantan Timur",
    cities: ["Samarinda", "Balikpapan", "Bontang", "Tarakan"],
  },
  {
    name: "Kalimantan Utara",
    cities: ["Tanjung Selor", "Tarakan", "Nunukan"],
  },
  {
    name: "Sulawesi Utara",
    cities: ["Manado", "Bitung", "Tomohon", "Kotamobagu"],
  },
  {
    name: "Sulawesi Tengah",
    cities: ["Palu", "Donggala", "Poso", "Morowali"],
  },
  {
    name: "Sulawesi Selatan",
    cities: ["Makassar", "Parepare", "Palopo", "Gowa", "Takalar", "Jeneponto", "Bulukumba", "Sinjai", "Maros", "Pangkep", "Barru", "Soppeng", "Wajo", "Pinrang", "Enrekang", "Luwu", "Toraja"],
  },
  {
    name: "Sulawesi Tenggara",
    cities: ["Kendari", "Bau-Bau", "Kolaka", "Unaaha"],
  },
  {
    name: "Gorontalo",
    cities: ["Gorontalo"],
  },
  {
    name: "Sulawesi Barat",
    cities: ["Mamuju", "Majene", "Polewali"],
  },
  {
    name: "Maluku",
    cities: ["Ambon", "Tual", "Namrole", "Masohi"],
  },
  {
    name: "Maluku Utara",
    cities: ["Sofifi", "Ternate", "Tidore", "Sahu"],
  },
  {
    name: "Papua",
    cities: ["Jayapura", "Merauke", "Timika", "Sentani", "Wamena"],
  },
  {
    name: "Papua Barat",
    cities: ["Manokwari", "Sorong", "Fakfak", "Raja Ampat", "Bintuni"],
  },
  {
    name: "Papua Tengah",
    cities: ["Nabire", "Timika", "Puncak Jaya"],
  },
  {
    name: "Papua Pegunungan",
    cities: ["Wamena", "Jayawijaya"],
  },
  {
    name: "Papua Selatan",
    cities: ["Merauke", "Boven Digoel", "Mappi", "Asmat"],
  },
  {
    name: "Papua Barat Daya",
    cities: ["Sorong", "Raja Ampat", "Tambrauw", "Maybrat", "Sorong Selatan"],
  },
];

export function getAllCities(): string[] {
  const cities: string[] = [];
  PROVINCES.forEach((p) => p.cities.forEach((c) => cities.push(c)));
  return Array.from(new Set(cities)).sort();
}

export function findProvinceByCity(city: string): string | undefined {
  return PROVINCES.find((p) => p.cities.includes(city))?.name;
}
