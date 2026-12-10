/**
 * Penerjemah: JSON backend (docs/API.md, bahasa Indonesia) -> tipe internal UI (src/types).
 * Kalau backend mengubah nama field, cukup ubah file ini dan contract.ts — UI tidak ikut berubah.
 */
import { addDays, format, startOfWeek, subDays, subHours, subMinutes } from 'date-fns'
import type {
  ActivityEvent,
  ActivityType,
  AdherenceDay,
  DashboardSummary,
  FollowUp,
  Intervention,
  InterventionDetail,
  Kader,
  KaderDetail,
  KaderStatus,
  KaderSummary,
  NakesSettings,
  PatientDetail,
  PatientListItem,
  PatientSummary,
  PriorityLevel,
  ReportSummary,
  SitbTemplate,
  SymptomReport,
  TimelineEvent,
  TrendPoint,
  TreatmentPhase,
  User,
} from '@/types'
import type {
  DashboardObj,
  KaderObj,
  KepatuhanHariObj,
  LaporanObj,
  PasienDetailObj,
  PasienObj,
  PengaturanObj,
  TelemetriObj,
  TemplateObj,
  TrenObj,
  UserObj,
} from './contract'

// ---------- util ----------
const MONTHS_ID = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember']
const MONTHS_SHORT = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des']

/** "2 jam lalu" / "5 menit lalu" / "4 hari lalu" / "Baru saja" -> ISO (perkiraan) */
export function parseRelative(text: string | undefined | null, now = new Date()): string {
  const s = (text ?? '').toLowerCase()
  const n = Number(s.match(/(\d+)/)?.[1] ?? 1)
  if (!s || s.includes('baru saja')) return now.toISOString()
  if (s.includes('detik')) return now.toISOString()
  if (s.includes('menit')) return subMinutes(now, n).toISOString()
  if (s.includes('jam')) return subHours(now, n).toISOString()
  if (s.includes('kemarin')) return subDays(now, 1).toISOString()
  if (s.includes('hari')) return subDays(now, n).toISOString()
  if (s.includes('minggu')) return subDays(now, n * 7).toISOString()
  if (s.includes('bulan')) return subDays(now, n * 30).toISOString()
  return now.toISOString()
}

/** "10 Agustus 2026" / "8 Agt" / "2026-08-10" -> ISO */
export function parseTanggalId(text: string | undefined | null): string {
  const s = (text ?? '').trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return new Date(s).toISOString()
  const m = s.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\.?\s*(\d{4})?/)
  if (m) {
    const idx = MONTHS_ID.findIndex((x) => x.startsWith(m[2].slice(0, 3))) >= 0 ? MONTHS_ID.findIndex((x) => x.startsWith(m[2].slice(0, 3))) : MONTHS_SHORT.indexOf(m[2].slice(0, 3))
    if (idx >= 0) return new Date(Number(m[3] ?? new Date().getFullYear()), idx, Number(m[1]), 8).toISOString()
  }
  return new Date().toISOString()
}

const phase = (f: string | undefined): TreatmentPhase => (f?.toLowerCase().includes('lanjut') ? 'lanjutan' : 'intensif')
const PRIORITY_MAP: Record<string, PriorityLevel> = { tinggi: 'prioritas_tinggi', perhatian: 'perhatian', normal: 'normal' }
export const risikoToPriority = (r: string | undefined): PriorityLevel => PRIORITY_MAP[r ?? 'normal'] ?? 'normal'
export const priorityToRisiko = (p: string | undefined) => (p === 'prioritas_tinggi' ? 'tinggi' : p === 'perhatian' ? 'perhatian' : p === 'normal' ? 'normal' : undefined)
const KADER_STATUS: Record<string, KaderStatus> = { 'aktif online': 'aktif_online', 'kunjungan rumah': 'kunjungan_rumah', istirahat: 'istirahat' }
export const kaderStatusFromLabel = (s: string): KaderStatus => KADER_STATUS[s.toLowerCase()] ?? 'offline'
export const kaderStatusToLabel = (s: KaderStatus | string | undefined) =>
  s === 'aktif_online' ? 'Aktif Online' : s === 'kunjungan_rumah' ? 'Kunjungan Rumah' : s === 'istirahat' ? 'Istirahat' : s === 'offline' ? 'Istirahat' : undefined

/** "6281234567890" / "+62 812-..." -> "0812-3456-7890" (format tampilan lokal; kontrak boleh mengirim 62xxxxxxxx) */
export function localPhone(raw: string | undefined | null): string {
  const d = (raw ?? '').replace(/\D/g, '')
  if (!d) return ''
  const n = d.startsWith('62') ? `0${d.slice(2)}` : d
  return n.length >= 10 ? `${n.slice(0, 4)}-${n.slice(4, 8)}-${n.slice(8)}` : n
}

const kaderRef = (o: PasienObj) => (o.kader ? { id: o.kaderId ?? o.kader, name: o.kader, wilayah: o.wilayah } : null)

// ---------- pasien / intervensi ----------
export function toPatientItem(o: PasienObj): PatientListItem {
  const tb = o.jenisTb ?? 'SO'
  return {
    id: o.id,
    name: o.nama,
    age: o.usia,
    gender: o.gender ?? 'P',
    phase: phase(o.fase),
    tbType: tb,
    priority: risikoToPriority(o.risiko),
    adherence: o.kepatuhan ?? 0,
    kader: kaderRef(o),
    treatmentDay: o.hariKe ?? 0,
    totalDays: o.totalHari ?? (tb === 'RO' ? 270 : 180),
    outcome: o.hasil ?? 'aktif',
    lastConfirmationAt: o.konfirmasiTerakhir ?? null,
  }
}

export function toIntervention(o: PasienObj): Intervention {
  return {
    id: o.id, // kunci kasus = id pasien (sesuai endpoint /nakes/intervensi/:pasienId/...)
    patient: { id: o.id, name: o.nama, age: o.usia, gender: o.gender ?? 'P' },
    priority: risikoToPriority(o.risiko),
    triage: o.triase ?? null,
    problem: o.masalah,
    phase: phase(o.fase),
    kader: kaderRef(o),
    source: o.sumber,
    createdAt: o.dibuatPada ?? parseRelative(o.waktu),
    dueAt: o.batasWaktu ?? null,
    status: o.status ?? 'baru',
  }
}

export function toInterventionDetail(o: PasienObj): InterventionDetail {
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
  return {
    ...toIntervention(o),
    patientPhone: o.telepon ? localPhone(o.telepon) : null,
    patientAddress: o.alamat ?? null,
    weekDoses: (o.dosisMinggu ?? []).map((ok, d) => ({ date: format(addDays(monday, d), 'yyyy-MM-dd'), status: ok ? 'diminum' : 'terlewat' })),
    sideEffects: (o.efekSamping ?? []).map((e) => e.isi),
    kaderNote: o.catatanKader ?? null,
  }
}

export function toPatientDetail(o: PasienDetailObj): PatientDetail {
  const base = toPatientItem(o)
  const now = new Date().toISOString()
  return {
    ...base,
    nik: o.nik ?? '',
    phone: localPhone(o.telepon),
    address: o.alamat ?? '',
    startDate: o.mulai ?? subDays(new Date(), base.treatmentDay).toISOString(),
    intensivePhaseEnd: o.akhirFaseIntensif ?? now,
    nextControlDate: o.kontrolBerikutnya ?? null,
    riskFactors: o.faktorRisiko ?? [],
    priorityReasons: o.alasanPrioritas ?? (o.risiko !== 'normal' ? [o.masalah] : []),
    regimen: (o.regimen ?? []).map((r) => ({ drug: r.obat, dose: r.dosis, time: r.waktu })),
    stats: { taken: o.statistik?.diminum ?? 0, missed: o.statistik?.terlewat ?? 0, streak: o.statistik?.beruntun ?? 0 },
    consentShareWithKader: o.persetujuanKader ?? true,
  }
}

export function toFollowUps(o: PasienDetailObj): FollowUp[] {
  return (o.followUp ?? []).map((f) => ({
    id: String(f.id),
    at: parseTanggalId(f.tanggal),
    by: f.oleh,
    method: f.metode,
    note: f.catatan,
    result: f.status === 'selesai' ? 'resolved' : f.status === 'eskalasi' ? 'eskalasi' : 'monitoring',
  }))
}

export function toTimeline(o: PasienDetailObj): TimelineEvent[] {
  return (o.timeline ?? []).map((t, i) => ({
    id: `t${i}`,
    at: '',
    title: t.label,
    description: t.waktu,
    kind: 'catatan',
    state: t.status,
  }))
}

export function toSymptoms(o: PasienDetailObj): SymptomReport[] {
  return (o.laporanKeluhan ?? []).map((l) => ({
    id: l.id,
    reportedAt: l.waktu,
    symptoms: l.gejala,
    triage: l.triase,
    note: l.catatan ?? null,
    photoUrl: l.foto ?? null,
    handledBy: l.ditanganiOleh ?? null,
    status: l.status,
  }))
}

export const toAdherenceDays = (rows: KepatuhanHariObj[]): AdherenceDay[] =>
  rows.map((r) => ({ date: r.tanggal, status: r.status, confirmedAt: r.dikonfirmasiPada ?? null, method: r.metode ?? null }))

export function toPatientSummary(r: { total: number; intensif: number; lanjutan: number; risikoLtfu: number }): PatientSummary {
  return { total: r.total, intensif: r.intensif, lanjutan: r.lanjutan, ltfuRisk: r.risikoLtfu }
}

// ---------- kader ----------
const bergabungISO = (o: KaderObj) => {
  if (o.bergabungPada) return o.bergabungPada
  const m = o.bergabung?.toLowerCase().match(/([a-z]+)\s+(\d{4})/)
  const idx = m ? MONTHS_SHORT.indexOf(m[1].slice(0, 3)) : -1
  return idx >= 0 ? new Date(Number(m![2]), idx, 1).toISOString() : new Date().toISOString()
}

export function toKader(o: KaderObj): Kader {
  return {
    id: o.id,
    name: o.nama,
    wilayah: o.wilayah,
    phone: localPhone(o.telepon),
    status: kaderStatusFromLabel(o.status),
    patientCount: o.pasien,
    successRate: o.sukses,
    followUpDone: o.followUpSelesai ?? 0,
    followUpPending: o.followUpTertunda ?? 0,
    visitsToday: o.kunjunganHariIni,
    joinedAt: bergabungISO(o),
  }
}

export function toKaderDetail(o: KaderObj, patients: PatientListItem[]): KaderDetail {
  return {
    ...toKader(o),
    email: o.email,
    address: null,
    activeMonths: o.bulanAktif,
    visitsThisMonth: o.kunjunganBulanIni ? { done: o.kunjunganBulanIni.selesai, total: o.kunjunganBulanIni.target } : { done: o.kunjunganSelesai, total: o.kunjunganHariIni },
    patients,
    recentActivities: [],
  }
}

export const toKaderSummary = (r: { total: number; kunjunganHariIni: number; rataSukses: number; tidakAktif: number }): KaderSummary => ({
  totalActive: r.total,
  visitsToday: r.kunjunganHariIni,
  avgSuccessRate: r.rataSukses,
  onBreak: r.tidakAktif,
})

// ---------- dashboard ----------
export function toDashboardSummary(d: DashboardObj): DashboardSummary {
  const r = d.ringkasan
  const intensivPct = r.pasienAktif ? Math.round((r.intensif / r.pasienAktif) * 100) : 0
  return {
    activePatients: r.pasienAktif,
    intensivePct: intensivPct,
    continuationPct: 100 - intensivPct,
    adherenceRate: r.kepatuhan,
    adherenceDelta: r.kepatuhanDelta,
    highRiskCount: r.risikoTinggi,
    activeKader: r.kaderAktif,
    avgPatientsPerKader: r.rataPasienKader,
    lastSyncAt: r.terakhirSinkron ?? new Date().toISOString(),
  }
}

const ACTIVITY_TYPE: Record<TelemetriObj['tipe'], ActivityType> = {
  vdot: 'video_dikirim',
  verif: 'video_terverifikasi',
  efek: 'efek_samping',
  dosis: 'dosis_terlewat',
  sync: 'offline_sync',
}

export function toActivity(t: TelemetriObj): ActivityEvent {
  return {
    id: String(t.id),
    type: ACTIVITY_TYPE[t.tipe] ?? 'follow_up',
    patient: { id: t.pasienId, name: t.pasien },
    message: t.isi,
    at: t.dibuatPada ?? parseRelative(t.waktu),
    status: t.status ?? 'baru',
    mediaUrl: t.video ? 'video' : null,
    verification: t.verifikasi ? { verified: t.verifikasi.terverifikasi, note: t.verifikasi.catatan } : null,
  }
}

export function toTrend(t: TrenObj, phaseKey: 'semua' | 'intensif' | 'lanjutan' = 'semua', months = 6): TrendPoint[] {
  const series = t[phaseKey] ?? t.semua
  const all = t.bulan.map((label, i) => ({ month: `${i}-${label}`, label, adherence: series[i], ltfu: t.ltfu[i] ?? 0 }))
  return all.slice(-months)
}

export function toReportSummary(l: LaporanObj, period: string): ReportSummary {
  return {
    period,
    adherenceRate: l.ringkasan.kepatuhan,
    adherenceDelta: l.ringkasan.kepatuhanDelta,
    ltfuCount: l.ringkasan.ltfu,
    activeCohort: l.ringkasan.kohortAktif,
    intensivePct: l.ringkasan.intensifPersen,
    successCases: l.ringkasan.kasusSukses,
  }
}

/** "1.092 catatan · Excel (.xlsx)" / "Periode Jul-Agt 2026 · PDF + Excel" -> SitbTemplate */
export function toTemplate(t: TemplateObj): SitbTemplate {
  const info = t.info ?? ''
  const isPeriod = /^periode/i.test(info)
  const count = isPeriod ? null : Number(info.match(/([\d.]+)\s*catatan/i)?.[1]?.replace(/\./g, '') ?? NaN)
  const formats: SitbTemplate['formats'] = []
  if (/excel|xlsx/i.test(info) || !info) formats.push('xlsx')
  if (/pdf/i.test(info)) formats.unshift('pdf')
  if (/csv/i.test(info)) formats.push('csv')
  return {
    code: t.kode,
    name: t.nama,
    recordCount: count == null || Number.isNaN(count) ? null : count,
    periodLabel: isPeriod ? info.split('·')[0].trim() : null,
    formats: formats.length ? formats : ['xlsx'],
  }
}
/** id template untuk URL unduh: "TB07" -> "tb07" */
export const templateId = (code: string) => code.toLowerCase()

// ---------- pengaturan & akun ----------
export const toSettings = (p: PengaturanObj): NakesSettings => ({
  faskes: p.faskes,
  integrasi: p.integrasi,
  preferensi: p.preferensi,
  auditLog: p.auditLog,
})

export function toUser(u: UserObj): User {
  return {
    id: u.id,
    name: u.nama,
    title: u.jabatan ?? 'Petugas Monitoring TB',
    email: u.email,
    role: 'nakes',
    avatarUrl: u.foto ?? null,
    facility: { id: u.faskes ?? 'faskes', name: u.faskes ?? 'Faskes', type: 'Rumah Sakit', city: '', fullName: u.faskesLengkap ?? null },
    accessRoles: [
      {
        id: 'petugas_monitoring',
        name: u.jabatan ?? 'Petugas Monitoring TB',
        description: 'Memantau kondisi pasien, kepatuhan pengobatan, tindak lanjut, dan intervensi.',
        modules: ['Dashboard Utama', 'Manajemen Pasien', 'Intervensi & Prioritas', 'Manajemen Kader', 'Pelaporan'],
      },
    ],
  }
}
