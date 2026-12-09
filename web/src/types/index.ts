/**
 * ============================================================
 *  TIPE DATA DOMAIN TB MATE — DASHBOARD FASKES
 * ============================================================
 * File ini adalah "kontrak" antara frontend dan backend.
 * Penjelasan lengkap setiap endpoint ada di docs/API_CONTRACT.md.
 * Semua tanggal dikirim sebagai string ISO-8601 (mis. "2026-08-10T07:00:00+07:00").
 * Semua ID berupa string.
 */

// ---------- Umum ----------
export type ISODate = string

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export interface ListParams {
  q?: string
  page?: number
  pageSize?: number
}

// ---------- Auth ----------
export type UserRole = 'nakes' | 'admin_faskes'

export interface Facility {
  id: string
  name: string // "RSUA Surabaya"
  type: string // "Rumah Sakit" | "Puskesmas" | ...
  city: string
  /** Nama lengkap, mis. "RS Universitas Airlangga" (dipakai di halaman Pilih Akses) */
  fullName?: string | null
  /** URL logo faskes (opsional). Jika kosong, frontend menampilkan ikon generik. */
  logoUrl?: string | null
}

/** Peran/akses yang dapat dipilih setelah login (halaman "Pilih Akses Anda") */
export interface AccessRole {
  id: string // mis. "petugas_monitoring"
  name: string // "Petugas Monitoring TB"
  description: string
  modules: string[] // ["Dashboard Utama", "Manajemen Pasien", ...]
}

export interface User {
  id: string
  name: string
  title: string // "Petugas Program TB", "Dokter Spesialis Paru"
  email: string
  role: UserRole
  avatarUrl?: string | null
  facility: Facility
  /** Daftar akses yang dimiliki user. Jika kosong/tidak ada, frontend memakai satu akses bawaan. */
  accessRoles?: AccessRole[]
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

// ---------- Enum domain ----------
/** Fase pengobatan TB */
export type TreatmentPhase = 'intensif' | 'lanjutan'
/** Jenis TB: Sensitif Obat / Resistan Obat */
export type TbType = 'SO' | 'RO'
/** Status prioritas pasien (hasil Pattern-Based Priority Engine) */
export type PriorityLevel = 'prioritas_tinggi' | 'perhatian' | 'normal'
/** Tingkat triase gejala (Rule-Based Symptom Triage) */
export type TriageLevel = 'merah' | 'kuning' | 'hijau'
/** Status akhir pengobatan */
export type TreatmentOutcome = 'aktif' | 'sembuh' | 'pengobatan_lengkap' | 'ltfu' | 'gagal' | 'meninggal' | 'pindah'
export type Gender = 'L' | 'P'

// ---------- Kader / PMO ----------
export type KaderStatus = 'aktif_online' | 'kunjungan_rumah' | 'istirahat' | 'offline'

export interface KaderRef {
  id: string
  name: string
  wilayah: string
}

export interface Kader extends KaderRef {
  phone: string
  status: KaderStatus
  patientCount: number
  /** % follow-up yang selesai (resolved) */
  successRate: number
  followUpDone: number
  followUpPending: number
  visitsToday: number
  joinedAt: ISODate
  avatarUrl?: string | null
}

export interface KaderDetail extends Kader {
  email?: string | null
  address?: string | null
  /** lama aktif dalam bulan */
  activeMonths: number
  /** kunjungan rumah bulan ini */
  visitsThisMonth: { done: number; total: number }
  patients: PatientListItem[]
  recentActivities: { id: string; at: ISODate; text: string }[]
}

export interface KaderSummary {
  totalActive: number
  visitsToday: number
  avgSuccessRate: number
  onBreak: number
}

export interface CreateKaderPayload {
  name: string
  phone: string
  wilayah: string
  email?: string
  address?: string
}

// ---------- Pasien ----------
export interface PatientRef {
  id: string // mis. "TB-RSUA-012"
  name: string
  age: number
  gender: Gender
}

export interface PatientListItem extends PatientRef {
  phase: TreatmentPhase
  tbType: TbType
  priority: PriorityLevel
  /** Kepatuhan minum obat (0-100) */
  adherence: number
  kader: KaderRef | null
  treatmentDay: number
  totalDays: number
  outcome: TreatmentOutcome
  lastConfirmationAt: ISODate | null
}

export interface PatientDetail extends PatientListItem {
  nik: string // sudah dimasking oleh backend, mis. "3578********0003"
  phone: string
  address: string
  startDate: ISODate
  intensivePhaseEnd: ISODate
  nextControlDate: ISODate | null
  /** Faktor risiko LTFU nasional (Azam et al., 2026) */
  riskFactors: string[]
  priorityReasons: string[]
  regimen: { drug: string; dose: string; time: string }[]
  stats: { taken: number; missed: number; streak: number }
  consentShareWithKader: boolean
}

export type DoseStatus = 'diminum' | 'terlambat' | 'terlewat' | 'belum'

export interface AdherenceDay {
  date: ISODate // YYYY-MM-DD
  status: DoseStatus
  confirmedAt?: ISODate | null
  method?: 'video' | 'kader' | 'offline_sync' | null
}

export interface SymptomReport {
  id: string
  reportedAt: ISODate
  symptoms: string[]
  triage: TriageLevel
  note?: string | null
  photoUrl?: string | null
  handledBy?: string | null
  status: 'baru' | 'ditinjau' | 'selesai'
}

export type FollowUpMethod = 'telepon' | 'chat' | 'kunjungan_rumah'
export type FollowUpResult = 'resolved' | 'monitoring' | 'eskalasi'

export interface FollowUp {
  id: string
  at: ISODate
  by: string // nama kader / nakes
  method?: FollowUpMethod
  note: string
  result: FollowUpResult
}

export interface TimelineEvent {
  id: string
  at: ISODate
  title: string
  description?: string
  kind: 'mulai' | 'fase' | 'kontrol' | 'eskalasi' | 'catatan' | 'selesai'
  /** status tahap terapi dari backend: selesai | berjalan | menunggu */
  state?: 'selesai' | 'berjalan' | 'menunggu'
}

export interface PatientSummary {
  total: number
  intensif: number
  lanjutan: number
  ltfuRisk: number
}

export interface PatientListParams extends ListParams {
  phase?: TreatmentPhase | 'semua'
  priority?: PriorityLevel | 'semua'
  kaderId?: string
  sort?: 'priority' | 'adherence_asc' | 'adherence_desc' | 'name'
}

export interface CreatePatientPayload {
  name: string
  nik: string
  gender: Gender
  birthDate: string
  phone: string
  address: string
  tbType: TbType
  startDate: string
  kaderId: string
  riskFactors: string[]
}

// ---------- Dashboard ----------
export interface DashboardSummary {
  activePatients: number
  intensivePct: number
  continuationPct: number
  adherenceRate: number
  /** perubahan kepatuhan vs bulan lalu, poin persen */
  adherenceDelta: number
  highRiskCount: number
  activeKader: number
  avgPatientsPerKader: number
  lastSyncAt: ISODate
}

export type ActivityType =
  | 'video_dikirim'
  | 'video_terverifikasi'
  | 'efek_samping'
  | 'dosis_terlewat'
  | 'offline_sync'
  | 'follow_up'
  | 'keluhan'

export type ActivityStatus = 'terverifikasi' | 'ditinjau' | 'tersinkron' | 'perlu_tinjau' | 'diteruskan' | 'baru'

export interface ActivityEvent {
  id: string
  type: ActivityType
  patient: Pick<PatientRef, 'id' | 'name'>
  message: string
  at: ISODate
  status: ActivityStatus
  /** URL video VOT jika ada (untuk tombol "Lihat") */
  mediaUrl?: string | null
  /** hasil verifikasi otomatis VDOT (untuk tipe video_*) */
  verification?: { verified: boolean; note: string } | null
}

export type ActivityFilter = 'semua' | 'dosis_terlewat' | 'efek_samping'

export interface TrendPoint {
  month: string // "2026-03"
  label: string // "Mar"
  adherence: number // %
  ltfu: number // jumlah / %
  highRisk?: number
}

export interface KaderWorkload {
  kader: KaderRef
  patients: number
  followUpDone: number
  followUpPending: number
  /** % follow-up selesai bulan ini */
  successRate: number
}

// ---------- Intervensi ----------
export type InterventionStatus = 'baru' | 'ditangani_kader' | 'dieskalasi' | 'selesai'

export interface Intervention {
  id: string
  patient: PatientRef
  priority: PriorityLevel
  triage: TriageLevel | null
  problem: string // "Lewat 3 Dosis Berturut-turut"
  phase: TreatmentPhase
  kader: KaderRef | null
  source: string // "Mobile App 1-Tap & VDOT Sync"
  createdAt: ISODate
  /** batas waktu respons kader (Timeout Escalation) */
  dueAt: ISODate | null
  status: InterventionStatus
}

/** GET /interventions/:id — dipakai modal "Detail" & "Form Eskalasi Medis" */
export interface InterventionDetail extends Intervention {
  patientPhone: string | null
  patientAddress: string | null
  /** 7 hari minggu berjalan, Senin → Minggu */
  weekDoses: { date: ISODate; status: DoseStatus }[]
  /** riwayat efek samping yang dilaporkan, terbaru dulu */
  sideEffects: string[]
  kaderNote: string | null
}

export interface InterventionSummary {
  prioritasTinggi: number
  perhatian: number
  followUpKader: number
  total: number
}

export interface InterventionListParams extends ListParams {
  priority?: PriorityLevel | 'semua'
  status?: InterventionStatus | 'aktif'
  /** "priority" = urut prioritas lalu terbaru; default = urutan dari backend */
  sort?: 'priority'
}

export interface EscalatePayload {
  /** opsional — catatan untuk dokter */
  note?: string
  doctorName?: string
  scheduleAt?: string // ISO
  urgency: 'segera' | 'terjadwal'
}

export interface ReassignPayload {
  kaderId: string
  reason: string
}

// ---------- Laporan ----------
export interface ReportSummary {
  period: string // "2026-08"
  adherenceRate: number
  adherenceDelta: number
  ltfuCount: number
  activeCohort: number
  intensivePct: number
  successCases: number
}

export interface PhaseDistribution {
  intensif: number
  lanjutan: number
}

export interface SitbTemplate {
  code: string // "TB07"
  name: string // "Register Pasien TB"
  /** jumlah catatan untuk periode terpilih; null jika tidak relevan */
  recordCount: number | null
  /** keterangan pengganti jumlah catatan, mis. "Periode Jul-Ags 2026" */
  periodLabel?: string | null
  formats: ('xlsx' | 'pdf' | 'csv')[]
}

export interface SitbImportResult {
  imported: number
  updated: number
  skipped: number
  errors: { row: number; message: string }[]
}

// ---------- Notifikasi ----------
export interface AppNotification {
  id: string
  title: string
  body: string
  at: ISODate
  read: boolean
  level: 'darurat' | 'peringatan' | 'info'
  link?: string | null // route frontend, mis. "/pasien/TB-RSUA-012"
}

// ---------- Pengaturan ----------
export interface NakesSettings {
  faskes: { kode: string; nama: string; namaLengkap?: string; alamat: string; telepon: string; email: string; penanggungJawab: string }
  integrasi: { nama: string; status: string }[]
  preferensi: { notifikasiPushDarurat: boolean; sinkronOtomatis: boolean; wajibVdot: boolean }
  auditLog: { waktu: string; user: string; aksi: string }[]
}
