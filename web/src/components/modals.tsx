import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Link } from 'react-router-dom'
import { addDays, format, startOfWeek } from 'date-fns'
import { AlertTriangle, CheckCircle2, FileSpreadsheet, MapPin, Minus, Phone, Play, Send, UploadCloud, UserCheck, X, XCircle } from 'lucide-react'
import { Avatar, Badge, Button, ErrorState, Field, Input, Modal, SearchInput, SectionLabel, Segmented, Select, Skeleton, Textarea } from '@/components/ui'
import { PriorityBadge } from '@/components/shared'
import { useAuth } from '@/context/AuthContext'
import {
  useEscalateIntervention,
  useEscalatePatient,
  useInterventionDetail,
  useKaders,
  usePatient,
  usePatientAdherence,
  useReassignIntervention,
  useSitbImport,
  useUpdatePatientKader,
} from '@/hooks/queries'
import { KADER_STATUS, PHASE } from '@/lib/constants'
import { cn, fmt, getErrorMessage } from '@/lib/utils'
import type { ActivityEvent, DoseStatus, EscalatePayload, Intervention, KaderRef, PatientRef, SitbImportResult } from '@/types'

// =====================================================
// Komponen kecil bersama
// =====================================================
const DAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

/** Tujuh kotak dosis minggu ini (✓ hijau / ✗ merah / abu jika belum) */
export function WeekDoses({ days, loading }: { days?: { date: string; status: DoseStatus }[]; loading?: boolean }) {
  return (
    <div className="grid grid-cols-7 gap-2 sm:gap-3">
      {DAY_LABELS.map((label, i) => {
        const st = days?.[i]?.status
        const ok = st === 'diminum' || st === 'terlambat'
        const miss = st === 'terlewat'
        return (
          <div key={label} className="text-center">
            {loading ? (
              <Skeleton className="h-11 rounded-xl" />
            ) : (
              <div
                className={cn(
                  'grid h-11 place-items-center rounded-xl border',
                  ok ? 'border-ok-200 bg-ok-100 text-ok-600' : miss ? 'border-danger-200 bg-danger-100 text-danger-600' : 'border-line bg-slate-50 text-slate-300',
                )}
                title={st ? `${label}: ${DOSE_LABEL[st]}` : `${label}: belum ada data`}
              >
                {ok ? <CheckCircle2 className="size-5" /> : miss ? <XCircle className="size-5" /> : <Minus className="size-4" />}
              </div>
            )}
            <div className="mt-1.5 text-sm text-slate-500">{label}</div>
          </div>
        )
      })}
    </div>
  )
}
const DOSE_LABEL: Record<DoseStatus, string> = { diminum: 'diminum', terlambat: 'diminum (terlambat)', terlewat: 'terlewat', belum: 'belum' }

/** Ambil 7 hari minggu berjalan dari data kepatuhan bulanan (untuk eskalasi dari halaman pasien) */
function useCurrentWeekDoses(patientId: string, enabled: boolean) {
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
  const months = Array.from(new Set([format(monday, 'yyyy-MM'), format(addDays(monday, 6), 'yyyy-MM')]))
  const a = usePatientAdherence(enabled ? patientId : '', months[0])
  const b = usePatientAdherence(enabled && months[1] ? patientId : '', months[1] ?? months[0])
  const all = [...(a.data ?? []), ...(months[1] ? (b.data ?? []) : [])]
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = format(addDays(monday, i), 'yyyy-MM-dd')
    return { date: d, status: all.find((x) => x.date === d)?.status ?? ('belum' as DoseStatus) }
  })
  return { days, loading: a.isLoading }
}

// =====================================================
// Form Eskalasi Medis (header teal — sesuai Figma)
// =====================================================
export function EscalateModal({
  open,
  onClose,
  patient,
  problem,
  interventionId,
}: {
  open: boolean
  onClose: () => void
  patient: Pick<PatientRef, 'id' | 'name'>
  problem?: string
  /** jika ada → data dari GET /interventions/:id & POST /interventions/:id/escalate; jika tidak → endpoint pasien */
  interventionId?: string
}) {
  const { user } = useAuth()
  const [urgency, setUrgency] = useState<EscalatePayload['urgency']>('segera')
  const [scheduleAt, setScheduleAt] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const byIntervention = useEscalateIntervention()
  const byPatient = useEscalatePatient()
  const pending = byIntervention.isPending || byPatient.isPending

  const det = useInterventionDetail(open && interventionId ? interventionId : null)
  const pat = usePatient(open && !interventionId ? patient.id : '')
  const week = useCurrentWeekDoses(patient.id, open && !interventionId)

  useEffect(() => {
    if (open) {
      setUrgency('segera')
      setScheduleAt('')
      setNote('')
      setError(null)
    }
  }, [open])

  const d = det.data
  const p = pat.data
  const info = {
    age: d?.patient.age ?? p?.age,
    phase: d?.phase ?? p?.phase,
    kader: d?.kader ?? p?.kader ?? null,
    address: d?.patientAddress ?? p?.address ?? null,
    phone: d?.patientPhone ?? p?.phone ?? null,
    problem: d?.problem ?? problem ?? (p?.priorityReasons?.[0] || null),
    source: d?.source ?? null,
    at: d?.createdAt ?? null,
  }
  const loading = det.isLoading || pat.isLoading
  const unit = user?.facility.name.split(' ')[0] ?? 'Faskes'

  const submit = async () => {
    if (urgency === 'terjadwal' && !scheduleAt) return setError('Pilih jadwal pemeriksaan')
    const body: EscalatePayload = {
      urgency,
      note: note.trim() || undefined,
      scheduleAt: scheduleAt ? new Date(scheduleAt).toISOString() : undefined,
    }
    try {
      if (interventionId) await byIntervention.mutateAsync({ id: interventionId, body })
      else await byPatient.mutateAsync({ id: patient.id, body })
      toast.success(`Kasus ${patient.name} dieskalasi ke Dokter Paru`)
      onClose()
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={`Eskalasi ${patient.name}`}
      header={
        <div className="relative bg-brand-500 px-6 py-6 text-white sm:px-10 sm:py-7">
          <div className="text-[13px] font-medium uppercase tracking-[0.08em] text-white/80">Form Eskalasi Medis</div>
          <h2 className="h-display mt-1.5 text-2xl font-bold sm:text-[28px]">Eskalasi ke Dokter Paru / Unit {unit}</h2>
          <div className="mt-1 text-base text-white/85">
            {patient.name} • {patient.id}
          </div>
          <button onClick={onClose} className="focus-ring absolute right-5 top-5 rounded-lg p-1.5 text-white/90 hover:bg-white/10" aria-label="Tutup">
            <X className="size-6" />
          </button>
        </div>
      }
      bodyClassName="space-y-6 sm:px-10 sm:pt-8"
      footer={
        <div className="flex w-full gap-3 sm:px-2">
          <Button size="lg" className="h-14 flex-1 text-base" loading={pending} onClick={submit} icon={<Send className="size-5" />}>
            Kirim Eskalasi
          </Button>
          <Button size="lg" variant="secondary" className="h-14 px-8 text-base" onClick={onClose}>
            Batal
          </Button>
        </div>
      }
    >
      {/* Ringkasan pasien */}
      <section className="relative rounded-2xl border border-slate-100 bg-slate-50 p-6">
        <SectionLabel>Ringkasan Pasien</SectionLabel>
        {info.phone && (
          <a href={`tel:${info.phone.replace(/[^\d+]/g, '')}`} className="focus-ring absolute right-5 top-5 grid size-12 place-items-center rounded-full border border-brand-200 bg-brand-50 text-brand-600 hover:bg-brand-100" aria-label={`Telepon ${patient.name}`} title={info.phone}>
            <Phone className="size-5" />
          </a>
        )}
        {loading ? (
          <Skeleton className="h-20" />
        ) : (
          <dl className="grid gap-x-8 gap-y-3 text-[17px] sm:grid-cols-2">
            <div>
              <dt className="inline text-slate-500">Nama: </dt>
              <dd className="inline font-semibold">
                {patient.name}
                {info.age !== undefined && `, ${info.age} thn`}
              </dd>
            </div>
            <div>
              <dt className="inline text-slate-500">ID: </dt>
              <dd className="inline font-mono text-base">{patient.id}</dd>
            </div>
            <div>
              <dt className="inline text-slate-500">Fase: </dt>
              <dd className="inline font-semibold">{info.phase ? PHASE[info.phase] : '-'}</dd>
            </div>
            <div>
              <dt className="inline text-slate-500">Kader: </dt>
              <dd className="inline font-semibold">{info.kader?.name ?? '-'}</dd>
            </div>
            {info.address && (
              <div className="flex items-center gap-2 text-[15px] text-slate-500 sm:col-span-2">
                <MapPin className="size-4 shrink-0" /> {info.address}
              </div>
            )}
          </dl>
        )}
      </section>

      {/* Masalah terdeteksi */}
      {info.problem && (
        <section className="rounded-2xl border border-danger-100 bg-danger-50 p-6">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.06em] text-danger-600">
            <AlertTriangle className="size-4" /> Masalah Terdeteksi
          </div>
          <p className="mt-2.5 text-lg font-medium text-danger-700">{info.problem}</p>
          {info.source && (
            <p className="mt-1 text-[15px] text-danger-600">
              Sumber: {info.source}
              {info.at && ` · ${fmt.ago(info.at)}`}
            </p>
          )}
        </section>
      )}

      <section>
        <SectionLabel>Timeline Dosis Minggu Ini</SectionLabel>
        <WeekDoses days={interventionId ? d?.weekDoses : week.days} loading={interventionId ? det.isLoading : week.loading} />
      </section>

      {/* Data tambahan untuk backend (urgensi, jadwal, catatan) */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Urgensi">
          <Segmented
            size="sm"
            value={urgency}
            onChange={setUrgency}
            activeClass="bg-brand-500 border-brand-500 text-white"
            options={[
              { value: 'segera', label: 'Segera (hari ini)' },
              { value: 'terjadwal', label: 'Terjadwal' },
            ]}
          />
        </Field>
        {urgency === 'terjadwal' && (
          <Field label="Jadwal pemeriksaan" required error={error ?? undefined}>
            <Input type="datetime-local" value={scheduleAt} invalid={!!error} onChange={(e) => (setScheduleAt(e.target.value), setError(null))} />
          </Field>
        )}
        <div className="sm:col-span-2">
          <Field label="Catatan untuk dokter (opsional)">
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ringkas gejala, temuan kader, atau permintaan tindak lanjut…" />
          </Field>
        </div>
      </section>
    </Modal>
  )
}

// =====================================================
// Detail kasus intervensi (modal ringkas — sesuai Figma)
// =====================================================
export function InterventionDetailModal({ interventionId, onClose, onEscalate }: { interventionId: string | null; onClose: () => void; onEscalate: (item: Intervention) => void }) {
  const { data: d, isLoading, isError, refetch } = useInterventionDetail(interventionId)
  const escalated = d?.status === 'dieskalasi'
  return (
    <Modal
      open={!!interventionId}
      onClose={onClose}
      title={d ? d.patient.name : 'Detail Kasus'}
      size="md"
      header={
        <div className="relative border-b border-slate-100 px-6 pb-6 pt-7 sm:px-10">
          {d ? <PriorityBadge level={d.priority} /> : <Skeleton className="h-6 w-28" />}
          <h2 className="h-display mt-3 text-[26px] font-bold text-ink">
            {d ? `${d.patient.name}, ${d.patient.age} thn` : <Skeleton className="h-8 w-56" />}
          </h2>
          {d && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono text-sm text-slate-400">
                {d.patient.id} · {PHASE[d.phase]}
              </span>
              <Link to={`/pasien/${d.patient.id}`} onClick={onClose} className="text-[13px] font-semibold text-brand-600 hover:underline">
                Buka profil lengkap →
              </Link>
            </div>
          )}
          <button onClick={onClose} className="focus-ring absolute right-6 top-6 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Tutup">
            <X className="size-6" />
          </button>
        </div>
      }
      bodyClassName="space-y-6 sm:px-10"
      footer={
        d && (
          <div className="flex w-full gap-3 sm:px-2">
            <Button size="lg" variant={escalated ? 'secondary' : 'danger'} className="h-14 flex-1 text-base" disabled={escalated} onClick={() => onEscalate(d)} icon={<AlertTriangle className="size-5" />}>
              {escalated ? 'Sudah Dieskalasi' : 'Eskalasi Medis'}
            </Button>
            <Button size="lg" variant="secondary" className="h-14 px-8 text-base" onClick={onClose}>
              Tutup
            </Button>
          </div>
        )
      }
    >
      {isError ? (
        <ErrorState error="Detail kasus tidak dapat dimuat" onRetry={() => refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <div className="text-[15px] text-slate-500">PMO / Kader</div>
              {isLoading ? <Skeleton className="mt-2 h-10" /> : (
                <>
                  <div className="mt-1.5 text-lg font-semibold">{d?.kader?.name ?? 'Belum ditugaskan'}</div>
                  <div className="text-[15px] text-slate-500">{d?.kader?.wilayah}</div>
                </>
              )}
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <div className="text-[15px] text-slate-500">Terakhir Dipantau</div>
              {isLoading || !d ? <Skeleton className="mt-2 h-10" /> : (
                <>
                  <div className="mt-1.5 text-lg font-semibold">{fmt.ago(d.createdAt)}</div>
                  <div className="text-[15px] text-slate-500">{d.source}</div>
                </>
              )}
            </div>
          </div>
          <section>
            <SectionLabel>Kepatuhan Dosis Minggu Ini</SectionLabel>
            <WeekDoses days={d?.weekDoses} loading={isLoading} />
          </section>
          <section>
            <SectionLabel>Riwayat Efek Samping</SectionLabel>
            {isLoading ? (
              <Skeleton className="h-14" />
            ) : d?.sideEffects.length ? (
              <ul className="space-y-3">
                {d.sideEffects.map((s) => (
                  <li key={s} className="flex items-center gap-3 rounded-xl border border-warn-200 bg-warn-50 px-5 py-3.5 text-[17px] text-ink">
                    <AlertTriangle className="size-5 shrink-0 text-warn-500" /> {s}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-line px-5 py-3.5 text-sm text-muted">Tidak ada efek samping yang dilaporkan.</p>
            )}
          </section>
          {d?.kaderNote && (
            <section className="rounded-2xl border border-info-100 bg-info-50 px-6 py-5">
              <div className="font-semibold text-info-700">Catatan Kader</div>
              <p className="mt-1.5 text-[17px] text-info-700/90">{d.kaderNote}</p>
            </section>
          )}
        </>
      )}
    </Modal>
  )
}

// =====================================================
// Preview video VDOT (dari Live Telemetry Feed)
// =====================================================
export function VdotPreviewModal({ event, onClose }: { event: ActivityEvent | null; onClose: () => void }) {
  const v = event?.verification
  return (
    <Modal open={!!event} onClose={onClose} size="md" title="Video VDOT Preview" description={event && `${event.patient.name} · ${event.patient.id}`} bodyClassName="space-y-5 sm:px-10 sm:py-8">
      {event && (
        <>
          {event.mediaUrl ? (
            <video src={event.mediaUrl} controls className="aspect-video w-full rounded-2xl bg-slate-900" />
          ) : (
            <div className="grid aspect-video w-full place-items-center rounded-2xl bg-slate-900 text-slate-400">
              <div className="text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-white/10 text-white">
                  <Play className="ml-1 size-7" />
                </span>
                <p className="mt-4 text-[15px]">Video VDOT · {fmt.ago(event.at)}</p>
              </div>
            </div>
          )}
          {v && (
            <div className={cn('flex items-center gap-4 rounded-2xl border px-6 py-4', v.verified ? 'border-ok-200 bg-ok-50' : 'border-warn-200 bg-warn-50')}>
              {v.verified ? <CheckCircle2 className="size-6 shrink-0 text-ok-600" /> : <AlertTriangle className="size-6 shrink-0 text-warn-600" />}
              <div>
                <div className={cn('text-lg font-semibold', v.verified ? 'text-ok-700' : 'text-warn-700')}>{v.verified ? 'Terverifikasi Otomatis' : 'Perlu Verifikasi Manual'}</div>
                <div className={cn('text-[15px]', v.verified ? 'text-ok-600' : 'text-warn-700')}>{v.note}</div>
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}

// =====================================================
// Re-assign kader
// =====================================================
export function ReassignModal({
  open,
  onClose,
  patient,
  currentKader,
  interventionId,
}: {
  open: boolean
  onClose: () => void
  patient: Pick<PatientRef, 'id' | 'name'>
  currentKader: KaderRef | null
  interventionId?: string
}) {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const { data: kaders = [], isLoading } = useKaders()
  const byIntervention = useReassignIntervention()
  const byPatient = useUpdatePatientKader()
  const pending = byIntervention.isPending || byPatient.isPending

  useEffect(() => {
    if (open) {
      setQ('')
      setSelected(null)
      setReason('')
    }
  }, [open])

  const list = useMemo(
    () =>
      kaders
        .filter((k) => k.id !== currentKader?.id && k.status !== 'offline')
        .filter((k) => !q || `${k.name} ${k.wilayah}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => Number(b.wilayah === currentKader?.wilayah) - Number(a.wilayah === currentKader?.wilayah) || a.patientCount - b.patientCount),
    [kaders, q, currentKader],
  )

  const submit = async () => {
    if (!selected) return toast.error('Pilih kader tujuan terlebih dahulu')
    try {
      if (interventionId) await byIntervention.mutateAsync({ id: interventionId, body: { kaderId: selected, reason: reason || 'Dialihkan oleh faskes' } })
      else await byPatient.mutateAsync({ id: patient.id, kaderId: selected })
      const k = kaders.find((x) => x.id === selected)
      toast.success(`${patient.name} kini didampingi ${k?.name}`)
      onClose()
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Re-assign Kader Pendamping"
      description={`${patient.name} · saat ini: ${currentKader ? `${currentKader.name} (${currentKader.wilayah})` : 'belum ada'}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button loading={pending} onClick={submit} icon={<UserCheck className="size-4" />} disabled={!selected}>
            Tugaskan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <SearchInput value={q} onChange={setQ} placeholder="Cari nama kader atau wilayah…" />
        <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {isLoading && <p className="py-6 text-center text-xs text-muted">Memuat daftar kader…</p>}
          {!isLoading && list.length === 0 && <p className="py-6 text-center text-xs text-muted">Tidak ada kader yang cocok.</p>}
          {list.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => setSelected(k.id)}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition',
                selected === k.id ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-100' : 'border-line hover:bg-slate-50',
              )}
            >
              <Avatar name={k.name} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {k.name}
                  {k.wilayah === currentKader?.wilayah && <Badge tone="brand">Wilayah sama</Badge>}
                </div>
                <div className="text-[11px] text-muted">
                  {k.wilayah} · {k.patientCount} pasien · sukses {k.successRate}%
                </div>
              </div>
              <Badge tone={KADER_STATUS[k.status].tone}>{KADER_STATUS[k.status].label}</Badge>
            </button>
          ))}
        </div>
        <Field label="Alasan pengalihan">
          <Select value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="">Pilih alasan…</option>
            <option>Kader berhalangan / istirahat</option>
            <option>Beban kerja kader terlalu tinggi</option>
            <option>Pasien pindah domisili</option>
            <option>Permintaan pasien</option>
            <option>Tidak ada respons kader melewati batas waktu</option>
          </Select>
        </Field>
      </div>
    </Modal>
  )
}

// =====================================================
// Import dari SITB
// =====================================================
export function ImportSitbModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<SitbImportResult | null>(null)
  const [drag, setDrag] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const mut = useSitbImport()

  useEffect(() => {
    if (open) {
      setFile(null)
      setResult(null)
    }
  }, [open])

  const accept = (f: File | undefined) => {
    if (!f) return
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) return toast.error('Format harus .xlsx, .xls, atau .csv')
    if (f.size > 10 * 1024 * 1024) return toast.error('Ukuran maksimal 10 MB')
    setFile(f)
  }

  const submit = async () => {
    if (!file) return
    try {
      const r = await mut.mutateAsync(file)
      setResult(r)
      toast.success('Import SITB selesai')
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import dari SITB"
      description="Unggah file ekspor Sistem Informasi Tuberkulosis untuk memperbarui data pasien tanpa pencatatan ulang."
      footer={
        result ? (
          <Button onClick={onClose}>Selesai</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Batal
            </Button>
            <Button loading={mut.isPending} disabled={!file} onClick={submit} icon={<UploadCloud className="size-4" />}>
              Import
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-ok-50 p-4 text-ok-600">
            <CheckCircle2 className="size-6" />
            <div className="text-sm font-semibold">File berhasil diproses</div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              ['Baru', result.imported, 'text-brand-600'],
              ['Diperbarui', result.updated, 'text-info-700'],
              ['Dilewati', result.skipped, 'text-warn-700'],
            ].map(([l, v, c]) => (
              <div key={l as string} className="rounded-xl border border-line p-3">
                <div className={cn('text-2xl font-extrabold', c as string)}>{v}</div>
                <div className="text-xs text-muted">{l}</div>
              </div>
            ))}
          </div>
          {result.errors.length > 0 && (
            <div className="rounded-xl border border-danger-100 bg-danger-50 p-3 text-xs text-danger-700">
              <p className="mb-1 font-semibold">Baris bermasalah:</p>
              <ul className="list-disc space-y-0.5 pl-4">
                {result.errors.map((e) => (
                  <li key={e.row}>
                    Baris {e.row}: {e.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => (e.preventDefault(), setDrag(true))}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            accept(e.dataTransfer.files[0])
          }}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition',
            drag ? 'border-brand-400 bg-brand-50' : 'border-line hover:border-brand-300 hover:bg-slate-50',
          )}
        >
          <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => accept(e.target.files?.[0])} />
          {file ? (
            <>
              <FileSpreadsheet className="mb-2 size-10 text-brand-500" />
              <p className="text-sm font-semibold">{file.name}</p>
              <p className="text-xs text-muted">{(file.size / 1024).toFixed(1)} KB · klik untuk ganti</p>
            </>
          ) : (
            <>
              <UploadCloud className="mb-2 size-10 text-brand-400" />
              <p className="text-sm font-semibold">Tarik & lepas file di sini</p>
              <p className="text-xs text-muted">atau klik untuk memilih · .xlsx / .csv · maks 10 MB</p>
            </>
          )}
        </div>
      )}
    </Modal>
  )
}

// =====================================================
// Hook: kelola modal aksi untuk daftar intervensi
// =====================================================
export function useInterventionActions() {
  const [state, setState] = useState<{ kind: 'escalate' | 'reassign' | 'detail'; item: Intervention } | null>(null)
  const close = () => setState(null)
  const modals = (
    <>
      {state?.kind === 'escalate' && <EscalateModal open onClose={close} patient={state.item.patient} problem={state.item.problem} interventionId={state.item.id} />}
      {state?.kind === 'reassign' && <ReassignModal open onClose={close} patient={state.item.patient} currentKader={state.item.kader} interventionId={state.item.id} />}
      <InterventionDetailModal interventionId={state?.kind === 'detail' ? state.item.id : null} onClose={close} onEscalate={(item) => setState({ kind: 'escalate', item })} />
    </>
  )
  return {
    escalate: (item: Intervention) => setState({ kind: 'escalate', item }),
    reassign: (item: Intervention) => setState({ kind: 'reassign', item }),
    detail: (item: Intervention) => setState({ kind: 'detail', item }),
    modals,
  }
}
