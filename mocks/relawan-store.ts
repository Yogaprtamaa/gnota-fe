import type {
  VolunteerApplicant,
  VolunteerPosting,
  VolunteerRequest,
} from "@/types/domain";

const requestSeed: VolunteerRequest[] = [
  {
    id: "vreq-01",
    proyekId: "prj-01",
    posisi: "Pengajar pendamping",
    jumlah: 4,
    keahlian: "Pendidikan dasar",
    mulai: "2026-02-01",
    selesai: "2026-12-20",
    status: "disetujui",
  },
  {
    id: "vreq-02",
    proyekId: "prj-03",
    posisi: "Tenaga medis relawan",
    jumlah: 2,
    keahlian: "Keperawatan",
    mulai: "2027-01-10",
    selesai: "2027-05-31",
    status: "diusulkan",
  },
];

const postingSeed: VolunteerPosting[] = [
  {
    id: "vpost-01",
    requestId: "vreq-01",
    proyekId: "prj-01",
    judul: "Relawan Pengajar Akhir Pekan",
    deskripsi:
      "Mendampingi belajar 40 anak asuh setiap Sabtu pagi di Bandung.",
    lokasi: "Bandung",
    status: "dibuka",
  },
  {
    id: "vpost-02",
    requestId: "vreq-01",
    proyekId: "prj-01",
    judul: "Mentor Belajar Online",
    deskripsi:
      "Mentoring matematika dan bahasa Inggris secara daring, 2 jam per minggu.",
    lokasi: "Daring",
    status: "dibuka",
  },
];

const applicantSeed: VolunteerApplicant[] = [
  {
    id: "vap-01",
    postingId: "vpost-01",
    nama: "Dinda Pratiwi",
    kontak: "0813-2222-0001",
    keahlian: "Guru SD",
    ketersediaan: "Sabtu pagi",
    status: "baru",
  },
  {
    id: "vap-02",
    postingId: "vpost-01",
    nama: "Bagas Prakoso",
    kontak: "0813-2222-0002",
    keahlian: "Mahasiswa pendidikan",
    ketersediaan: "Sabtu pagi",
    status: "diterima",
  },
  {
    id: "vap-03",
    postingId: "vpost-02",
    nama: "Citra Lestari",
    kontak: "0813-2222-0003",
    keahlian: "Tutor matematika",
    ketersediaan: "Rabu malam",
    status: "baru",
  },
];

let requestData: VolunteerRequest[] = [...requestSeed];
let postingData: VolunteerPosting[] = [...postingSeed];
let applicantData: VolunteerApplicant[] = [...applicantSeed];

export function listVolunteerRequest(): VolunteerRequest[] {
  return [...requestData];
}

export function createVolunteerRequest(
  input: Omit<VolunteerRequest, "id" | "status">,
): VolunteerRequest {
  const item: VolunteerRequest = {
    ...input,
    id: `vreq-${crypto.randomUUID().slice(0, 8)}`,
    status: "diusulkan",
  };
  requestData = [item, ...requestData];
  return item;
}

export function setStatusRequest(
  id: string,
  status: VolunteerRequest["status"],
): void {
  requestData = requestData.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
}

export function listVolunteerPosting(): VolunteerPosting[] {
  return [...postingData];
}

export function getVolunteerPosting(id: string): VolunteerPosting | undefined {
  return postingData.find((item) => item.id === id);
}

export function createVolunteerPosting(
  input: Omit<VolunteerPosting, "id" | "status">,
): VolunteerPosting {
  const item: VolunteerPosting = {
    ...input,
    id: `vpost-${crypto.randomUUID().slice(0, 8)}`,
    status: "dibuka",
  };
  postingData = [item, ...postingData];
  return item;
}

export function setStatusPosting(
  id: string,
  status: VolunteerPosting["status"],
): void {
  postingData = postingData.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
}

export function listApplicant(postingId?: string): VolunteerApplicant[] {
  const items = postingId
    ? applicantData.filter((item) => item.postingId === postingId)
    : applicantData;
  return [...items];
}

export function applyVolunteer(
  input: Omit<VolunteerApplicant, "id" | "status">,
): VolunteerApplicant {
  const item: VolunteerApplicant = {
    ...input,
    id: `vap-${crypto.randomUUID().slice(0, 8)}`,
    status: "baru",
  };
  applicantData = [item, ...applicantData];
  return item;
}

export function setStatusApplicant(
  id: string,
  status: VolunteerApplicant["status"],
): void {
  applicantData = applicantData.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
}
