export interface IndonesiaRegionNode {
  id: string;
  name: string;
  program: string;
  childrenCount: number;
  lon: number;
  lat: number;
  rabHeight: number;
  launchDelay: number;
}

export const HUB_COORD: [number, number] = [106.85, -6.2];

export const INDONESIA_REGIONS: IndonesiaRegionNode[] = [
  {
    id: "aceh-sumut",
    name: "Aceh & Sumut",
    program: "Beasiswa SD–SMP",
    childrenCount: 140,
    lon: 97.6,
    lat: 3.4,
    rabHeight: 0.78,
    launchDelay: 0.0,
  },
  {
    id: "sumsel",
    name: "Sumatra Selatan",
    program: "Seragam & Buku",
    childrenCount: 95,
    lon: 104.3,
    lat: -2.9,
    rabHeight: 0.56,
    launchDelay: 0.05,
  },
  {
    id: "jabar",
    name: "Jawa Barat",
    program: "Beasiswa Anak Asuh",
    childrenCount: 210,
    lon: 107.8,
    lat: -6.95,
    rabHeight: 0.96,
    launchDelay: 0.02,
  },
  {
    id: "jateng",
    name: "Jawa Tengah & DIY",
    program: "Renovasi Ruang Belajar",
    childrenCount: 165,
    lon: 110.5,
    lat: -7.35,
    rabHeight: 0.84,
    launchDelay: 0.07,
  },
  {
    id: "kalteng",
    name: "Kalimantan Tengah",
    program: "Klinik Anak & Gizi",
    childrenCount: 120,
    lon: 113.9,
    lat: -1.9,
    rabHeight: 0.68,
    launchDelay: 0.11,
  },
  {
    id: "sulsel",
    name: "Sulawesi Selatan",
    program: "Vokasi Pelajar & Pemuda",
    childrenCount: 110,
    lon: 119.9,
    lat: -4.4,
    rabHeight: 0.64,
    launchDelay: 0.15,
  },
  {
    id: "ntt",
    name: "Nusa Tenggara Timur",
    program: "Beasiswa Pelosok",
    childrenCount: 135,
    lon: 121.6,
    lat: -8.6,
    rabHeight: 0.74,
    launchDelay: 0.19,
  },
  {
    id: "papua",
    name: "Papua",
    program: "Perlengkapan Sekolah",
    childrenCount: 105,
    lon: 136.8,
    lat: -4.1,
    rabHeight: 0.72,
    launchDelay: 0.24,
  },
];
