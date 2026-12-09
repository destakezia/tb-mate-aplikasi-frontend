/**
 * Database tiruan (in-memory) untuk mode VITE_USE_MOCK=true.
 * Data dibangkitkan secara deterministik (seed tetap) agar konsisten setiap reload.
 * Perubahan (eskalasi, re-assign, tambah pasien) bertahan selama tab terbuka.
 */
import { addDays, format, subDays, subHours, subMinutes, subMonths } from 'date-fns'
import type {
  ActivityEvent,
  AppNotification,
  NakesSettings,
  Intervention,
  Kader,
  KaderStatus,
  PatientListItem,
  PriorityLevel,
  TreatmentPhase,
  User,
} from '@/types'

// ---------- RNG deterministik ----------
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function hash(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}
const r = rng(20260810)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(r() * arr.length)]
const between = (min: number, max: number) => Math.round(min + r() * (max - min))

const now = new Date()
const iso = (d: Date) => d.toISOString()

// ---------- Faskes & user ----------
export const facility = { id: 'fk-rsua', name: 'RSUA Surabaya', fullName: 'RS Universitas Airlangga', type: 'Rumah Sakit', city: 'Surabaya', logoUrl: null }

export const currentUser: User = {
  id: 'u-001',
  name: 'dr. Retno Indah',
  title: 'Petugas Monitoring TB',
  email: 'nakes@rsua.id',
  role: 'nakes',
  facility,
  accessRoles: [
    {
      id: 'petugas_monitoring',
      name: 'Petugas Monitoring TB',
      description: 'Memantau kondisi pasien, kepatuhan pengobatan, tindak lanjut, dan intervensi.',
      modules: ['Dashboard Utama', 'Manajemen Pasien', 'Intervensi & Prioritas', 'Manajemen Kader', 'Pelaporan'],
    },
  ],
}

// ---------- Kader ----------
const FEMALE = ['Tutik', 'Wati', 'Lilis', 'Endang', 'Sri', 'Nur', 'Ratih', 'Indah', 'Lina', 'Murni', 'Yanti', 'Siska', 'Eka', 'Fitri', 'Umi', 'Ika', 'Heni', 'Nanik', 'Asri', 'Desi', 'Erna', 'Ningsih']
const MALE = ['Joko', 'Hadi', 'Anto', 'Eko', 'Bambang', 'Yusuf', 'Hendra', 'Arif', 'Imam', 'Didik', 'Teguh', 'Wahyu', 'Fajar', 'Rizal', 'Andi', 'Gunawan', 'Sugi', 'Toni', 'Dimas', 'Bagus']
const WILAYAH = ['Wilayah A', 'Wilayah B', 'Wilayah C', 'Wilayah D', 'Wilayah E', 'Wilayah F']

// [nama, wilayah, status, bergabung, follow-up selesai %, target jumlah pasien, email]
const fixedKader: Array<[string, string, KaderStatus, string, number, number, string]> = [
  ['Bu Rara', 'Wilayah A', 'kunjungan_rumah', '2024-01-12', 94, 18, 'rararahayu@tbmate.id'],
  ['Pak Dodi', 'Wilayah B', 'aktif_online', '2024-03-04', 89, 15, 'dodi@tbmate.id'],
  ['Bu Sari', 'Wilayah C', 'kunjungan_rumah', '2024-02-19', 91, 14, 'sari@tbmate.id'],
  ['Pak Bima', 'Wilayah D', 'aktif_online', '2024-01-22', 96, 16, 'bima@tbmate.id'],
  ['Bu Rina', 'Wilayah E', 'istirahat', '2024-04-08', 87, 12, 'rina@tbmate.id'],
  ['Bu Yuli', 'Wilayah A', 'aktif_online', '2024-01-15', 94, 18, 'yuli@tbmate.id'],
]
const FULL_NAMES: Record<string, string> = { 'Bu Rara': 'Bu Rara Rahayu' }
export const kaderFullName = (n: string) => FULL_NAMES[n] ?? n
export const kaderEmail = new Map<string, string>()

export const kaders: Kader[] = []
fixedKader.forEach(([name, wilayah, status, joined, rate, , email], i) => {
  const k = makeKader(`KD-${String(i + 1).padStart(3, '0')}`, name, wilayah, status, joined)
  k.successRate = rate
  kaders.push(k)
  kaderEmail.set(k.id, email)
})
const usedNames = new Set(fixedKader.map((k) => k[0]))
for (let i = fixedKader.length; i < 50; i++) {
  const female = r() > 0.4
  let name = `${female ? 'Bu' : 'Pak'} ${female ? pick(FEMALE) : pick(MALE)}`
  for (let n = 0; usedNames.has(name); n++) name = `${name.split(' ').slice(0, 2).join(' ')} ${'ABCDEFGHIJKLMNOPRSTW'[n % 20]}.`
  usedNames.add(name)
  const status: KaderStatus = i === 21 ? 'istirahat' : i % 17 === 3 ? 'kunjungan_rumah' : 'aktif_online'
  kaders.push(makeKader(`KD-${String(i + 1).padStart(3, '0')}`, name, pick(WILAYAH), status, format(subDays(now, between(120, 900)), 'yyyy-MM-dd')))
}

function makeKader(id: string, name: string, wilayah: string, status: KaderStatus, joined: string): Kader {
  const done = between(30, 90)
  const pending = between(0, 6)
  return {
    id,
    name,
    wilayah,
    phone: `+62 8${between(11, 59)}-${between(1000, 9999)}-${between(1000, 9999)}`,
    status,
    patientCount: 0, // dihitung setelah pasien dibuat
    successRate: between(91, 98),
    followUpDone: done,
    followUpPending: pending,
    visitsToday: status === 'kunjungan_rumah' ? 1 : 0,
    joinedAt: `${joined}T08:00:00+07:00`,
  }
}
kaders[0].phone = '+62 812-3456-7890'

// ---------- Pasien ----------
const P_FEMALE = ['Wulan', 'Ayu', 'Lestari', 'Rahayu', 'Puspita', 'Nanda', 'Fitria', 'Anisa', 'Kartini', 'Suminah', 'Yuliana', 'Mega', 'Tri', 'Asih', 'Lina', 'Rosa']
const P_MALE = ['Hartono', 'Supriadi', 'Bayu', 'Gilang', 'Joko', 'Darmawan', 'Samsul', 'Wawan', 'Ilham', 'Rizky', 'Heru', 'Yoga', 'Sutrisno', 'Fikri', 'Adi']

type Seed = [string, number, 'L' | 'P', TreatmentPhase, PriorityLevel, number, number, number, string]
// [nama, usia, gender, fase, prioritas, kepatuhan, index kader, hari ke-, ID]  — mengikuti Figma
const fixedPatients: Seed[] = [
  ['Alya Putri', 22, 'P', 'intensif', 'prioritas_tinggi', 57, 0, 32, 'TB-RSUA-092'],
  ['Bu Marlina', 38, 'P', 'intensif', 'perhatian', 57, 1, 21, 'TB-RSUA-114'],
  ['Pak Rudi', 52, 'L', 'lanjutan', 'prioritas_tinggi', 14, 2, 96, 'TB-RSUA-057'],
  ['Bu Dewi', 29, 'P', 'intensif', 'perhatian', 71, 5, 30, 'TB-RSUA-203'],
  ['Pak Sugeng', 61, 'L', 'lanjutan', 'normal', 100, 3, 140, 'TB-RSUA-178'],
  ['Pak Budi', 34, 'L', 'intensif', 'normal', 100, 5, 45, 'TB-RSUA-031'],
  ['Bu Siti', 42, 'P', 'intensif', 'prioritas_tinggi', 29, 1, 26, 'TB-RSUA-089'],
  ['Bu Ani', 55, 'P', 'lanjutan', 'normal', 86, 2, 110, 'TB-RSUA-155'],
  ['Pak Slamet', 45, 'L', 'intensif', 'prioritas_tinggi', 57, 5, 38, 'TB-RSUA-012'],
  ['Pak Agus', 47, 'L', 'lanjutan', 'normal', 96, 2, 120, 'TB-RSUA-045'],
  ['Bu Ratna', 33, 'P', 'intensif', 'normal', 100, 4, 50, 'TB-RSUA-067'],
]

export const patients: PatientListItem[] = []
fixedPatients.forEach((s) => patients.push(makePatient(s)))

// target jumlah pasien per kader tetap (sesuai Figma); sisanya disebar ke kader lain
const kaderQuota = kaders.map((_, i) => (i < fixedKader.length ? fixedKader[i][5] : Infinity))
patients.forEach((p) => kaderQuota[kaders.findIndex((k) => k.id === p.kader?.id)]--)
function nextKaderIdx() {
  const open = kaderQuota.map((q, i) => (q > 0 ? i : -1)).filter((i) => i >= 0 && i < fixedKader.length)
  if (open.length && r() < 0.5) return open[Math.floor(r() * open.length)]
  return between(fixedKader.length, kaders.length - 1)
}

const targets = { intensif: 928, lanjutan: 164, prioritas_tinggi: 14, perhatian: 28 }
const cntPhase = { intensif: 0, lanjutan: 0 }
const cntPrio = { prioritas_tinggi: 0, perhatian: 0 }
patients.forEach((p) => {
  cntPhase[p.phase]++
  if (p.priority !== 'normal') cntPrio[p.priority]++
})
const usedIds = new Set(patients.map((p) => p.id))
let seq = 200
for (let i = patients.length; i < 1092; i++) {
  const phase: TreatmentPhase = cntPhase.lanjutan < targets.lanjutan && r() < 0.16 ? 'lanjutan' : cntPhase.intensif < targets.intensif ? 'intensif' : 'lanjutan'
  cntPhase[phase]++
  let priority: PriorityLevel = 'normal'
  if (cntPrio.prioritas_tinggi < targets.prioritas_tinggi && r() < 0.02) priority = 'prioritas_tinggi'
  else if (cntPrio.perhatian < targets.perhatian && r() < 0.035) priority = 'perhatian'
  if (priority !== 'normal') cntPrio[priority]++
  const female = r() > 0.55
  const age = between(18, 74)
  const title = age >= 40 ? (female ? 'Bu' : 'Pak') : female ? 'Mbak' : 'Mas'
  const name = `${title} ${female ? pick(P_FEMALE) : pick(P_MALE)}`
  const adherence =
    priority === 'prioritas_tinggi' ? between(10, 60) : priority === 'perhatian' ? between(55, 80) : r() < 0.5 ? between(90, 100) : between(72, 92)
  const day = phase === 'intensif' ? between(3, 56) : between(57, 178)
  let kIdx = nextKaderIdx()
  if (kaderQuota[kIdx] <= 0) kIdx = between(fixedKader.length, kaders.length - 1)
  kaderQuota[kIdx]--
  do seq++
  while (usedIds.has(`TB-RSUA-${String(seq).padStart(3, '0')}`))
  const id = `TB-RSUA-${String(seq).padStart(3, '0')}`
  usedIds.add(id)
  patients.push(makePatient([name, age, female ? 'P' : 'L', phase, priority, adherence, kIdx, day, id]))
}

function makePatient(s: Seed): PatientListItem {
  const [name, age, gender, phase, priority, adherence, kaderIdx, day, id] = s
  const k = kaders[kaderIdx]
  const minsAgo = priority === 'prioritas_tinggi' ? between(60 * 30, 60 * 80) : between(5, 60 * 20)
  return {
    id,
    name,
    age,
    gender,
    phase,
    tbType: patients.length >= 11 && r() < 0.06 ? 'RO' : 'SO',
    priority,
    adherence,
    kader: { id: k.id, name: k.name, wilayah: k.wilayah },
    treatmentDay: day,
    totalDays: 180,
    outcome: 'aktif',
    lastConfirmationAt: iso(subMinutes(now, minsAgo)),
  }
}

export function recountKaderPatients() {
  const counts = new Map<string, number>()
  patients.forEach((p) => p.kader && counts.set(p.kader.id, (counts.get(p.kader.id) ?? 0) + 1))
  kaders.forEach((k) => (k.patientCount = counts.get(k.id) ?? 0))
}
recountKaderPatients()

// ---------- Intervensi (14 kasus aktif: 5 prioritas tinggi, 3 perhatian, 6 follow-up kader) ----------
export interface InterventionExtra {
  sideEffects: string[]
  kaderNote: string | null
  /** pola 7 hari (Sen→Min): true = diminum */
  week: boolean[]
}
export const interventionExtra = new Map<string, InterventionExtra>()

export const interventions: Intervention[] = []
{
  // [ID pasien, prioritas, masalah, sumber, menit lalu, efek samping, catatan kader, pola minggu]
  const W_OK = [true, true, true, true, true, true, true]
  const plan: Array<[string, PriorityLevel, string, string, number, string[], string | null, boolean[]]> = [
    ['TB-RSUA-092', 'prioritas_tinggi', 'Lewat 6 Dosis Berturut-turut', 'Mobile App 1-Tap & VDOT Sync', 120, ['Batuk berdahak', 'Nyeri dada saat bernapas/batuk'], 'Pasien Mahasiswa Perantau. PMO terakhir kunjungi 7 hari lalu.', [true, true, true, true, false, false, false]],
    ['TB-RSUA-114', 'perhatian', 'Efek Samping: Mual & Pusing Berat', 'Symptom Tracker App', 45, ['Mual setelah minum obat', 'Pusing berat'], 'Disarankan minum obat setelah makan malam. Dipantau 3 hari.', [true, true, true, true, true, false, true]],
    ['TB-RSUA-057', 'prioritas_tinggi', 'LTFU - Tidak Respon 7 Hari', 'Kader Report', 60 * 26, [], 'Rumah kosong saat dikunjungi, keluarga tidak bisa dihubungi.', [false, false, false, false, false, false, false]],
    ['TB-RSUA-203', 'perhatian', 'Jadwal Konsul Terlewat', 'VDOT Reminder Miss', 180, ['Nafsu makan menurun'], null, [true, true, true, false, true, true, true]],
    ['TB-RSUA-178', 'normal', 'Pemantauan Rutin', 'Auto-check VDOT', 60, [], null, W_OK],
    ['TB-RSUA-031', 'normal', 'Pemantauan Rutin', 'VDOT App', 30, [], null, W_OK],
    ['TB-RSUA-089', 'prioritas_tinggi', 'Efek Samping Sesak Nafas', 'Symptom Tracker', 10, ['Sesak napas', 'Mual berat'], 'Pasien mengeluh sesak sejak semalam, sudah diminta ke IGD.', [true, true, false, true, false, true, false]],
    ['TB-RSUA-155', 'normal', 'Kontrol Rutin', 'Kader Report', 120, [], null, W_OK],
    ['TB-RSUA-012', 'prioritas_tinggi', 'Lewat 3 Dosis Berturut-turut', 'Mobile App 1-Tap & VDOT Sync', 300, ['Nyeri sendi'], null, [true, true, true, true, false, false, false]],
  ]
  // tambah 1 prioritas tinggi, 1 perhatian & 3 normal dari pasien lain agar total 5/3/6
  const extraPT = patients.filter((p) => p.priority === 'prioritas_tinggi' && !plan.some((x) => x[0] === p.id)).slice(0, 1)
  const extraPH = patients.filter((p) => p.priority === 'perhatian' && !plan.some((x) => x[0] === p.id)).slice(0, 1)
  const extraN = patients.filter((p) => p.priority === 'normal' && !plan.some((x) => x[0] === p.id)).slice(0, 3)
  extraPT.forEach((p) => plan.push([p.id, 'prioritas_tinggi', 'Keluhan Merah: Batuk Darah & Sesak', 'Triase Otomatis', 400, ['Batuk darah'], null, [true, false, true, false, false, true, false]]))
  extraPH.forEach((p) => plan.push([p.id, 'perhatian', 'Kesemutan Tangan & Kaki', 'Symptom Tracker App', 500, ['Kesemutan tangan & kaki'], null, [true, true, true, true, true, true, false]]))
  extraN.forEach((p) => plan.push([p.id, 'normal', 'Konfirmasi Stok Obat', 'Kader Report', 700, [], null, W_OK]))

  plan.forEach(([pid, priority, problem, source, mins, sideEffects, kaderNote, week], i) => {
    const p = patients.find((x) => x.id === pid)!
    const created = subMinutes(now, mins)
    const hours = priority === 'prioritas_tinggi' ? 24 : priority === 'perhatian' ? 48 : 72
    const id = `INT-${String(1000 + i)}`
    interventions.push({
      id,
      patient: { id: p.id, name: p.name, age: p.age, gender: p.gender },
      priority,
      triage: priority === 'prioritas_tinggi' ? 'merah' : priority === 'perhatian' ? 'kuning' : null,
      problem,
      phase: p.phase,
      kader: p.kader,
      source,
      createdAt: iso(created),
      dueAt: iso(addDays(created, hours / 24)),
      status: priority === 'normal' ? 'ditangani_kader' : 'baru',
    })
    interventionExtra.set(id, { sideEffects, kaderNote, week })
  })
}

// ---------- Aktivitas live ----------
const VERIFIED = { verified: true, note: 'Wajah & gerakan minum cocok dengan profil pasien' }
export const activities: ActivityEvent[] = [
  { id: 'ACT-1', type: 'video_dikirim', patient: { id: 'TB-RSUA-031', name: 'Pak Budi' }, message: 'Mengirim bukti Video VDOT — Konsumsi Pagi', at: iso(subMinutes(now, 2)), status: 'terverifikasi', mediaUrl: null, verification: VERIFIED },
  { id: 'ACT-2', type: 'efek_samping', patient: { id: 'TB-RSUA-092', name: 'Alya Putri' }, message: 'Batuknya parah hingga sesak nafas dan berdarah', at: iso(subMinutes(now, 8)), status: 'diteruskan' },
  { id: 'ACT-3', type: 'offline_sync', patient: { id: 'TB-RSUA-045', name: 'Pak Agus' }, message: '1-Tap Offline Sync — Data diterima dari penyimpanan lokal', at: iso(subMinutes(now, 12)), status: 'tersinkron' },
  { id: 'ACT-4', type: 'video_terverifikasi', patient: { id: 'TB-RSUA-067', name: 'Bu Ratna' }, message: 'Verifikasi VDOT selesai — Kepatuhan minggu ini 100%', at: iso(subMinutes(now, 18)), status: 'terverifikasi', mediaUrl: null, verification: VERIFIED },
  { id: 'ACT-5', type: 'dosis_terlewat', patient: { id: 'TB-RSUA-012', name: 'Pak Slamet' }, message: 'Dosis pagi terlewat — hari ke-3 berturut-turut', at: iso(subMinutes(now, 40)), status: 'perlu_tinjau' },
  { id: 'ACT-6', type: 'efek_samping', patient: { id: 'TB-RSUA-114', name: 'Bu Marlina' }, message: 'Melaporkan efek samping: Mual & Pusing Berat', at: iso(subMinutes(now, 45)), status: 'ditinjau' },
  { id: 'ACT-7', type: 'video_dikirim', patient: { id: 'TB-RSUA-178', name: 'Pak Sugeng' }, message: 'Mengirim bukti Video VDOT — Konsumsi Pagi', at: iso(subHours(now, 1)), status: 'terverifikasi', mediaUrl: null, verification: VERIFIED },
  { id: 'ACT-8', type: 'keluhan', patient: { id: 'TB-RSUA-203', name: 'Bu Dewi' }, message: 'Melapor keluhan kuning: Nafsu makan menurun', at: iso(subHours(now, 3)), status: 'ditinjau' },
  { id: 'ACT-9', type: 'dosis_terlewat', patient: { id: 'TB-RSUA-057', name: 'Pak Rudi' }, message: 'Tidak ada konfirmasi dosis selama 7 hari', at: iso(subHours(now, 4)), status: 'perlu_tinjau' },
]

// ---------- Notifikasi ----------
export const notifications: AppNotification[] = [
  { id: 'N-1', title: 'Keluhan tingkat merah', body: 'Bu Siti melaporkan sesak napas berat.', at: iso(subMinutes(now, 8)), read: false, level: 'darurat', link: '/pasien/TB-RSUA-089' },
  { id: 'N-2', title: 'Eskalasi otomatis (timeout)', body: 'Kasus Pak Rudi belum ditindaklanjuti kader lebih dari 24 jam.', at: iso(subMinutes(now, 45)), read: false, level: 'darurat', link: '/intervensi' },
  { id: 'N-3', title: '3 dosis terlewat', body: 'Pak Slamet melewatkan 3 dosis berturut-turut.', at: iso(subHours(now, 2)), read: false, level: 'peringatan', link: '/pasien/TB-RSUA-012' },
  { id: 'N-4', title: 'Kader istirahat', body: 'Bu Rina berstatus istirahat — 2 pasien perlu dialihkan sementara.', at: iso(subHours(now, 6)), read: false, level: 'peringatan', link: '/kader' },
  { id: 'N-5', title: 'Sinkron SITB selesai', body: '12 data pasien diperbarui dari SITB.', at: iso(subHours(now, 20)), read: false, level: 'info', link: '/laporan' },
  { id: 'N-6', title: 'Laporan bulanan siap', body: 'Template TB11 periode bulan lalu siap diunduh.', at: iso(subDays(now, 2)), read: true, level: 'info', link: '/laporan' },
]

// ---------- Pengaturan (bentuk = GET /nakes/pengaturan) ----------
export const settings: NakesSettings = {
  faskes: { kode: '3578011001', nama: 'RSUA Surabaya', namaLengkap: 'RS Universitas Airlangga', alamat: 'Jl. Prof. Dr. Moestopo No.6-8, Surabaya', telepon: '(031) 5501234', email: 'rsua@sby.go.id', penanggungJawab: 'dr. Ratna Indah, Sp.P' },
  integrasi: [
    { nama: 'Sinkronisasi SITB Nasional', status: 'Terhubung' },
    { nama: 'VDOT Server', status: 'Online' },
    { nama: 'Mobile App Backend', status: 'Online' },
    { nama: 'Backup Server', status: 'Aktif' },
  ],
  preferensi: { notifikasiPushDarurat: true, sinkronOtomatis: true, wajibVdot: false },
  auditLog: [
    { waktu: '9 Des 2026 08:12', user: 'dr. Ratna Indah', aksi: 'Eskalasi medis pasien TB-RSUA-092' },
    { waktu: '9 Des 2026 07:45', user: 'dr. Ratna Indah', aksi: 'Mengunduh laporan TB07 periode November' },
    { waktu: '8 Des 2026 16:30', user: 'dr. Ratna Indah', aksi: 'Distribusi ulang pasien Bu Rina ke Pak Dodi' },
  ],
}

// ---------- Tren ----------
export function monthsBack(count: number, end = now) {
  return Array.from({ length: count }, (_, i) => subMonths(end, count - 1 - i))
}
export const TREND_ADHERENCE = [85.1, 86.0, 86.4, 87.2, 87.9, 88.4]
// bulan berjalan = rata-rata kepatuhan kohort aktif (agar dashboard & laporan konsisten)
{
  const act = patients.filter((p) => p.outcome === 'aktif')
  const mean = Math.round((act.reduce((s, p) => s + p.adherence, 0) / act.length) * 10) / 10
  TREND_ADHERENCE[5] = mean
  TREND_ADHERENCE[4] = Math.round((mean - 2.1) * 10) / 10
  TREND_ADHERENCE[3] = Math.round((mean - 2.6) * 10) / 10
}
export const TREND_LTFU = [2.4, 2.1, 2.3, 1.9, 2.0, 1.8]

export const lastSyncAt = iso(subMinutes(now, 4))
