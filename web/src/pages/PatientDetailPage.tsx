import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { addMonths, format, getDay, parseISO, startOfMonth, subMonths } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Flag,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react'
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, ErrorState, Skeleton } from '@/components/ui'
import { PhaseBadge, PriorityBadge } from '@/components/shared'
import { EscalateModal, ReassignModal } from '@/components/modals'
import { usePatient, usePatientAdherence, usePatientFollowUps, usePatientSymptoms, usePatientTimeline } from '@/hooks/queries'
import { FOLLOWUP_METHOD, FOLLOWUP_RESULT, OUTCOME, TRIAGE } from '@/lib/constants'
import { cn, fmt } from '@/lib/utils'
import type { DoseStatus, PatientDetail } from '@/types'

export default function PatientDetailPage() {
  const { id = '' } = useParams()
  const { data: p, isLoading, isError, error, refetch } = usePatient(id)
  const [modal, setModal] = useState<'escalate' | 'reassign' | null>(null)

  if (isLoading)
    return (
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    )
  if (isError || !p)
    return (
      <Card>
        <ErrorState error={error} onRetry={refetch} />
        <div className="pb-8 text-center">
          <Link to="/pasien" className="text-sm font-semibold text-brand-600 hover:underline">← Kembali ke daftar pasien</Link>
        </div>
      </Card>
    )

  return (
    <>
      <Link to="/pasien" className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand-600">
        <ArrowLeft className="size-3.5" /> Manajemen Pasien
      </Link>

      {/* Header pasien */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={p.name} size="xl" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{p.name}</h1>
              <p className="text-sm text-muted">
                {p.id} · {p.gender === 'L' ? 'Laki-laki' : 'Perempuan'}, {p.age} tahun · TB {p.tbType === 'SO' ? 'Sensitif Obat' : 'Resistan Obat'}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <PhaseBadge phase={p.phase} />
                <PriorityBadge level={p.priority} />
                <Badge tone="neutral">{OUTCOME[p.outcome]}</Badge>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`tel:${p.phone.replace(/\D/g, '')}`}>
              <Button variant="secondary" icon={<Phone className="size-4" />}>Telepon</Button>
            </a>
            <a href={`https://wa.me/62${p.phone.replace(/\D/g, '').replace(/^0/, '')}`} target="_blank" rel="noreferrer">
              <Button variant="secondary" icon={<MessageCircle className="size-4" />}>WhatsApp</Button>
            </a>
            <Button variant="outline-brand" icon={<UserCheck className="size-4" />} onClick={() => setModal('reassign')}>Re-assign Kader</Button>
            <Button variant="danger" icon={<Stethoscope className="size-4" />} onClick={() => setModal('escalate')}>Eskalasi Medis</Button>
          </div>
        </div>
        <TreatmentProgress p={p} />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <AdherenceCalendar p={p} />
          <SymptomReports id={p.id} />
          <FollowUps id={p.id} />
        </div>
        <div className="space-y-6">
          <PriorityCard p={p} />
          <ProfileCard p={p} />
          <RegimenCard p={p} />
          <TimelineCard id={p.id} />
        </div>
      </div>

      <EscalateModal open={modal === 'escalate'} onClose={() => setModal(null)} patient={p} />
      <ReassignModal open={modal === 'reassign'} onClose={() => setModal(null)} patient={p} currentKader={p.kader} />
    </>
  )
}

function TreatmentProgress({ p }: { p: PatientDetail }) {
  const pct = Math.min(100, Math.round((p.treatmentDay / p.totalDays) * 100))
  const intensivePct = (56 / p.totalDays) * 100
  return (
    <div className="mt-6 grid gap-5 border-t border-line pt-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-semibold text-muted">Progres pengobatan</span>
          <span className="text-sm font-bold">
            Hari ke-{p.treatmentDay} <span className="font-normal text-muted">dari {p.totalDays}</span>
          </span>
        </div>
        <div className="relative mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
          <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${intensivePct}%` }} title="Batas fase intensif" />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-muted">
          <span>Mulai {fmt.date(p.startDate)}</span>
          <span>Fase lanjutan mulai {fmt.date(p.intensivePhaseEnd)}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Kepatuhan', `${p.adherence}%`, p.adherence >= 90 ? 'text-ok-600' : p.adherence >= 75 ? 'text-warn-700' : 'text-danger-600'],
          ['Dosis diminum', p.stats.taken, 'text-ink'],
          ['Terlewat', p.stats.missed, p.stats.missed > 0 ? 'text-danger-600' : 'text-ink'],
          ['Hari beruntun', p.stats.streak, 'text-brand-600'],
        ].map(([l, v, c]) => (
          <div key={l as string} className="rounded-xl bg-slate-50 px-3 py-2.5">
            <div className={cn('text-xl font-extrabold', c as string)}>{v}</div>
            <div className="text-[11px] text-muted">{l}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

const DOSE_STYLE: Record<DoseStatus, { cls: string; label: string }> = {
  diminum: { cls: 'bg-brand-500 text-white', label: 'Diminum' },
  terlambat: { cls: 'bg-warn-100 text-warn-700 ring-1 ring-inset ring-warn-500/40', label: 'Terlambat' },
  terlewat: { cls: 'bg-danger-50 text-danger-600 ring-1 ring-inset ring-danger-500/50', label: 'Terlewat' },
  belum: { cls: 'bg-slate-50 text-muted', label: 'Belum' },
}

function AdherenceCalendar({ p }: { p: PatientDetail }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const key = format(month, 'yyyy-MM')
  const { data, isLoading } = usePatientAdherence(p.id, key)
  const canPrev = startOfMonth(parseISO(p.startDate)) < month
  const canNext = month < startOfMonth(new Date())
  const lead = (getDay(month) + 6) % 7 // mulai Senin
  const byDate = useMemo(() => new Map((data ?? []).map((d) => [d.date, d])), [data])
  const days = Array.from({ length: new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate() }, (_, i) => format(new Date(month.getFullYear(), month.getMonth(), i + 1), 'yyyy-MM-dd'))
  const counts = (data ?? []).reduce((acc, d) => ((acc[d.status] = (acc[d.status] ?? 0) + 1), acc), {} as Record<string, number>)

  return (
    <Card className="pb-5">
      <CardHeader
        title="Kalender Kepatuhan Minum Obat"
        subtitle="Konfirmasi via video (VOT), kader, atau sinkron offline"
        action={
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="size-8" disabled={!canPrev} onClick={() => setMonth((m) => subMonths(m, 1))} aria-label="Bulan sebelumnya"><ChevronLeft className="size-4" /></Button>
            <span className="w-28 text-center text-xs font-bold capitalize">{format(month, 'MMMM yyyy', { locale: localeId })}</span>
            <Button variant="ghost" size="icon" className="size-8" disabled={!canNext} onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Bulan berikutnya"><ChevronRight className="size-4" /></Button>
          </div>
        }
      />
      <div className="px-5 pt-4">
        <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold uppercase text-muted">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className={cn('mt-1.5 grid grid-cols-7 gap-1.5', isLoading && 'opacity-50')}>
          {Array.from({ length: lead }, (_, i) => <div key={`l${i}`} />)}
          {days.map((d) => {
            const rec = byDate.get(d)
            const st = rec ? DOSE_STYLE[rec.status] : null
            return (
              <div
                key={d}
                title={rec ? `${fmt.date(d)} · ${st!.label}${rec.confirmedAt ? ` · ${format(parseISO(rec.confirmedAt), 'HH.mm')}` : ''}${rec.method ? ` · ${rec.method}` : ''}` : `${fmt.date(d)} · di luar masa pengobatan`}
                className={cn('grid aspect-square max-h-12 place-items-center rounded-lg text-xs font-semibold', st ? st.cls : 'text-slate-300')}
              >
                {Number(d.slice(-2))}
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px]">
          {(Object.keys(DOSE_STYLE) as DoseStatus[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className={cn('size-3 rounded', DOSE_STYLE[s].cls)} /> {DOSE_STYLE[s].label}
              <b className="tabular-nums">{counts[s] ?? 0}</b>
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}

function SymptomReports({ id }: { id: string }) {
  const { data, isLoading } = usePatientSymptoms(id)
  return (
    <Card className="pb-2">
      <CardHeader title={<><HeartPulse className="size-4 text-danger-500" /> Riwayat Keluhan & Triase</>} subtitle="Hasil triase berbasis aturan — keluhan merah wajib dievaluasi tenaga kesehatan" />
      <div className="mt-3 divide-y divide-line">
        {isLoading && <div className="p-5"><Skeleton className="h-16" /></div>}
        {data?.length === 0 && <EmptyState title="Belum ada laporan keluhan" />}
        {data?.map((r) => (
          <div key={r.id} className="flex gap-4 px-5 py-4">
            <span className={cn('mt-1 h-10 w-1 shrink-0 rounded-full', { merah: 'bg-danger-500', kuning: 'bg-warn-500', hijau: 'bg-ok-500' }[r.triage])} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={TRIAGE[r.triage].tone}>Triase {TRIAGE[r.triage].label}</Badge>
                <span className="text-[11px] text-muted">{fmt.dateTime(r.reportedAt)}</span>
                <Badge tone={r.status === 'baru' ? 'info' : r.status === 'ditinjau' ? 'warn' : 'neutral'} className="ml-auto capitalize">{r.status}</Badge>
              </div>
              <p className="mt-1.5 text-sm font-semibold">{r.symptoms.join(', ')}</p>
              {r.note && <p className="mt-0.5 text-xs text-ink/70">“{r.note}”</p>}
              {r.photoUrl && (
                <a href={r.photoUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block" title="Buka foto ukuran penuh">
                  <img src={r.photoUrl} alt={`Foto kondisi: ${r.symptoms.join(', ')}`} loading="lazy" className="h-28 max-w-full rounded-lg border border-line object-cover" />
                </a>
              )}
              <p className="mt-1 text-[11px] text-muted">Ditangani: {r.handledBy ?? '—'} · {TRIAGE[r.triage].desc}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

function FollowUps({ id }: { id: string }) {
  const { data, isLoading } = usePatientFollowUps(id)
  return (
    <Card className="pb-2">
      <CardHeader title={<><ClipboardList className="size-4 text-brand-500" /> Riwayat Follow-up Kader</>} subtitle="Dicatat dari Aplikasi Kader" />
      <div className="mt-3 divide-y divide-line">
        {isLoading && <div className="p-5"><Skeleton className="h-16" /></div>}
        {data?.length === 0 && <EmptyState title="Belum ada follow-up" />}
        {data?.map((f) => (
          <div key={f.id} className="px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">{f.by}</span>
              {f.method && <Badge tone="neutral">{FOLLOWUP_METHOD[f.method]}</Badge>}
              <span className="text-[11px] text-muted">{fmt.dateTime(f.at)}</span>
              <Badge tone={FOLLOWUP_RESULT[f.result].tone} className="ml-auto">{FOLLOWUP_RESULT[f.result].label}</Badge>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink/75">{f.note}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}

function PriorityCard({ p }: { p: PatientDetail }) {
  const danger = p.priority === 'prioritas_tinggi'
  return (
    <Card className={cn('p-5', danger && 'border-danger-100 bg-danger-50/40')}>
      <h3 className="flex items-center gap-2 text-[15px] font-bold">
        <Flag className={cn('size-4', danger ? 'text-danger-500' : 'text-brand-500')} /> Alasan Prioritas
      </h3>
      {p.priorityReasons.length === 0 ? (
        <p className="mt-2 flex items-center gap-2 text-xs text-ok-600"><ShieldCheck className="size-4" /> Tidak ada tanda risiko. Pemantauan rutin.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {p.priorityReasons.map((r) => (
            <li key={r} className="flex gap-2 text-xs">
              <AlertTriangle className={cn('mt-0.5 size-3.5 shrink-0', danger ? 'text-danger-500' : 'text-warn-600')} />
              {r}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function ProfileCard({ p }: { p: PatientDetail }) {
  const rows: [string, React.ReactNode][] = [
    ['NIK', <span key="nik" className="font-mono">{p.nik}</span>],
    ['No. HP', p.phone],
    ['Alamat', <span key="addr" className="inline-flex gap-1"><MapPin className="mt-0.5 size-3 shrink-0 text-muted" />{p.address}</span>],
    ['Mulai berobat', fmt.date(p.startDate)],
    ['Kontrol berikutnya', p.nextControlDate ? <span key="ctrl" className="inline-flex items-center gap-1 font-semibold text-brand-700"><CalendarClock className="size-3" />{fmt.date(p.nextControlDate)}</span> : '—'],
    ['Konfirmasi terakhir', p.lastConfirmationAt ? fmt.ago(p.lastConfirmationAt) : 'Belum ada'],
  ]
  return (
    <Card className="p-5">
      <h3 className="text-[15px] font-bold">Data Pasien</h3>
      <dl className="mt-3 space-y-2.5">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[110px_1fr] gap-2 text-xs">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 rounded-xl border border-line p-3">
        <div className="text-[11px] font-semibold text-muted">Kader pendamping</div>
        {p.kader ? (
          <div className="mt-2 flex items-center gap-2.5">
            <Avatar name={p.kader.name} size="sm" />
            <div className="text-sm font-semibold">{p.kader.name} <span className="block text-[11px] font-normal text-muted">{p.kader.wilayah}</span></div>
          </div>
        ) : (
          <p className="mt-1 text-xs italic text-muted">Belum ditugaskan</p>
        )}
      </div>
      {p.riskFactors.length > 0 && (
        <div className="mt-4">
          <div className="text-[11px] font-semibold text-muted">Faktor risiko LTFU</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">{p.riskFactors.map((f) => <Badge key={f} tone="warn">{f}</Badge>)}</div>
        </div>
      )}
      <p className="mt-4 flex items-center gap-1.5 text-[10px] text-muted">
        <ShieldCheck className="size-3" /> {p.consentShareWithKader ? 'Pasien menyetujui berbagi data dengan kader' : 'Pasien belum memberi persetujuan berbagi data'}
      </p>
    </Card>
  )
}

function RegimenCard({ p }: { p: PatientDetail }) {
  return (
    <Card className="p-5">
      <h3 className="flex items-center gap-2 text-[15px] font-bold"><Pill className="size-4 text-brand-500" /> Jadwal Obat Harian</h3>
      <ul className="mt-3 space-y-2">
        {p.regimen.map((r) => (
          <li key={r.drug} className="rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="text-xs font-semibold">{r.drug}</div>
            <div className="text-[11px] text-muted">{r.dose} · {r.time}</div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[10px] text-muted">Regimen ditetapkan dokter. TB Mate tidak mengubah dosis.</p>
    </Card>
  )
}

function TimelineCard({ id }: { id: string }) {
  const { data, isLoading } = usePatientTimeline(id)
  const dot = { mulai: 'bg-brand-500', fase: 'bg-info-500', kontrol: 'bg-ok-500', eskalasi: 'bg-danger-500', catatan: 'bg-slate-400', selesai: 'bg-ok-600' }
  const stateDot = { selesai: 'bg-ok-500', berjalan: 'bg-brand-500 animate-pulse-dot', menunggu: 'bg-slate-300' }
  return (
    <Card className="p-5">
      <h3 className="text-[15px] font-bold">Timeline Terapi</h3>
      {isLoading && <Skeleton className="mt-3 h-24" />}
      <ol className="relative mt-4 space-y-4 border-l border-line pl-5">
        {data?.map((e) => (
          <li key={e.id} className="relative">
            <span className={cn('absolute -left-[25px] top-1 size-2.5 rounded-full ring-4 ring-white', e.state ? stateDot[e.state] : dot[e.kind])} />
            <div className="text-xs font-semibold">{e.title}</div>
            {e.at && <div className="text-[11px] text-muted">{fmt.date(e.at)}</div>}
            {e.description && <div className="mt-0.5 text-[11px] text-ink/70">{e.description}</div>}
          </li>
        ))}
      </ol>
    </Card>
  )
}
