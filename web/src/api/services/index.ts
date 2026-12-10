/**
 * ============================================================
 *  SERVICE LAYER — memanggil kontrak API bersama (docs/API.md)
 * ============================================================
 * Semua endpoint dashboard ada di bawah `/nakes/...` + `/auth/...` + `/akun/...`.
 * Bentuk JSON backend (bahasa Indonesia) diterjemahkan ke tipe internal UI
 * oleh `@/api/mappers` — jadi halaman/komponen tidak perlu tahu nama field backend.
 */
import { addMonths, format, parseISO } from 'date-fns'
import { cleanParams, http } from '@/api/client'
import { shrinkImage } from '@/lib/image'
import {
  kaderStatusToLabel,
  parseRelative,
  priorityToRisiko,
  templateId,
  toActivity,
  toAdherenceDays,
  toDashboardSummary,
  toFollowUps,
  toIntervention,
  toInterventionDetail,
  toKader,
  toKaderDetail,
  toKaderSummary,
  toPatientDetail,
  toPatientItem,
  toPatientSummary,
  toReportSummary,
  toSettings,
  toSymptoms,
  toTemplate,
  toTimeline,
  toTrend,
  toUser,
} from '@/api/mappers'
import type {
  DashboardObj,
  KaderListResp,
  KaderObj,
  KepatuhanHariObj,
  LaporanObj,
  PasienDetailObj,
  PasienListResp,
  PasienObj,
  PengaturanObj,
  UserObj,
} from '@/api/contract'
import { PRIORITY } from '@/lib/constants'
import type {
  ActivityEvent,
  ActivityFilter,
  AdherenceDay,
  AppNotification,
  CreateKaderPayload,
  CreatePatientPayload,
  DashboardSummary,
  EscalatePayload,
  FollowUp,
  Intervention,
  InterventionDetail,
  InterventionListParams,
  InterventionSummary,
  Kader,
  KaderDetail,
  KaderSummary,
  KaderWorkload,
  ListParams,
  LoginPayload,
  LoginResponse,
  NakesSettings,
  Paginated,
  PatientDetail,
  PatientListItem,
  PatientListParams,
  PatientSummary,
  PhaseDistribution,
  ReassignPayload,
  ReportSummary,
  SitbImportResult,
  SitbTemplate,
  SymptomReport,
  TimelineEvent,
  TrendPoint,
  User,
} from '@/types'

// ---------- helper HTTP ----------
/** Buang pembungkus `{ data }` HANYA bila itu satu-satunya key (response `{ringkasan, data}` dibiarkan utuh). */
function body<T>(raw: unknown): T {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const keys = Object.keys(raw as object)
    if (keys.length === 1 && keys[0] === 'data') return (raw as { data: T }).data
  }
  return raw as T
}
const get = async <T,>(url: string, params?: object) => body<T>((await http.get(url, { params: cleanParams(params) })).data)
const send = async <T,>(method: 'post' | 'put' | 'patch', url: string, data?: unknown) => body<T>((await http[method](url, data)).data)

function paginate<T>(items: T[], page = 1, pageSize = 10): Paginated<T> {
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: items.length }
}
const has = (q: string | undefined, ...fields: (string | null | undefined)[]) =>
  !q || fields.some((f) => (f ?? '').toLowerCase().includes(q.toLowerCase()))

async function download(url: string, params: object, fallbackName: string) {
  const res = await http.get<Blob>(url, { params, responseType: 'blob' })
  const cd = String(res.headers['content-disposition'] ?? '')
  const match = cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)
  return { blob: res.data, filename: match ? decodeURIComponent(match[1]) : fallbackName }
}

// ---------- AUTH & AKUN ----------
export const authApi = {
  /** POST /auth/login dengan portal "nakes" (backend membalas 403 bila akun bukan nakes) */
  login: async (b: LoginPayload): Promise<LoginResponse> => {
    const r = await send<{ token: string; user: UserObj }>('post', '/auth/login', { ...b, portal: 'nakes' })
    return { token: r.token, user: toUser(r.user) }
  },
  me: async () => toUser(await get<UserObj>('/auth/me')),
  /** Tidak ada endpoint logout di kontrak: token cukup dibuang di klien. */
  logout: async () => undefined,
}

// ---------- DASHBOARD ----------
/** GET /nakes/dashboard dipakai oleh 4 widget — permintaan yang sama digabung supaya tidak menembak 4x. */
let dashInflight: { at: number; p: Promise<DashboardObj> } | null = null
const dashboard = () => {
  if (dashInflight && Date.now() - dashInflight.at < 1500) return dashInflight.p
  const p = get<DashboardObj>('/nakes/dashboard')
  dashInflight = { at: Date.now(), p }
  p.catch(() => (dashInflight = null))
  return p
}

export const dashboardApi = {
  summary: async (): Promise<DashboardSummary> => toDashboardSummary(await dashboard()),
  activity: async (type: ActivityFilter = 'semua', limit = 20): Promise<ActivityEvent[]> => {
    const all = (await dashboard()).telemetri.filter((t) =>
      type === 'dosis_terlewat' ? t.tipe === 'dosis' : type === 'efek_samping' ? t.tipe === 'efek' : true,
    )
    return all.slice(0, limit).map(toActivity)
  },
  trends: async (months = 6, phase: 'semua' | 'intensif' | 'lanjutan' = 'semua'): Promise<TrendPoint[]> =>
    toTrend((await dashboard()).tren, phase, months),
  kaderWorkload: async (): Promise<KaderWorkload[]> =>
    (await dashboard()).bebanKader.map((k) => {
      const x = toKader(k)
      return { kader: { id: x.id, name: x.name, wilayah: x.wilayah }, patients: x.patientCount, followUpDone: x.followUpDone, followUpPending: x.followUpPending, successRate: x.successRate }
    }),
}

// ---------- INTERVENSI ----------
const intervensiList = async (q?: string, risiko?: string) => {
  const r = await get<PasienObj[] | { data: PasienObj[] }>('/nakes/intervensi', { q, risiko })
  return Array.isArray(r) ? r : r.data
}

export const interventionApi = {
  /** Backend mengembalikan array penuh; filter lanjutan + pagination dilakukan di klien. */
  list: async (params: InterventionListParams = {}): Promise<Paginated<Intervention>> => {
    let list = (await intervensiList(params.q, priorityToRisiko(params.priority))).map(toIntervention)
    if (params.status === 'selesai') list = list.filter((i) => i.status === 'selesai')
    else list = list.filter((i) => i.status !== 'selesai')
    if (params.sort === 'priority') list = [...list].sort((a, b) => PRIORITY[a.priority].rank - PRIORITY[b.priority].rank || b.createdAt.localeCompare(a.createdAt))
    return paginate(list, params.page, params.pageSize)
  },
  summary: async (): Promise<InterventionSummary> => {
    const act = (await intervensiList()).map(toIntervention).filter((i) => i.status !== 'selesai')
    return {
      prioritasTinggi: act.filter((i) => i.priority === 'prioritas_tinggi').length,
      perhatian: act.filter((i) => i.priority === 'perhatian').length,
      followUpKader: act.filter((i) => i.status === 'ditangani_kader' || i.priority === 'normal').length,
      total: act.length,
    }
  },
  /** Daftar intervensi sudah memuat detail (dosisMinggu, efekSamping, catatanKader, alamat, telepon). */
  detail: async (id: string): Promise<InterventionDetail> => {
    const o = (await intervensiList()).find((x) => x.id === id)
    if (!o) throw new Error('Kasus tidak ditemukan')
    return toInterventionDetail(o)
  },
  /** POST /nakes/intervensi/:pasienId/eskalasi  { catatan, urgensi?, jadwal?, dokter? } */
  escalate: (id: string, b: EscalatePayload) =>
    send<unknown>('post', `/nakes/intervensi/${id}/eskalasi`, { catatan: b.note ?? '', urgensi: b.urgency, jadwal: b.scheduleAt, dokter: b.doctorName }),
  /** POST /nakes/intervensi/:pasienId/reassign  { kaderId, alasan? } */
  reassign: (id: string, b: ReassignPayload) => send<unknown>('post', `/nakes/intervensi/${id}/reassign`, { kaderId: b.kaderId, alasan: b.reason }),
}

// ---------- PASIEN ----------
const pasienList = (params: object) => get<PasienListResp>('/nakes/pasien', params)
const pasienDetail = (id: string) => get<PasienDetailObj>(`/nakes/pasien/${id}`)

export const patientApi = {
  list: async (params: PatientListParams = {}): Promise<Paginated<PatientListItem>> => {
    const r = await pasienList({ q: params.q, fase: params.phase === 'semua' ? undefined : params.phase === 'intensif' ? 'Fase Intensif' : params.phase === 'lanjutan' ? 'Fase Lanjutan' : undefined, kaderId: params.kaderId })
    let list = r.data.map(toPatientItem)
    if (params.priority && params.priority !== 'semua') list = list.filter((p) => p.priority === params.priority)
    if (params.sort === 'adherence_asc') list = [...list].sort((a, b) => a.adherence - b.adherence)
    if (params.sort === 'adherence_desc') list = [...list].sort((a, b) => b.adherence - a.adherence)
    if (params.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return paginate(list, params.page, params.pageSize)
  },
  summary: async (): Promise<PatientSummary> => toPatientSummary((await pasienList({ pageSize: 1 })).ringkasan),
  raw: pasienDetail,
  detail: async (id: string): Promise<PatientDetail> => toPatientDetail(await pasienDetail(id)),
  /** GET /nakes/pasien/:id/kepatuhan?bulan=YYYY-MM  (opsional — untuk kalender kepatuhan) */
  adherence: async (id: string, month: string): Promise<AdherenceDay[]> =>
    toAdherenceDays(await get<KepatuhanHariObj[]>(`/nakes/pasien/${id}/kepatuhan`, { bulan: month })),
  followUps: async (id: string): Promise<FollowUp[]> => toFollowUps(await pasienDetail(id)),
  symptomReports: async (id: string): Promise<SymptomReport[]> => toSymptoms(await pasienDetail(id)),
  timeline: async (id: string): Promise<TimelineEvent[]> => toTimeline(await pasienDetail(id)),
  /** POST /nakes/pasien  { nama, nik, usia, gender, fase, kaderId, telepon, alamat, ...opsional } */
  create: async (b: CreatePatientPayload): Promise<PatientListItem> => {
    const usia = Math.max(0, new Date().getFullYear() - Number(b.birthDate?.slice(0, 4) || 1990))
    const o = await send<PasienObj>('post', '/nakes/pasien', {
      nama: b.name, nik: b.nik, usia, gender: b.gender, fase: 'Fase Intensif', kaderId: b.kaderId, telepon: b.phone, alamat: b.address,
      tanggalLahir: b.birthDate, jenisTb: b.tbType, mulai: b.startDate, faktorRisiko: b.riskFactors,
    })
    return toPatientItem(o)
  },
  /** Ganti kader pendamping = reassign (kontrak tidak punya PATCH pasien) */
  update: (id: string, b: { kaderId?: string }) => send<unknown>('post', `/nakes/intervensi/${id}/reassign`, { kaderId: b.kaderId }),
  escalate: (id: string, b: EscalatePayload) => interventionApi.escalate(id, b),
}

// ---------- KADER ----------
const kaderList = () => get<KaderListResp>('/nakes/kader')

export const kaderApi = {
  list: async (params: ListParams & { status?: string } = {}): Promise<Kader[]> =>
    (await kaderList()).data
      .map(toKader)
      .filter((k) => has(params.q, k.name, k.wilayah, k.id) && (!params.status || k.status === params.status)),
  summary: async (): Promise<KaderSummary> => toKaderSummary((await kaderList()).ringkasan),
  detail: async (id: string): Promise<KaderDetail> => {
    const o = (await kaderList()).data.find((k) => k.id === id)
    if (!o) throw new Error('Kader tidak ditemukan')
    const pasien = await pasienList({ kaderId: id })
    return toKaderDetail(o, pasien.data.map(toPatientItem))
  },
  create: async (b: CreateKaderPayload): Promise<Kader> =>
    toKader(await send<KaderObj>('post', '/nakes/kader', { nama: b.name, wilayah: b.wilayah, telepon: b.phone, email: b.email ?? '' })),
  update: async (id: string, b: Partial<CreateKaderPayload> & { status?: Kader['status'] }): Promise<Kader> =>
    toKader(await send<KaderObj>('put', `/nakes/kader/${id}`, { nama: b.name, wilayah: b.wilayah, telepon: b.phone, email: b.email, status: kaderStatusToLabel(b.status) })),
  /** POST /nakes/kader/:id/distribusi-ulang -> { ok, dipindahkan } */
  redistribute: (id: string) => send<{ ok: boolean; dipindahkan: number }>('post', `/nakes/kader/${id}/distribusi-ulang`),
  /** GET /nakes/kader/:id/laporan?periode=  (opsional — file kinerja kader) */
  report: (id: string, period: string) => download(`/nakes/kader/${id}/laporan`, { periode: period }, `laporan-kader-${id}_${period}.csv`),
}

// ---------- LAPORAN ----------
const laporan = (period: string) => get<LaporanObj>('/nakes/laporan', { periode: period })

export const reportApi = {
  summary: async (period: string): Promise<ReportSummary> => toReportSummary(await laporan(period), period),
  trends: async (period: string): Promise<TrendPoint[]> => toTrend((await laporan(period)).tren, 'semua', 6),
  phaseDistribution: async (period: string): Promise<PhaseDistribution> => {
    const r = (await laporan(period)).ringkasan
    return { intensif: r.intensif, lanjutan: r.lanjutan }
  },
  sitbTemplates: async (period: string): Promise<SitbTemplate[]> => (await laporan(period)).template.map(toTemplate),
  /** GET /nakes/laporan/:templateId/unduh?periode=&format=  -> file */
  exportSitb: (code: string, period: string, format: 'xlsx' | 'pdf' | 'csv') =>
    download(`/nakes/laporan/${templateId(code)}/unduh`, { periode: period, format }, `${code}_${period}.${format}`),
}

export const sitbApi = {
  /** POST /nakes/sitb/impor -> { ok, jumlah }. File (opsional) dikirim sebagai multipart. */
  import: async (file?: File): Promise<SitbImportResult> => {
    const form = new FormData()
    if (file) form.append('file', file)
    const r = await body<{ ok: boolean; jumlah: number; diperbarui?: number; dilewati?: number; galat?: { baris: number; pesan: string }[] }>(
      (await http.post('/nakes/sitb/impor', form, { headers: { 'Content-Type': 'multipart/form-data' } })).data,
    )
    return { imported: r.jumlah, updated: r.diperbarui ?? 0, skipped: r.dilewati ?? 0, errors: (r.galat ?? []).map((e) => ({ row: e.baris, message: e.pesan })) }
  },
}

// ---------- NOTIFIKASI ----------
/**
 * Kontrak tidak punya endpoint notifikasi: lonceng di topbar dibuat dari feed telemetri
 * (kejadian efek samping & dosis terlewat). Status "dibaca" disimpan di browser.
 */
const READ_KEY = 'tbmate.web.notif-read'
const readSet = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) ?? '[]'))
  } catch {
    return new Set()
  }
}
const saveRead = (s: Set<string>) => {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify([...s]))
  } catch {
    /* abaikan */
  }
}
export const notificationApi = {
  list: async (): Promise<AppNotification[]> => {
    const read = readSet()
    return (await dashboard()).telemetri
      .filter((t) => t.tipe === 'efek' || t.tipe === 'dosis')
      .map((t) => ({
        id: String(t.id),
        title: `${t.pasien} — ${t.tipe === 'efek' ? 'Efek samping dilaporkan' : 'Dosis terlewat'}`,
        body: t.isi,
        at: t.dibuatPada ?? parseRelative(t.waktu),
        read: read.has(String(t.id)),
        level: t.tipe === 'efek' ? ('darurat' as const) : ('peringatan' as const),
        link: `/pasien/${t.pasienId}`,
      }))
  },
  markRead: async (id: string) => {
    saveRead(readSet().add(id))
  },
  markAllRead: async () => {
    const all = (await dashboard()).telemetri.map((t) => String(t.id))
    saveRead(new Set([...readSet(), ...all]))
  },
}

// ---------- PENGATURAN ----------
export const settingsApi = {
  get: async (): Promise<NakesSettings> => toSettings(await get<PengaturanObj>('/nakes/pengaturan')),
  updateFaskes: (b: Partial<NakesSettings['faskes']>) => send<unknown>('put', '/nakes/pengaturan/faskes', b),
  updatePreferensi: (b: Partial<NakesSettings['preferensi']>) => send<unknown>('put', '/nakes/pengaturan/preferensi', b),
  /** PUT /akun/profil (endpoint bersama dengan aplikasi HP) */
  updateProfile: async (b: Partial<Pick<User, 'name' | 'title' | 'email'>>): Promise<User> => {
    await send<unknown>('put', '/akun/profil', { nama: b.name, jabatan: b.title, email: b.email })
    return authApi.me()
  },
  /** POST /akun/foto (multipart `foto`) — foto profil, endpoint bersama dengan aplikasi HP */
  uploadAvatar: async (file: File): Promise<User> => {
    const fd = new FormData()
    fd.append('foto', await shrinkImage(file))
    return toUser(await send<UserObj>('post', '/akun/foto', fd))
  },
  /** DELETE /akun/foto — kembali ke inisial nama */
  removeAvatar: async (): Promise<User> => toUser(body<UserObj>((await http.delete('/akun/foto')).data)),
  /** PUT /auth/sandi  { lama, baru } */
  changePassword: (b: { currentPassword: string; newPassword: string }) => send<unknown>('put', '/auth/sandi', { lama: b.currentPassword, baru: b.newPassword }),
}

export const kaderOptionsApi = {
  options: () => kaderApi.list(),
}

/** dipakai Laporan: bulan sebelumnya untuk label periode */
export const prevPeriod = (period: string) => format(addMonths(parseISO(`${period}-01`), -1), 'yyyy-MM')
