/**
 * ============================================================
 *  BENTUK JSON DARI BACKEND (kontrak API bersama)
 * ============================================================
 * Sumber kebenaran: /docs/API.md bagian "Tenaga Kesehatan (Dashboard web)".
 * Aplikasi HP (pasien & kader) dan dashboard web ini memakai SATU backend.
 *
 * Field bertanda `?` adalah TAMBAHAN OPSIONAL yang dipakai UI web supaya
 * tampilannya selengkap Figma. Backend boleh tidak mengirimkannya — mapper
 * di `mappers.ts` akan memakai nilai bawaan yang aman.
 */

export type Risiko = 'tinggi' | 'perhatian' | 'normal'
export type FaseLabel = 'Fase Intensif' | 'Fase Lanjutan'
export type KaderStatusLabel = 'Aktif Online' | 'Kunjungan Rumah' | 'Istirahat'

/** Objek intervensi / pasien faskes (GET /nakes/intervensi, GET /nakes/pasien) */
export interface PasienObj {
  id: string
  nama: string
  usia: number
  risiko: Risiko
  masalah: string
  fase: FaseLabel
  kader: string // nama kader, mis. "Bu Rara"
  wilayah: string
  sumber: string
  waktu: string // "2 jam lalu"
  alamat?: string
  telepon?: string
  terakhirDipantau?: string
  dosisMinggu?: boolean[] // 7 nilai Senin–Minggu
  efekSamping?: { tanggal: string; isi: string }[]
  catatanKader?: string
  kepatuhan?: number // wajib di /nakes/pasien

  // ---- tambahan opsional ----
  kaderId?: string // dipakai filter ?kaderId= dan reassign
  gender?: 'L' | 'P'
  triase?: 'merah' | 'kuning' | 'hijau'
  dibuatPada?: string // ISO; bila ada dipakai menggantikan parsing `waktu`
  batasWaktu?: string // ISO; batas tindak lanjut (label "Lewat batas")
  status?: 'baru' | 'ditangani_kader' | 'dieskalasi' | 'selesai'
  jenisTb?: 'SO' | 'RO'
  hariKe?: number
  totalHari?: number
  hasil?: 'aktif' | 'sembuh' | 'pengobatan_lengkap' | 'ltfu' | 'gagal' | 'meninggal' | 'pindah'
  konfirmasiTerakhir?: string | null // ISO
}

export interface PasienDetailObj extends PasienObj {
  timeline: { label: string; waktu: string; status: 'selesai' | 'berjalan' | 'menunggu' }[]
  kepatuhanMingguan: { minggu: string; persen: number }[]
  followUp: { id: number | string; tanggal: string; oleh: string; catatan: string; status: 'dipantau' | 'selesai' | 'eskalasi'; metode?: 'telepon' | 'chat' | 'kunjungan_rumah' }[]

  // ---- tambahan opsional ----
  nik?: string // sudah dimasking backend
  mulai?: string // ISO
  akhirFaseIntensif?: string // ISO
  kontrolBerikutnya?: string | null // ISO
  faktorRisiko?: string[]
  alasanPrioritas?: string[]
  regimen?: { obat: string; dosis: string; waktu: string }[]
  statistik?: { diminum: number; terlewat: number; beruntun: number }
  persetujuanKader?: boolean
  laporanKeluhan?: {
    id: string
    waktu: string // ISO
    gejala: string[]
    triase: 'merah' | 'kuning' | 'hijau'
    catatan?: string | null
    foto?: string | null // URL foto kondisi (bertanda tangan, berlaku terbatas)
    ditanganiOleh?: string | null
    status: 'baru' | 'ditinjau' | 'selesai'
  }[]
}

/** GET /nakes/pasien/:id/kepatuhan?bulan=YYYY-MM  (opsional, untuk kalender kepatuhan) */
export interface KepatuhanHariObj {
  tanggal: string // YYYY-MM-DD
  status: 'diminum' | 'terlambat' | 'terlewat' | 'belum'
  dikonfirmasiPada?: string | null
  metode?: 'video' | 'kader' | 'offline_sync' | null
}

export interface KaderObj {
  id: string
  nama: string
  status: KaderStatusLabel
  wilayah: string
  pasien: number
  bergabung: string // "Jan 2024"
  sukses: number
  telepon: string
  email: string
  bulanAktif: number
  kunjunganHariIni: number
  kunjunganSelesai: number

  // ---- tambahan opsional ----
  bergabungPada?: string // ISO
  followUpSelesai?: number
  followUpTertunda?: number
  kunjunganBulanIni?: { selesai: number; target: number }
}

export interface TelemetriObj {
  id: number | string
  tipe: 'vdot' | 'efek' | 'dosis' | 'sync' | 'verif'
  pasien: string
  pasienId: string
  isi: string
  waktu: string
  status: 'terverifikasi' | 'diteruskan' | 'tersinkron' | null
  video?: boolean
  videoUrl?: string // ada bila video: true
  // ---- tambahan opsional ----
  dibuatPada?: string // ISO
  verifikasi?: { terverifikasi: boolean; catatan: string }
}

export interface TrenObj {
  bulan: string[]
  semua: number[]
  intensif: number[]
  lanjutan: number[]
  ltfu: number[]
}

export interface DashboardObj {
  ringkasan: {
    pasienAktif: number
    kepatuhan: number
    kepatuhanDelta: number
    risikoTinggi: number
    kaderAktif: number
    intensif: number
    lanjutan: number
    ltfu: number
    kasusSukses: number
    rataPasienKader: number
    followUpKader: number
    terakhirSinkron?: string // ISO (opsional)
  }
  telemetri: TelemetriObj[]
  prioritas: PasienObj[]
  tren: TrenObj
  bebanKader: KaderObj[]
}

export interface IntervensiResp {
  data: PasienObj[]
}

export interface PasienListResp {
  ringkasan: { total: number; intensif: number; lanjutan: number; risikoLtfu: number }
  data: PasienObj[]
}

export interface KaderListResp {
  ringkasan: { total: number; kunjunganHariIni: number; rataSukses: number; tidakAktif: number }
  data: KaderObj[]
}

export interface TemplateObj {
  id: string // "tb07"
  kode: string // "TB07"
  nama: string
  info: string // "1.092 catatan · Excel (.xlsx)"
}

export interface LaporanObj {
  ringkasan: {
    kepatuhan: number
    kepatuhanDelta: number
    ltfu: number
    kohortAktif: number
    intensifPersen: number
    kasusSukses: number
    intensif: number
    lanjutan: number
  }
  tren: TrenObj
  template: TemplateObj[]
}

export interface PengaturanObj {
  faskes: { kode: string; nama: string; namaLengkap?: string; alamat: string; telepon: string; email: string; penanggungJawab: string }
  integrasi: { nama: string; status: string }[]
  preferensi: { notifikasiPushDarurat: boolean; sinkronOtomatis: boolean; wajibVdot: boolean }
  auditLog: { waktu: string; user: string; aksi: string }[]
}

/** User dari POST /auth/login (portal "nakes") dan GET /auth/me */
export interface UserObj {
  id: string
  nama: string
  email: string
  role: 'nakes'
  jabatan?: string
  faskes?: string // "RSUA Surabaya"
  faskesLengkap?: string // "RS Universitas Airlangga"
  foto?: string | null
}
