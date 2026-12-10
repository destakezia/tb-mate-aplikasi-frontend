/**
 * Mock adapter axios — meniru backend REST TB Mate sesuai docs/API_CONTRACT.md.
 * Hanya aktif bila VITE_USE_MOCK=true. Aman dihapus setelah backend siap.
 */
import { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { addDays, differenceInMonths, eachDayOfInterval, endOfMonth, format, isAfter, parseISO, startOfMonth, startOfWeek, subDays, subHours, subMonths } from 'date-fns'
import type {
  DashboardSummary,
  Kader,
  KaderSummary,
  KaderWorkload,
  PatientSummary,
  PhaseDistribution,
  ReportSummary,
  SitbTemplate,
  ActivityEvent,
  AdherenceDay,
  CreateKaderPayload,
  CreatePatientPayload,
  EscalatePayload,
  FollowUp,
  Intervention,
  InterventionDetail,
  KaderDetail,
  PatientDetail,
  PatientListItem,
  ReassignPayload,
  SymptomReport,
  TimelineEvent,
  TrendPoint,
} from '@/types'
import { PRIORITY } from '@/lib/constants'
import type { KaderObj, KepatuhanHariObj, PasienDetailObj, PasienObj, TelemetriObj, TrenObj, UserObj } from '@/api/contract'
import { kaderStatusToLabel, priorityToRisiko } from '@/api/mappers'
import {
  TREND_ADHERENCE,
  TREND_LTFU,
  activities,
  currentUser,
  hash,
  interventionExtra,
  interventions,
  kaderEmail,
  kaderFullName,
  kaders,
  lastSyncAt,
  monthsBack,
  patients,
  recountKaderPatients,
  rng,
  settings,
} from './db'

type Params = Record<string, string | undefined>
type Handler = (ctx: { params: Params; query: Params; body: any }) => unknown
type Route = { method: string; pattern: RegExp; keys: string[]; handler: Handler }

const routes: Route[] = []
function route(method: string, path: string, handler: Handler) {
  const keys: string[] = []
  const pattern = new RegExp('^' + path.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '/?$')
  routes.push({ method, pattern, keys, handler })
}

class MockHttpError extends Error {
  status: number
  errors?: Record<string, string>
  constructor(status: number, message: string, errors?: Record<string, string>) {
    super(message)
    this.status = status
    this.errors = errors
  }
}
const notFound = (what: string) => new MockHttpError(404, `${what} tidak ditemukan`)

const nowIso = () => new Date().toISOString()
const paginate = <T,>(items: T[], q: Params) => {
  const page = Math.max(1, Number(q.page ?? 1))
  const pageSize = Math.min(5000, Math.max(1, Number(q.pageSize ?? 10)))
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: items.length }
}
const matchQ = (q: string | undefined, ...fields: string[]) => !q || fields.some((f) => f.toLowerCase().includes(q.toLowerCase()))
const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)
const round1 = (n: number) => Math.round(n * 10) / 10
const activePatients = () => patients.filter((p) => p.outcome === 'aktif')
const findPatient = (id: string) => patients.find((p) => p.id === id) ?? (() => { throw notFound('Pasien') })()
const findKader = (id: string) => kaders.find((k) => k.id === id) ?? (() => { throw notFound('Kader') })()
const pushActivity = (a: Omit<ActivityEvent, 'id' | 'at'>) => activities.unshift({ ...a, id: `ACT-${Date.now()}`, at: nowIso() })

// =============== AUTH & AKUN (kontrak bersama /docs/API.md) ===============
const userObj = (): UserObj => ({
  id: currentUser.id,
  nama: currentUser.name,
  email: currentUser.email,
  role: 'nakes',
  jabatan: currentUser.title,
  faskes: currentUser.facility.name,
  faskesLengkap: currentUser.facility.fullName ?? undefined,
  foto: currentUser.avatarUrl ?? null,
})
route('POST', '/auth/login', ({ body }) => {
  const errors: Record<string, string> = {}
  if (!body?.email) errors.email = 'Email wajib diisi'
  if (!body?.password) errors.password = 'Kata sandi wajib diisi'
  if (Object.keys(errors).length) throw new MockHttpError(422, 'Data belum lengkap', errors)
  if (String(body.password).length < 6) throw new MockHttpError(401, 'Kata sandi salah.')
  if (body.portal !== 'nakes') throw new MockHttpError(403, 'Akun ini bukan akun tenaga kesehatan.')
  return { data: { token: `mock.${btoa(body.email)}.${Date.now()}`, user: { ...userObj(), email: body.email } } }
})
route('GET', '/auth/me', () => ({ data: userObj() }))
route('PUT', '/akun/profil', ({ body }) => {
  if (body?.nama) currentUser.name = body.nama
  if (body?.jabatan) currentUser.title = body.jabatan
  if (body?.email) currentUser.email = body.email
  return { data: userObj() }
})
route('POST', '/akun/foto', ({ body }) => {
  const file = body instanceof FormData ? body.get('foto') : null
  if (!(file instanceof Blob)) throw new MockHttpError(422, 'Pilih foto terlebih dahulu.', { foto: 'Wajib diisi' })
  currentUser.avatarUrl = URL.createObjectURL(file) // data contoh: hilang saat halaman dimuat ulang
  return { data: userObj() }
})
route('DELETE', '/akun/foto', () => {
  currentUser.avatarUrl = null
  return { data: userObj() }
})
route('PUT', '/auth/sandi', ({ body }) => {
  if (String(body?.baru ?? '').length < 8) throw new MockHttpError(422, 'Kata sandi baru minimal 8 karakter', { baru: 'Minimal 8 karakter' })
  return { data: { ok: true } }
})

// =============== DASHBOARD ===============
route('GET', '/dashboard/summary', () => {
  const act = activePatients()
  const intensif = act.filter((p) => p.phase === 'intensif').length
  const activeKader = kaders.filter((k) => k.status !== 'offline' && k.status !== 'istirahat').length
  return {
    data: {
      activePatients: act.length,
      intensivePct: Math.round((intensif / act.length) * 100),
      continuationPct: 100 - Math.round((intensif / act.length) * 100),
      adherenceRate: TREND_ADHERENCE[5],
      adherenceDelta: round1(TREND_ADHERENCE[5] - TREND_ADHERENCE[4]),
      highRiskCount: act.filter((p) => p.priority === 'prioritas_tinggi').length,
      activeKader,
      avgPatientsPerKader: Math.round(act.length / Math.max(1, activeKader)),
      lastSyncAt,
    },
  }
})
route('GET', '/dashboard/activity', ({ query }) => {
  const type = query.type
  const list = activities.filter((a) =>
    !type ? true : type === 'dosis_terlewat' ? a.type === 'dosis_terlewat' : type === 'efek_samping' ? ['efek_samping', 'keluhan'].includes(a.type) : true,
  )
  return { data: list.slice(0, Number(query.limit ?? 20)) }
})
route('GET', '/dashboard/trends', ({ query }) => {
  // filter fase: kepatuhan fase lanjutan sedikit lebih tinggi, intensif sedikit lebih rendah
  const off = query.phase === 'lanjutan' ? 3.2 : query.phase === 'intensif' ? -0.6 : 0
  const ltf = query.phase === 'lanjutan' ? 0.6 : query.phase === 'intensif' ? 1.1 : 1
  return { data: buildTrend(Number(query.months ?? 6)).map((t) => ({ ...t, adherence: Math.min(100, round1(t.adherence + off)), ltfu: round1(t.ltfu * ltf) })) }
})
route('GET', '/dashboard/kader-workload', () => ({
  // kader dengan beban & kinerja yang dipantau (urutan mengikuti Figma: Bu Yuli, Pak Dodi, Bu Sari, Pak Bima)
  data: ['KD-006', 'KD-002', 'KD-003', 'KD-004', 'KD-001']
    .map((id) => kaders.find((k) => k.id === id)!)
    .filter((k) => k && k.status !== 'istirahat' && k.status !== 'offline')
    .map((k) => ({ kader: { id: k.id, name: k.name, wilayah: k.wilayah }, patients: k.patientCount, followUpDone: k.followUpDone, followUpPending: k.followUpPending, successRate: k.successRate })),
}))

function buildTrend(months: number, endPeriod?: string): TrendPoint[] {
  const end = endPeriod ? endOfMonth(parseISO(`${endPeriod}-01`)) : new Date()
  return monthsBack(months, end).map((d, i) => {
    const idx = TREND_ADHERENCE.length - months + i
    const rr = rng(hash(format(d, 'yyyy-MM')))
    return {
      month: format(d, 'yyyy-MM'),
      label: d.toLocaleString('id-ID', { month: 'short' }),
      adherence: TREND_ADHERENCE[idx] ?? round1(84 + rr() * 4),
      ltfu: TREND_LTFU[idx] ?? round1(1.8 + rr()),
      highRisk: Math.round(12 + rr() * 8),
    }
  })
}

// =============== INTERVENSI ===============
const sortInterventions = (a: Intervention, b: Intervention) =>
  PRIORITY[a.priority].rank - PRIORITY[b.priority].rank || b.createdAt.localeCompare(a.createdAt)

route('GET', '/interventions', ({ query }) => {
  let list = interventions.filter((i) => (query.status === 'selesai' ? i.status === 'selesai' : i.status !== 'selesai'))
  if (query.priority) list = list.filter((i) => i.priority === query.priority)
  list = list.filter((i) => matchQ(query.q, i.patient.name, i.patient.id, i.problem, i.kader?.name ?? ''))
  // urutan bawaan: sesuai urutan yang diatur di db (mengikuti Figma), lalu prioritas
  return { data: paginate(query.sort === 'priority' ? [...list].sort(sortInterventions) : list, query) }
})
route('GET', '/interventions/summary', () => {
  const act = interventions.filter((i) => i.status !== 'selesai')
  return {
    data: {
      prioritasTinggi: act.filter((i) => i.priority === 'prioritas_tinggi').length,
      perhatian: act.filter((i) => i.priority === 'perhatian').length,
      followUpKader: act.filter((i) => i.status === 'ditangani_kader' || i.priority === 'normal').length,
      total: act.length,
    },
  }
})
route('GET', '/interventions/:id', ({ params }) => {
  const it = interventions.find((i) => i.id === params.id)
  if (!it) throw notFound('Kasus')
  const extra = interventionExtra.get(it.id) ?? { sideEffects: [], kaderNote: null, week: [true, true, true, true, true, true, true] }
  const p = patients.find((x) => x.id === it.patient.id)
  const info = p ? patientDetail(p) : null
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
  const detail: InterventionDetail = {
    ...it,
    patientPhone: info?.phone ?? null,
    patientAddress: it.patient.id === 'TB-RSUA-092' ? 'Jl. Bratang Binangun No. 12, Surabaya' : (info?.address ?? null),
    weekDoses: extra.week.map((ok, d) => ({ date: format(addDays(monday, d), 'yyyy-MM-dd'), status: ok ? 'diminum' : 'terlewat' })),
    sideEffects: extra.sideEffects,
    kaderNote: extra.kaderNote,
  }
  return { data: detail }
})
route('POST', '/interventions/:id/escalate', ({ params, body }) => {
  const it = interventions.find((i) => i.id === params.id)
  if (!it) throw notFound('Kasus')
  const b = (body ?? {}) as EscalatePayload
  it.status = 'dieskalasi'
  pushActivity({ type: 'follow_up', patient: { id: it.patient.id, name: it.patient.name }, message: `Eskalasi medis${b.doctorName ? ` ke ${b.doctorName}` : ''} — ${b.urgency === 'segera' ? 'segera' : 'terjadwal'}`, status: 'baru' })
  return { data: it }
})
route('POST', '/interventions/:id/reassign', ({ params, body }) => {
  const it = interventions.find((i) => i.id === params.id)
  if (!it) throw notFound('Kasus')
  const b = body as ReassignPayload
  const k = findKader(b.kaderId)
  it.kader = { id: k.id, name: k.name, wilayah: k.wilayah }
  it.status = 'ditangani_kader'
  const p = patients.find((x) => x.id === it.patient.id)
  if (p) p.kader = it.kader
  recountKaderPatients()
  pushActivity({ type: 'follow_up', patient: { id: it.patient.id, name: it.patient.name }, message: `Pendamping dialihkan ke ${k.name}`, status: 'baru' })
  return { data: it }
})
route('POST', '/interventions/:id/resolve', ({ params }) => {
  const it = interventions.find((i) => i.id === params.id)
  if (!it) throw notFound('Kasus')
  it.status = 'selesai'
  return { data: it }
})

// =============== PASIEN ===============
route('GET', '/patients', ({ query }) => {
  let list = activePatients()
  if (query.phase) list = list.filter((p) => p.phase === query.phase)
  if (query.priority) list = list.filter((p) => p.priority === query.priority)
  if (query.kaderId) list = list.filter((p) => p.kader?.id === query.kaderId)
  list = list.filter((p) => matchQ(query.q, p.name, p.id, p.kader?.name ?? ''))
  const sort = query.sort ?? 'priority'
  if (sort === 'priority') list = [...list].sort((a, b) => PRIORITY[a.priority].rank - PRIORITY[b.priority].rank || a.adherence - b.adherence)
  if (sort === 'adherence_asc') list = [...list].sort((a, b) => a.adherence - b.adherence)
  if (sort === 'adherence_desc') list = [...list].sort((a, b) => b.adherence - a.adherence)
  if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  // pertahankan 10 pasien contoh Figma di atas untuk sort default
  if (sort === 'priority' && !query.q && !query.phase && !query.priority) {
    const head = patients.slice(0, 8)
    list = [...head, ...list.filter((p) => !head.includes(p))]
  }
  return { data: paginate(list, query) }
})
route('GET', '/patients/summary', () => {
  const act = activePatients()
  return {
    data: {
      total: act.length,
      intensif: act.filter((p) => p.phase === 'intensif').length,
      lanjutan: act.filter((p) => p.phase === 'lanjutan').length,
      ltfuRisk: act.filter((p) => p.priority !== 'normal').length,
    },
  }
})
route('GET', '/patients/:id', ({ params }) => ({ data: patientDetail(findPatient(params.id!)) }))
route('GET', '/patients/:id/adherence', ({ params, query }) => ({ data: adherenceMonth(findPatient(params.id!), query.month!) }))
route('GET', '/patients/:id/follow-ups', ({ params }) => ({ data: followUps(findPatient(params.id!)) }))
route('GET', '/patients/:id/symptom-reports', ({ params }) => ({ data: symptomReports(findPatient(params.id!)) }))
route('GET', '/patients/:id/timeline', ({ params }) => ({ data: timeline(findPatient(params.id!)) }))
route('POST', '/patients', ({ body }) => {
  const b = body as CreatePatientPayload
  const errors: Record<string, string> = {}
  if (!b.name?.trim()) errors.name = 'Nama wajib diisi'
  if (!/^\d{16}$/.test(b.nik ?? '')) errors.nik = 'NIK harus 16 digit angka'
  if (!b.kaderId) errors.kaderId = 'Pilih kader pendamping'
  if (Object.keys(errors).length) throw new MockHttpError(422, 'Periksa kembali data pasien', errors)
  const k = findKader(b.kaderId)
  const age = Math.max(0, new Date().getFullYear() - Number(b.birthDate?.slice(0, 4) || 1990))
  const p: PatientListItem = {
    id: `TB-RSUA-${String(900 + patients.length).padStart(3, '0')}`,
    name: b.name,
    age,
    gender: b.gender,
    phase: 'intensif',
    tbType: b.tbType,
    priority: b.riskFactors?.length >= 2 ? 'perhatian' : 'normal',
    adherence: 100,
    kader: { id: k.id, name: k.name, wilayah: k.wilayah },
    treatmentDay: 1,
    totalDays: b.tbType === 'RO' ? 270 : 180,
    outcome: 'aktif',
    lastConfirmationAt: null,
  }
  patients.unshift(p)
  extraInfo.set(p.id, { nik: b.nik, phone: b.phone, address: b.address, riskFactors: b.riskFactors ?? [], startDate: b.startDate })
  recountKaderPatients()
  return { data: patientDetail(p) }
})
route('PATCH', '/patients/:id', ({ params, body }) => {
  const p = findPatient(params.id!)
  if (body.kaderId) {
    const k = findKader(body.kaderId)
    p.kader = { id: k.id, name: k.name, wilayah: k.wilayah }
    recountKaderPatients()
  }
  if (body.name) p.name = body.name
  return { data: patientDetail(p) }
})
route('POST', '/patients/:id/escalate', ({ params, body }) => {
  const p = findPatient(params.id!)
  const b = body as EscalatePayload
  if (!b?.note?.trim()) throw new MockHttpError(422, 'Catatan eskalasi wajib diisi', { note: 'Wajib diisi' })
  let it = interventions.find((i) => i.patient.id === p.id && i.status !== 'selesai')
  if (!it) {
    it = {
      id: `INT-${Date.now()}`,
      patient: { id: p.id, name: p.name, age: p.age, gender: p.gender },
      priority: p.priority,
      triage: null,
      problem: 'Eskalasi manual oleh faskes',
      phase: p.phase,
      kader: p.kader,
      source: 'Dashboard Faskes',
      createdAt: nowIso(),
      dueAt: null,
      status: 'dieskalasi',
    }
    interventions.unshift(it)
  }
  it.status = 'dieskalasi'
  pushActivity({ type: 'follow_up', patient: { id: p.id, name: p.name }, message: 'Eskalasi medis dari dashboard faskes', status: 'baru' })
  return { data: it }
})

const extraInfo = new Map<string, { nik: string; phone: string; address: string; riskFactors: string[]; startDate: string }>()

function patientDetail(p: PatientListItem): PatientDetail {
  const rr = rng(hash(p.id))
  const extra = extraInfo.get(p.id)
  const start = extra?.startDate ? parseISO(extra.startDate) : subDays(new Date(), p.treatmentDay - 1)
  const allRisk = ['Koinfeksi HIV', 'Usia ≥ 65 tahun', 'Pembayaran obat mandiri', 'Tanpa rujukan', 'Tinggal sendiri / tanpa PMO keluarga']
  const riskFactors = extra?.riskFactors ?? [
    ...(p.age >= 65 ? ['Usia ≥ 65 tahun'] : []),
    ...(p.priority !== 'normal' ? allRisk.filter((f) => f !== 'Usia ≥ 65 tahun' && rr() < 0.3) : []),
  ]
  const missedDays = Math.round(((100 - p.adherence) / 100) * p.treatmentDay)
  const reasons: Record<string, string[]> = {
    prioritas_tinggi: ['Dosis terlewat berulang (pola ≥ 3 hari)', 'Keluhan tingkat merah / tidak merespons kader'],
    perhatian: ['Keluhan kuning berulang', 'Kepatuhan di bawah 80%'],
    normal: [],
  }
  return {
    ...p,
    nik: extra ? `${extra.nik.slice(0, 4)}********${extra.nik.slice(-4)}` : `3578${'*'.repeat(8)}${String(Math.floor(rr() * 9000) + 1000)}`,
    phone: extra?.phone ?? `0812-${Math.floor(rr() * 9000) + 1000}-${Math.floor(rr() * 9000) + 1000}`,
    address: extra?.address ?? `Jl. ${['Ngagel Jaya', 'Karang Menjangan', 'Dharmawangsa', 'Gubeng Kertajaya', 'Mulyorejo'][Math.floor(rr() * 5)]} No. ${Math.floor(rr() * 80) + 1}, Surabaya`,
    startDate: start.toISOString(),
    intensivePhaseEnd: addDays(start, 56).toISOString(),
    nextControlDate: addDays(new Date(), Math.floor(rr() * 20) + 2).toISOString(),
    riskFactors,
    priorityReasons: [...reasons[p.priority], ...riskFactors.map((f) => `Faktor risiko: ${f}`)],
    regimen:
      p.phase === 'intensif'
        ? [
            { drug: 'KDT 4FDC (RHZE) 150/75/400/275 mg', dose: 'Sesuai berat badan', time: '07.00 · sebelum makan' },
            { drug: 'Vitamin B6 10 mg', dose: '1 tablet', time: '19.00' },
          ]
        : [
            { drug: 'KDT 2FDC (RH) 150/75 mg', dose: 'Sesuai berat badan', time: '07.00 · sebelum makan' },
            { drug: 'Vitamin B6 10 mg', dose: '1 tablet', time: '19.00' },
          ],
    stats: { taken: p.treatmentDay - missedDays, missed: missedDays, streak: p.priority === 'normal' ? Math.min(p.treatmentDay, Math.floor(rr() * 40) + 5) : 0 },
    consentShareWithKader: true,
  }
}

function adherenceMonth(p: PatientListItem, month: string): AdherenceDay[] {
  const start = subDays(new Date(), p.treatmentDay - 1)
  const first = startOfMonth(parseISO(`${month}-01`))
  const days = eachDayOfInterval({ start: first, end: endOfMonth(first) })
  const today = new Date()
  return days
    .filter((d) => !isAfter(start, addDays(d, 1)) || format(d, 'yyyy-MM-dd') === format(start, 'yyyy-MM-dd'))
    .map((d) => {
      const key = format(d, 'yyyy-MM-dd')
      if (isAfter(d, today)) return { date: key, status: 'belum' as const }
      const rr = rng(hash(p.id + key))()
      const recentBad = p.priority === 'prioritas_tinggi' && (today.getTime() - d.getTime()) / 864e5 < 3
      const status = recentBad ? 'terlewat' : rr * 100 < p.adherence ? (rr < 0.07 ? 'terlambat' : 'diminum') : 'terlewat'
      return {
        date: key,
        status,
        confirmedAt: status === 'terlewat' ? null : `${key}T0${7 + (status === 'terlambat' ? 2 : 0)}:${String(Math.floor(rr * 50) + 5).padStart(2, '0')}:00+07:00`,
        method: status === 'terlewat' ? null : rr < 0.1 ? 'offline_sync' : 'video',
      } satisfies AdherenceDay
    })
}

function followUps(p: PatientListItem): FollowUp[] {
  const rr = rng(hash(p.id + 'fu'))
  const n = p.priority === 'normal' ? 2 : 4
  const notes = [
    'Pasien mengaku lupa karena jadwal kerja shift. Disepakati alarm tambahan pukul 06.45.',
    'Pasien mengeluh mual setelah minum obat. Diedukasi minum obat sebelum tidur dan makan sedikit-sedikit.',
    'Kunjungan rumah: stok obat tersisa 5 hari, diingatkan jadwal kontrol & ambil obat.',
    'Tidak dapat dihubungi via telepon, dilanjutkan dengan kunjungan rumah.',
    'Kondisi stabil, video VOT rutin terkirim.',
  ]
  return Array.from({ length: n }, (_, i) => ({
    id: `FU-${p.id}-${i}`,
    at: subHours(new Date(), (i + 1) * (24 + Math.floor(rr() * 72))).toISOString(),
    by: p.kader?.name ?? 'Kader',
    method: (['telepon', 'chat', 'kunjungan_rumah'] as const)[Math.floor(rr() * 3)],
    note: notes[Math.floor(rr() * notes.length)],
    result: i === 0 && p.priority === 'prioritas_tinggi' ? 'eskalasi' : i === 0 && p.priority === 'perhatian' ? 'monitoring' : 'resolved',
  })).sort((a, b) => b.at.localeCompare(a.at)) as FollowUp[]
}

function symptomReports(p: PatientListItem): SymptomReport[] {
  const rr = rng(hash(p.id + 'sym'))
  const sets: Array<[string[], SymptomReport['triage']]> = [
    [['Batuk berdahak bercampur darah', 'Sesak napas'], 'merah'],
    [['Mata/kulit menguning', 'Urine gelap'], 'merah'],
    [['Mual', 'Pusing', 'Nafsu makan menurun'], 'kuning'],
    [['Nyeri sendi'], 'kuning'],
    [['Kesemutan tangan & kaki'], 'kuning'],
    [['Urine berwarna oranye kemerahan'], 'hijau'],
  ]
  const pool = p.priority === 'prioritas_tinggi' ? sets.slice(0, 3) : p.priority === 'perhatian' ? sets.slice(2, 6) : sets.slice(5)
  const n = p.priority === 'normal' ? 1 : 3
  return Array.from({ length: n }, (_, i) => {
    const [symptoms, triage] = pool[Math.floor(rr() * pool.length)]
    return {
      id: `SR-${p.id}-${i}`,
      reportedAt: subHours(new Date(), i * 40 + Math.floor(rr() * 20) + 1).toISOString(),
      symptoms,
      triage,
      note: i === 0 ? 'Keluhan dirasakan sejak 2 hari terakhir setelah minum obat pagi.' : null,
      photoUrl: null,
      handledBy: triage === 'merah' ? 'Faskes' : p.kader?.name ?? null,
      status: i === 0 ? 'baru' : 'selesai',
    }
  })
}

function timeline(p: PatientListItem): TimelineEvent[] {
  const start = subDays(new Date(), p.treatmentDay - 1)
  const ev: TimelineEvent[] = [
    { id: 't1', at: start.toISOString(), title: 'Mulai pengobatan', description: `Terdaftar di ${currentUser.facility.name}, pendamping ${p.kader?.name ?? '-'}`, kind: 'mulai' },
  ]
  for (let m = 1; m * 30 < p.treatmentDay; m++) {
    ev.push({ id: `k${m}`, at: addDays(start, m * 30).toISOString(), title: `Kontrol & ambil obat bulan ke-${m}`, description: m === 2 ? 'Pemeriksaan dahak akhir fase intensif' : undefined, kind: 'kontrol' })
  }
  if (p.treatmentDay > 56) ev.push({ id: 'f2', at: addDays(start, 56).toISOString(), title: 'Masuk fase lanjutan', kind: 'fase' })
  if (p.priority === 'prioritas_tinggi') ev.push({ id: 'e1', at: subDays(new Date(), 1).toISOString(), title: 'Ditandai prioritas tinggi', description: 'Mesin prioritas: dosis terlewat berulang', kind: 'eskalasi' })
  return ev.sort((a, b) => b.at.localeCompare(a.at))
}

// =============== KADER ===============
route('GET', '/kaders', ({ query }) => {
  let list = kaders.filter((k) => matchQ(query.q, k.name, k.wilayah, k.id))
  if (query.status) list = list.filter((k) => k.status === query.status)
  return { data: list }
})
route('GET', '/kaders/summary', () => ({
  data: {
    totalActive: kaders.filter((k) => k.status !== 'offline' && k.status !== 'istirahat').length,
    visitsToday: kaders.reduce((s, k) => s + k.visitsToday, 0),
    avgSuccessRate: Math.round(avg(kaders.map((k) => k.successRate))),
    onBreak: kaders.filter((k) => k.status === 'istirahat').length,
  },
}))
route('GET', '/kaders/:id', ({ params }) => {
  const k = findKader(params.id!)
  const detail: KaderDetail = {
    ...k,
    name: kaderFullName(k.name),
    email: kaderEmail.get(k.id) ?? `${k.name.toLowerCase().replace(/[^a-z]+/g, '')}@tbmate.id`,
    activeMonths: Math.max(1, differenceInMonths(new Date(), parseISO(k.joinedAt))),
    visitsThisMonth: { done: k.status === 'kunjungan_rumah' ? 2 : 1, total: 2 },
    address: `${k.wilayah}, Surabaya`,
    patients: patients.filter((p) => p.kader?.id === k.id).sort((a, b) => PRIORITY[a.priority].rank - PRIORITY[b.priority].rank),
    recentActivities: [
      { id: 'a1', at: subHours(new Date(), 1).toISOString(), text: 'Mencatat hasil kunjungan rumah' },
      { id: 'a2', at: subHours(new Date(), 5).toISOString(), text: 'Follow-up telepon pasien prioritas' },
      { id: 'a3', at: subHours(new Date(), 26).toISOString(), text: 'Menyelesaikan 4 tugas harian' },
    ],
  }
  return { data: detail }
})
route('POST', '/kaders', ({ body }) => {
  const b = body as CreateKaderPayload
  const errors: Record<string, string> = {}
  if (!b.name?.trim()) errors.name = 'Nama wajib diisi'
  if (!/^0\d{8,13}$/.test((b.phone ?? '').replace(/[-\s]/g, ''))) errors.phone = 'Nomor HP tidak valid'
  if (!b.wilayah) errors.wilayah = 'Pilih wilayah kerja'
  if (Object.keys(errors).length) throw new MockHttpError(422, 'Periksa kembali data kader', errors)
  const k = {
    id: `KD-${String(kaders.length + 1).padStart(3, '0')}`,
    name: b.name,
    wilayah: b.wilayah,
    phone: b.phone,
    status: 'aktif_online' as const,
    patientCount: 0,
    successRate: 0,
    followUpDone: 0,
    followUpPending: 0,
    visitsToday: 0,
    joinedAt: nowIso(),
  }
  kaders.unshift(k)
  return { data: k }
})
route('GET', '/kaders/:id/report', ({ params, query }) => {
  const k = findKader(params.id!)
  const rows = patients.filter((p) => p.kader?.id === k.id).map((p) => [p.id, p.name, p.phase, p.adherence, p.priority].join(','))
  return {
    __blob: new Blob([`# Laporan kader ${k.name} (${k.wilayah}) - periode ${query.period} (DATA CONTOH)\nid_pasien,nama,fase,kepatuhan_persen,prioritas\n${rows.join('\n')}`], { type: 'text/csv' }),
    __filename: `laporan-kader-${k.id}_${query.period}.csv`,
  }
})
route('PATCH', '/kaders/:id', ({ params, body }) => {
  const k = findKader(params.id!)
  Object.assign(k, body)
  return { data: k }
})

// =============== LAPORAN ===============
route('GET', '/reports/summary', ({ query }) => {
  const act = activePatients()
  const intensif = act.filter((p) => p.phase === 'intensif').length
  const t = buildTrend(2, query.period)
  return {
    data: {
      period: query.period,
      adherenceRate: t[1].adherence,
      adherenceDelta: round1(t[1].adherence - t[0].adherence),
      ltfuCount: act.filter((p) => p.priority === 'prioritas_tinggi').length,
      activeCohort: act.length,
      intensivePct: Math.round((intensif / act.length) * 100),
      successCases: 42,
    },
  }
})
route('GET', '/reports/trends', ({ query }) => ({ data: buildTrend(Number(query.months ?? 6), query.period) }))
route('GET', '/reports/phase-distribution', () => {
  const act = activePatients()
  return { data: { intensif: act.filter((p) => p.phase === 'intensif').length, lanjutan: act.filter((p) => p.phase === 'lanjutan').length } }
})
route('GET', '/reports/sitb-templates', ({ query }) => {
  const period = query.period ?? format(new Date(), 'yyyy-MM')
  const end = parseISO(`${period}-01`)
  const prev = subMonths(end, 1)
  const act = activePatients()
  const short = (d: Date) => d.toLocaleString('id-ID', { month: 'short' }).replace('Agu', 'Ags')
  return {
    data: [
      { code: 'TB07', name: 'Register Pasien TB', recordCount: act.length, formats: ['xlsx'] },
      { code: 'TB09', name: 'Konversi Sputum', recordCount: Math.round(act.length * 0.817), formats: ['xlsx'] },
      { code: 'TB11', name: 'Laporan Hasil Pengobatan', recordCount: 156, formats: ['xlsx'] },
      { code: 'TB12', name: 'Laporan Triwulan', recordCount: null, periodLabel: `Periode ${short(prev)}-${short(end)} ${format(end, 'yyyy')}`, formats: ['pdf', 'xlsx'] },
    ],
  }
})
route('GET', '/reports/sitb-templates/:code/export', ({ params, query }) => {
  const header = 'id_pasien,nama,usia,jenis_kelamin,jenis_tb,fase,hari_ke,kepatuhan_persen,prioritas,kader,wilayah'
  const rows = activePatients().map((p) =>
    [p.id, p.name, p.age, p.gender, p.tbType, p.phase, p.treatmentDay, p.adherence, p.priority, p.kader?.name ?? '', p.kader?.wilayah ?? ''].join(','),
  )
  return {
    __blob: new Blob([`# ${decodeURIComponent(params.code!)} - periode ${query.period} (DATA CONTOH)\n${header}\n${rows.join('\n')}`], { type: 'text/csv' }),
    __filename: `${decodeURIComponent(params.code!)}_${query.period}.csv`,
  }
})


// =====================================================================
//  KONTRAK BERSAMA: /nakes/...  (docs/API.md > "Tenaga Kesehatan")
//  Route di atas (bahasa Inggris) adalah "mesin data" internal mock;
//  route di bawah menerjemahkannya ke JSON persis seperti yang
//  seharusnya dikirim backend sungguhan. Hapus keduanya saat backend siap.
// =====================================================================
type Resp = { data: any }
/** panggil handler internal (mock) tanpa lewat HTTP */
function invokeRaw(method: string, path: string, query: Params = {}, body?: unknown): any {
  for (const r of routes) {
    if (r.method !== method) continue
    const m = path.match(r.pattern)
    if (!m) continue
    const params: Params = {}
    r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])))
    return r.handler({ params, query, body })
  }
  throw notFound(path)
}
function invoke<T = any>(method: string, path: string, query: Params = {}, body?: unknown): T {
  return (invokeRaw(method, path, query, body) as Resp).data as T
}

const faseLabel = (p: string) => (p === 'lanjutan' ? 'Fase Lanjutan' : 'Fase Intensif')
function relativeId(iso: string | null | undefined): string {
  if (!iso) return '—'
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (min < 1) return 'Baru saja'
  if (min < 60) return `${min} menit lalu`
  if (min < 60 * 24) return `${Math.round(min / 60)} jam lalu`
  return `${Math.round(min / 1440)} hari lalu`
}
const shortDate = (iso: string) => format(parseISO(iso), 'd MMM')

function pasienObj(p: PatientListItem): PasienObj {
  const it = interventions.find((i) => i.patient.id === p.id && i.status !== 'selesai')
  return {
    id: p.id,
    nama: p.name,
    usia: p.age,
    risiko: priorityToRisiko(p.priority) as PasienObj['risiko'],
    masalah: it?.problem ?? (p.priority === 'normal' ? 'Pemantauan rutin' : 'Perlu dipantau'),
    fase: faseLabel(p.phase) as PasienObj['fase'],
    kader: p.kader?.name ?? '',
    wilayah: p.kader?.wilayah ?? '',
    sumber: it?.source ?? 'Mobile App 1-Tap & VDOT Sync',
    waktu: relativeId(it?.createdAt ?? p.lastConfirmationAt),
    kepatuhan: p.adherence,
    kaderId: p.kader?.id,
    gender: p.gender,
    jenisTb: p.tbType,
    hariKe: p.treatmentDay,
    totalHari: p.totalDays,
    hasil: p.outcome,
    konfirmasiTerakhir: p.lastConfirmationAt,
  }
}

function intervensiObj(it: Intervention): PasienObj {
  const d = invoke<InterventionDetail>('GET', `/interventions/${it.id}`)
  const p = patients.find((x) => x.id === it.patient.id)
  return {
    ...(p ? pasienObj(p) : ({} as PasienObj)),
    id: it.patient.id,
    nama: it.patient.name,
    usia: it.patient.age,
    gender: it.patient.gender,
    risiko: priorityToRisiko(it.priority) as PasienObj['risiko'],
    masalah: it.problem,
    fase: faseLabel(it.phase) as PasienObj['fase'],
    kader: it.kader?.name ?? '',
    kaderId: it.kader?.id,
    wilayah: it.kader?.wilayah ?? '',
    sumber: it.source,
    waktu: relativeId(it.createdAt),
    alamat: d.patientAddress ?? undefined,
    telepon: (d.patientPhone ?? '').replace(/\D/g, '').replace(/^0/, '62'),
    terakhirDipantau: relativeId(p?.lastConfirmationAt ?? it.createdAt),
    dosisMinggu: d.weekDoses.map((w) => w.status === 'diminum'),
    efekSamping: d.sideEffects.map((isi) => ({ tanggal: shortDate(it.createdAt), isi })),
    catatanKader: d.kaderNote ?? undefined,
    triase: it.triage ?? undefined,
    dibuatPada: it.createdAt,
    batasWaktu: it.dueAt ?? undefined,
    status: it.status,
  }
}

function kaderObj(k: Kader): KaderObj {
  const email = kaderEmail.get(k.id) ?? `${k.name.toLowerCase().replace(/[^a-z]+/g, '')}@tbmate.id`
  const joined = parseISO(k.joinedAt)
  return {
    id: k.id,
    nama: k.name,
    status: kaderStatusToLabel(k.status) as KaderObj['status'],
    wilayah: k.wilayah,
    pasien: k.patientCount,
    bergabung: joined.toLocaleString('id-ID', { month: 'short', year: 'numeric' }).replace('Agu', 'Agt'),
    sukses: k.successRate,
    telepon: k.phone.replace(/\D/g, '').replace(/^0/, '62'),
    email,
    bulanAktif: Math.max(1, differenceInMonths(new Date(), joined)),
    kunjunganHariIni: k.visitsToday,
    kunjunganSelesai: k.status === 'kunjungan_rumah' ? Math.min(k.visitsToday, 2) : k.visitsToday,
    bergabungPada: k.joinedAt,
    followUpSelesai: k.followUpDone,
    followUpTertunda: k.followUpPending,
    kunjunganBulanIni: { selesai: k.status === 'kunjungan_rumah' ? 12 : 9, target: 16 },
  }
}

const TIPE: Record<string, TelemetriObj['tipe']> = {
  video_dikirim: 'vdot', video_terverifikasi: 'verif', efek_samping: 'efek', keluhan: 'efek', dosis_terlewat: 'dosis', offline_sync: 'sync', follow_up: 'verif',
}
function telemetriObj(a: ActivityEvent): TelemetriObj {
  const st = a.status === 'terverifikasi' || a.status === 'diteruskan' || a.status === 'tersinkron' ? a.status : null
  return {
    id: a.id, tipe: TIPE[a.type] ?? 'verif', pasien: a.patient.name, pasienId: a.patient.id, isi: a.message, waktu: relativeId(a.at), status: st,
    video: !!a.mediaUrl, dibuatPada: a.at, verifikasi: a.verification ? { terverifikasi: a.verification.verified, catatan: a.verification.note } : undefined,
  }
}

function trenObj(months = 6, period?: string): TrenObj {
  const pick = (phase?: string) => invoke<TrendPoint[]>('GET', '/dashboard/trends', { months: String(months), phase })
  const all = period ? buildTrend(months, period) : pick()
  return {
    bulan: all.map((t) => t.label),
    semua: all.map((t) => t.adherence),
    intensif: (period ? all.map((t) => Math.round((t.adherence - 0.6) * 10) / 10) : pick('intensif').map((t) => t.adherence)),
    lanjutan: (period ? all.map((t) => Math.min(100, Math.round((t.adherence + 3.2) * 10) / 10)) : pick('lanjutan').map((t) => t.adherence)),
    ltfu: all.map((t) => t.ltfu),
  }
}

route('GET', '/nakes/dashboard', () => {
  const sum = invoke<DashboardSummary>('GET', '/dashboard/summary')
  const act = activePatients()
  const intensif = act.filter((p) => p.phase === 'intensif').length
  const prioritas = interventions.filter((i) => i.status !== 'selesai' && i.priority !== 'normal').slice(0, 5).map(intervensiObj)
  return {
    data: {
      ringkasan: {
        pasienAktif: sum.activePatients,
        kepatuhan: sum.adherenceRate,
        kepatuhanDelta: sum.adherenceDelta,
        risikoTinggi: sum.highRiskCount,
        kaderAktif: sum.activeKader,
        intensif,
        lanjutan: act.length - intensif,
        ltfu: 42,
        kasusSukses: 42,
        rataPasienKader: sum.avgPatientsPerKader,
        followUpKader: 6,
        terakhirSinkron: sum.lastSyncAt,
      },
      telemetri: activities.slice(0, 30).map(telemetriObj),
      prioritas,
      tren: trenObj(6),
      bebanKader: invoke<KaderWorkload[]>('GET', '/dashboard/kader-workload').map((w) => kaderObj(findKader(w.kader.id))),
    },
  }
})

route('GET', '/nakes/intervensi', ({ query }) => {
  const list = invoke<{ items: Intervention[] }>('GET', '/interventions', { q: query.q, priority: query.risiko ? ({ tinggi: 'prioritas_tinggi', perhatian: 'perhatian', normal: 'normal' } as Record<string, string>)[query.risiko] : undefined, pageSize: '500' }).items
  return { data: list.map(intervensiObj) }
})
route('POST', '/nakes/intervensi/:pasienId/eskalasi', ({ params, body }) => {
  const it = interventions.find((i) => i.patient.id === params.pasienId && i.status !== 'selesai')
  const payload = { note: body?.catatan || 'Eskalasi dari dashboard faskes', urgency: body?.urgensi ?? 'segera', doctorName: body?.dokter, scheduleAt: body?.jadwal }
  if (it) invoke('POST', `/interventions/${it.id}/escalate`, {}, payload)
  else invoke('POST', `/patients/${params.pasienId}/escalate`, {}, payload)
  return { data: { ok: true } }
})
route('POST', '/nakes/intervensi/:pasienId/reassign', ({ params, body }) => {
  const it = interventions.find((i) => i.patient.id === params.pasienId && i.status !== 'selesai')
  if (it) invoke('POST', `/interventions/${it.id}/reassign`, {}, { kaderId: body?.kaderId, reason: body?.alasan ?? '' })
  else invoke('PATCH', `/patients/${params.pasienId}`, {}, { kaderId: body?.kaderId })
  return { data: { ok: true } }
})

route('GET', '/nakes/pasien', ({ query }) => {
  const sum = invoke<PatientSummary>('GET', '/patients/summary')
  const phase = query.fase?.toLowerCase().includes('lanjut') ? 'lanjutan' : query.fase?.toLowerCase().includes('intensif') ? 'intensif' : undefined
  const list = invoke<{ items: PatientListItem[] }>('GET', '/patients', { q: query.q, phase, kaderId: query.kaderId, pageSize: '5000' }).items
  return { ringkasan: { total: sum.total, intensif: sum.intensif, lanjutan: sum.lanjutan, risikoLtfu: sum.ltfuRisk }, data: list.map(pasienObj) }
})
route('POST', '/nakes/pasien', ({ body }) => {
  const birthYear = new Date().getFullYear() - Number(body?.usia ?? 30)
  const created = invoke<PatientDetail>('POST', '/patients', {}, {
    name: body?.nama, nik: body?.nik, gender: body?.gender, birthDate: body?.tanggalLahir ?? `${birthYear}-01-01`,
    phone: body?.telepon, address: body?.alamat, tbType: body?.jenisTb ?? 'SO', startDate: body?.mulai ?? format(new Date(), 'yyyy-MM-dd'),
    kaderId: body?.kaderId, riskFactors: body?.faktorRisiko ?? [],
  })
  return { data: pasienObj(created) }
})
route('GET', '/nakes/pasien/:id/kepatuhan', ({ params, query }) => {
  const rows = invoke<AdherenceDay[]>('GET', `/patients/${params.id}/adherence`, { month: query.bulan })
  return { data: rows.map((r): KepatuhanHariObj => ({ tanggal: r.date, status: r.status, dikonfirmasiPada: r.confirmedAt ?? null, metode: r.method ?? null })) }
})
route('GET', '/nakes/pasien/:id', ({ params }) => {
  const d = invoke<PatientDetail>('GET', `/patients/${params.id}`)
  const it = interventions.find((i) => i.patient.id === d.id && i.status !== 'selesai')
  const base = it ? intervensiObj(it) : pasienObj(d)
  const rr = rng(hash(d.id + 'wk'))
  const tl = invoke<TimelineEvent[]>('GET', `/patients/${d.id}/timeline`).slice().reverse()
  const detail: PasienDetailObj = {
    ...base,
    kepatuhan: d.adherence,
    alamat: d.address,
    telepon: d.phone.replace(/\D/g, '').replace(/^0/, '62'),
    timeline: [
      ...tl.map((e, i) => ({ label: e.title, waktu: format(parseISO(e.at), 'd MMM yyyy', {}), status: (i === tl.length - 1 ? 'berjalan' : 'selesai') as 'selesai' | 'berjalan' })),
      { label: 'Evaluasi akhir pengobatan', waktu: format(addDays(parseISO(d.startDate), d.totalDays), 'MMM yyyy'), status: 'menunggu' as const },
    ],
    kepatuhanMingguan: Array.from({ length: 5 }, (_, i) => ({ minggu: `Minggu ${i + 1}`, persen: Math.max(0, Math.min(100, Math.round(d.adherence + (rr() - 0.5) * 24))) })),
    followUp: invoke<FollowUp[]>('GET', `/patients/${d.id}/follow-ups`).map((f, i) => ({
      id: i + 1, tanggal: format(parseISO(f.at), 'd MMMM yyyy'), oleh: f.by, catatan: f.note, metode: f.method,
      status: f.result === 'resolved' ? ('selesai' as const) : f.result === 'eskalasi' ? ('eskalasi' as const) : ('dipantau' as const),
    })),
    nik: d.nik,
    mulai: d.startDate,
    akhirFaseIntensif: d.intensivePhaseEnd,
    kontrolBerikutnya: d.nextControlDate,
    faktorRisiko: d.riskFactors,
    alasanPrioritas: d.priorityReasons,
    regimen: d.regimen.map((r) => ({ obat: r.drug, dosis: r.dose, waktu: r.time })),
    statistik: { diminum: d.stats.taken, terlewat: d.stats.missed, beruntun: d.stats.streak },
    persetujuanKader: d.consentShareWithKader,
    laporanKeluhan: invoke<SymptomReport[]>('GET', `/patients/${d.id}/symptom-reports`).map((r) => ({
      id: r.id, waktu: r.reportedAt, gejala: r.symptoms, triase: r.triage, catatan: r.note ?? null, ditanganiOleh: r.handledBy ?? null, status: r.status,
    })),
  }
  return { data: detail }
})

route('GET', '/nakes/kader', () => {
  const s = invoke<KaderSummary>('GET', '/kaders/summary')
  return { ringkasan: { total: s.totalActive, kunjunganHariIni: s.visitsToday, rataSukses: s.avgSuccessRate, tidakAktif: s.onBreak }, data: invoke<Kader[]>('GET', '/kaders').map(kaderObj) }
})
route('POST', '/nakes/kader', ({ body }) => {
  const k = invoke<Kader>('POST', '/kaders', {}, { name: body?.nama, phone: body?.telepon, wilayah: body?.wilayah, email: body?.email })
  if (body?.email) kaderEmail.set(k.id, body.email)
  return { data: kaderObj(k) }
})
route('PUT', '/nakes/kader/:id', ({ params, body }) => {
  const status = ({ 'Aktif Online': 'aktif_online', 'Kunjungan Rumah': 'kunjungan_rumah', Istirahat: 'istirahat' } as Record<string, string>)[body?.status]
  const k = invoke<Kader>('PATCH', `/kaders/${params.id}`, {}, { ...(body?.nama && { name: body.nama }), ...(body?.wilayah && { wilayah: body.wilayah }), ...(body?.telepon && { phone: body.telepon }), ...(status && { status }) })
  if (body?.email) kaderEmail.set(k.id, body.email)
  return { data: kaderObj(k) }
})
route('POST', '/nakes/kader/:id/distribusi-ulang', ({ params }) => {
  const from = findKader(params.id!)
  const target = kaders.filter((k) => k.id !== from.id && k.wilayah === from.wilayah && k.status !== 'istirahat' && k.status !== 'offline')[0] ?? kaders.find((k) => k.id !== from.id && k.status === 'aktif_online')
  const moved = patients.filter((p) => p.kader?.id === from.id).slice(0, 3)
  if (target) moved.forEach((p) => (p.kader = { id: target.id, name: target.name, wilayah: target.wilayah }))
  recountKaderPatients()
  return { data: { ok: true, dipindahkan: target ? moved.length : 0 } }
})
route('GET', '/nakes/kader/:id/laporan', ({ params, query }) => invokeRaw('GET', `/kaders/${params.id}/report`, { period: query.periode }))

route('GET', '/nakes/laporan', ({ query }) => {
  const period = query.periode ?? format(new Date(), 'yyyy-MM')
  const sum = invoke<ReportSummary>('GET', '/reports/summary', { period })
  const ph = invoke<PhaseDistribution>('GET', '/reports/phase-distribution', { period })
  const tpl = invoke<SitbTemplate[]>('GET', '/reports/sitb-templates', { period })
  return {
    data: {
      ringkasan: { kepatuhan: sum.adherenceRate, kepatuhanDelta: sum.adherenceDelta, ltfu: sum.ltfuCount, kohortAktif: sum.activeCohort, intensifPersen: sum.intensivePct, kasusSukses: sum.successCases, intensif: ph.intensif, lanjutan: ph.lanjutan },
      tren: trenObj(6, period),
      template: tpl.map((t) => ({
        id: t.code.toLowerCase(), kode: t.code, nama: t.name,
        info: t.periodLabel ? `${t.periodLabel} · PDF + Excel` : `${(t.recordCount ?? 0).toLocaleString('id-ID')} catatan · Excel (.xlsx)`,
      })),
    },
  }
})
route('GET', '/nakes/laporan/:templateId/unduh', ({ params, query }) =>
  invokeRaw('GET', `/reports/sitb-templates/${params.templateId!.toUpperCase()}/export`, { period: query.periode }),
)
route('POST', '/nakes/sitb/impor', () => ({ data: { ok: true, jumlah: 12, diperbarui: 12, dilewati: 1, galat: [{ baris: 17, pesan: 'NIK tidak valid (kurang dari 16 digit)' }] } }))

route('GET', '/nakes/pengaturan', () => ({ data: settings }))
route('PUT', '/nakes/pengaturan/faskes', ({ body }) => (Object.assign(settings.faskes, body), { data: { ok: true } }))
route('PUT', '/nakes/pengaturan/preferensi', ({ body }) => (Object.assign(settings.preferensi, body), { data: { ok: true } }))

// =============== ADAPTER ===============
export async function mockAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await new Promise((res) => setTimeout(res, 180 + Math.random() * 320))
  const method = (config.method ?? 'get').toUpperCase()
  const url = (config.url ?? '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/api\/v1/, '').split('?')[0]
  const query: Params = {}
  Object.entries(config.params ?? {}).forEach(([k, v]) => (query[k] = v == null ? undefined : String(v)))
  let body: unknown = config.data
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      /* biarkan */
    }
  }

  const headers = new AxiosHeaders({ 'content-type': 'application/json' })
  const respond = (status: number, data: unknown): AxiosResponse => ({ data, status, statusText: String(status), headers, config })

  for (const r of routes) {
    if (r.method !== method) continue
    const m = url.match(r.pattern)
    if (!m) continue
    const params: Params = {}
    r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])))
    try {
      const result = r.handler({ params, query, body }) as { __blob?: Blob; __filename?: string }
      if (result && result.__blob) {
        headers.set('content-type', 'text/csv')
        headers.set('content-disposition', `attachment; filename="${result.__filename}"`)
        return respond(200, result.__blob)
      }
      return respond(200, structuredClone(result))
    } catch (e) {
      if (e instanceof MockHttpError) {
        const res = respond(e.status, { message: e.message, errors: e.errors })
        throw new AxiosError(e.message, String(e.status), config, null, res)
      }
      throw e
    }
  }
  const res = respond(404, { message: `Endpoint mock belum ada: ${method} ${url}` })
  throw new AxiosError('Not found', '404', config, null, res)
}
