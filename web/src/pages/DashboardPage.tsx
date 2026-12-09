import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, ExternalLink, FileDown, Play, RefreshCw, UserCheck, Users, Video, Zap } from 'lucide-react'
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, ErrorState, IconChip, Segmented, Skeleton } from '@/components/ui'
import { InterventionActions, KaderCell, PageHeader, PatientCell, PriorityBadge } from '@/components/shared'
import { ImportSitbModal, VdotPreviewModal, useInterventionActions } from '@/components/modals'
import { AdherenceTrendChart } from '@/components/charts'
import { useActivityFeed, useDashboardSummary, useInterventions, useKaderWorkload, useTrends } from '@/hooks/queries'
import { useAuth } from '@/context/AuthContext'
import { ACTIVITY_STATUS } from '@/lib/constants'
import { cn, fmt } from '@/lib/utils'
import type { ActivityEvent, ActivityFilter } from '@/types'

export default function DashboardPage() {
  const { user } = useAuth()
  const [importOpen, setImportOpen] = useState(false)

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`${fmt.longDate(new Date())} · Faskes: ${user?.facility.name}`}
        actions={
          <Button size="lg" icon={<FileDown className="size-5" />} onClick={() => setImportOpen(true)}>
            Import dari SITB
          </Button>
        }
      />
      <SummaryCards />
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <LiveFeed />
        <PriorityList />
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <TrendCard />
        <WorkloadCard />
      </div>
      <ImportSitbModal open={importOpen} onClose={() => setImportOpen(false)} />
    </>
  )
}

// ---------------------------------------------------------------------------
function SummaryCards() {
  const { data, isLoading, isError, refetch } = useDashboardSummary()
  if (isError)
    return (
      <Card>
        <ErrorState error="Ringkasan tidak dapat dimuat" onRetry={refetch} />
      </Card>
    )
  const v = (n: ReactNode) => (isLoading ? <Skeleton className="h-10 w-28" /> : n)
  const up = (data?.adherenceDelta ?? 0) >= 0
  const big = 'h-display mt-5 text-[40px] font-bold leading-none tracking-tight'

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <IconChip tone="brand">
            <Users className="size-6" />
          </IconChip>
          <Badge tone="brand">Aktif</Badge>
        </div>
        <div className={big}>{v(fmt.number(data?.activePatients ?? 0))}</div>
        <p className="mt-2 text-[15px] text-slate-600">Pasien Aktif Terdaftar</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-brand-50 py-2">
            <div className="text-[15px] font-bold text-brand-700">{data?.intensivePct ?? '–'}%</div>
            <div className="text-xs text-brand-700">Fase Intensif</div>
          </div>
          <div className="rounded-xl bg-slate-50 py-2">
            <div className="text-[15px] font-bold text-slate-700">{data?.continuationPct ?? '–'}%</div>
            <div className="text-xs text-slate-500">Fase Lanjutan</div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <IconChip tone="ok">
            <Activity className="size-6" />
          </IconChip>
          {data && (
            <Badge tone={up ? 'ok' : 'danger'}>
              {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {up ? '+' : ''}
              {fmt.pct(data.adherenceDelta)}
            </Badge>
          )}
        </div>
        <div className={big}>{v(fmt.pct(data?.adherenceRate ?? 0))}</div>
        <p className="mt-2 text-[15px] text-slate-600">Tingkat Kepatuhan Pengobatan</p>
      </Card>

      <Card className="border-2 border-danger-200 p-6 ring-4 ring-danger-50">
        <div className="flex items-start justify-between">
          <IconChip tone="danger">
            <AlertTriangle className="size-6" />
          </IconChip>
          <span className="rounded-full bg-danger-500 px-3 py-0.5 text-[13px] font-bold tracking-wide text-white">DARURAT</span>
        </div>
        <div className={cn(big, 'text-danger-500')}>{v(data?.highRiskCount ?? 0)}</div>
        <p className="mt-2 text-[15px] text-slate-600">Pasien Risiko Tinggi / LTFU</p>
        <Link
          to="/intervensi?priority=prioritas_tinggi"
          className="focus-ring mt-4 flex items-center gap-2 rounded-xl border border-danger-100 bg-danger-50 px-4 py-2.5 text-[15px] font-semibold text-danger-600 hover:bg-danger-100"
        >
          <Zap className="size-4 fill-warn-400 text-warn-500" /> Butuh Tindakan Segera
        </Link>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <IconChip tone="info">
            <UserCheck className="size-6" />
          </IconChip>
          <Badge tone="info">Bertugas</Badge>
        </div>
        <div className={big}>{v(data?.activeKader ?? 0)}</div>
        <p className="mt-2 text-[15px] text-slate-600">Kader PMO Aktif Bertugas</p>
        <div className="mt-4 rounded-xl border border-info-100 bg-info-50 px-4 py-2.5 text-[15px] text-info-700">
          Rata-rata: <b>{data?.avgPatientsPerKader ?? '–'} Pasien/Kader</b>
        </div>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
const FEED_ICON: Record<ActivityEvent['type'], { icon: typeof Video; cls: string }> = {
  video_dikirim: { icon: Video, cls: 'bg-ok-100 text-ok-600' },
  video_terverifikasi: { icon: Video, cls: 'bg-ok-100 text-ok-600' },
  efek_samping: { icon: AlertTriangle, cls: 'bg-danger-100 text-danger-500' },
  keluhan: { icon: AlertTriangle, cls: 'bg-warn-100 text-warn-600' },
  dosis_terlewat: { icon: AlertTriangle, cls: 'bg-danger-100 text-danger-500' },
  offline_sync: { icon: RefreshCw, cls: 'bg-info-100 text-info-600' },
  follow_up: { icon: UserCheck, cls: 'bg-brand-100 text-brand-600' },
}

function LiveFeed() {
  const [filter, setFilter] = useState<ActivityFilter>('semua')
  const [preview, setPreview] = useState<ActivityEvent | null>(null)
  const { data, isLoading, isError, refetch } = useActivityFeed(filter)

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="px-6 pt-6">
        <h3 className="h-display flex items-center gap-2.5 text-lg font-bold">
          <span className="size-2.5 rounded-full bg-ok-500 animate-pulse-dot" /> Live Telemetry Feed
        </h3>
        <p className="mt-0.5 text-[15px] text-muted">Aktivitas real-time dari Mobile App Pasien & Kader</p>
        <Segmented
          className="mt-4"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'semua', label: 'Semua' },
            { value: 'dosis_terlewat', label: 'Dosis Terlewat' },
            { value: 'efek_samping', label: 'Efek Samping' },
          ]}
        />
      </div>
      <div className="mt-4 max-h-[560px] flex-1 overflow-y-auto border-t border-slate-100">
        {isError ? (
          <ErrorState error="Feed tidak dapat dimuat" onRetry={refetch} />
        ) : isLoading ? (
          <div className="space-y-4 p-6">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : !data?.length ? (
          <EmptyState title="Belum ada aktivitas" description="Aktivitas pasien & kader akan muncul di sini secara real-time." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.map((a) => {
              const ic = FEED_ICON[a.type]
              const st = ACTIVITY_STATUS[a.status]
              const hasVideo = a.type === 'video_dikirim' || a.type === 'video_terverifikasi'
              return (
                <li key={a.id} className="flex gap-4 px-6 py-5">
                  <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', ic.cls)}>
                    <ic.icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <Link to={`/pasien/${a.patient.id}`} className="font-semibold text-ink hover:text-brand-600">
                        {a.patient.name}
                      </Link>
                      <span className="id-mono">{a.patient.id}</span>
                    </div>
                    <p className="mt-0.5 text-[15px] text-slate-600">{a.message}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm text-slate-400">{fmt.ago(a.at)}</span>
                      <div className="flex items-center gap-2">
                        {hasVideo && (
                          <button onClick={() => setPreview(a)} className="focus-ring inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-3 py-0.5 text-sm font-medium text-brand-700 hover:bg-brand-100">
                            <Play className="size-3.5" /> Lihat
                          </button>
                        )}
                        <Badge tone={st.tone}>
                          {a.status === 'terverifikasi' ? '✓ ' : a.status === 'tersinkron' ? '↑ ' : a.status === 'diteruskan' ? '⚠ ' : ''}
                          {st.label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <VdotPreviewModal event={preview} onClose={() => setPreview(null)} />
    </Card>
  )
}

// ---------------------------------------------------------------------------
function PriorityList() {
  const { data, isLoading, isError, refetch } = useInterventions({ page: 1, pageSize: 4, sort: 'priority' })
  const actions = useInterventionActions()
  const urgent = data?.items.filter((i) => i.priority !== 'normal') ?? []

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={
          <>
            <Zap className="size-5 text-danger-500" /> Daftar Prioritas Intervensi
            {data && <span className="rounded-full bg-danger-500 px-2.5 py-0.5 text-[13px] font-bold text-white">{data.total} AKTIF</span>}
          </>
        }
        subtitle="Pasien terdeteksi krisis kepatuhan dari Mobile App Pasien & Kader"
        action={
          <Link to="/intervensi" className="inline-flex shrink-0 items-center gap-1 text-[15px] font-semibold text-brand-600 hover:underline">
            Lihat Semua <ExternalLink className="size-3.5" />
          </Link>
        }
      />
      <div className="mt-5 overflow-x-auto px-6 pb-4">
        {isError ? (
          <ErrorState error="Daftar prioritas tidak dapat dimuat" onRetry={refetch} />
        ) : (
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <th className="th rounded-l-lg">Pasien & ID</th>
                <th className="th">Risiko</th>
                <th className="th">Kader</th>
                <th className="th rounded-r-lg">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading
                ? [0, 1, 2].map((i) => (
                    <tr key={i}>
                      <td colSpan={4} className="td">
                        <Skeleton className="h-16" />
                      </td>
                    </tr>
                  ))
                : urgent.map((it) => (
                    <tr key={it.id}>
                      <td className="td">
                        <PatientCell id={it.patient.id} name={it.patient.name} age={it.patient.age} />
                      </td>
                      <td className="td">
                        <PriorityBadge level={it.priority} />
                        <p className="mt-1.5 max-w-44 text-sm text-slate-600">{it.problem}</p>
                      </td>
                      <td className="td">
                        <KaderCell kader={it.kader} />
                      </td>
                      <td className="td">
                        <InterventionActions item={it} onEscalate={() => actions.escalate(it)} onReassign={() => actions.reassign(it)} onDetail={() => actions.detail(it)} />
                      </td>
                    </tr>
                  ))}
              {!isLoading && urgent.length === 0 && (
                <tr>
                  <td colSpan={4}>
                    <EmptyState title="Tidak ada kasus prioritas" description="Semua pasien terpantau baik." />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      {actions.modals}
    </Card>
  )
}

// ---------------------------------------------------------------------------
function TrendCard() {
  const [phase, setPhase] = useState<'semua' | 'intensif' | 'lanjutan'>('semua')
  const { data, isLoading, isError, refetch } = useTrends(6, phase)
  return (
    <Card>
      <CardHeader title="Tren Kepatuhan & Risk Mapping" subtitle="Kompatibel SITB · 6 bulan terakhir" />
      <div className="px-6">
        <Segmented
          className="mt-4"
          value={phase}
          onChange={setPhase}
          options={[
            { value: 'semua', label: 'Semua' },
            { value: 'intensif', label: 'Fase Intensif' },
            { value: 'lanjutan', label: 'Fase Lanjutan' },
          ]}
        />
      </div>
      <div className="mt-5 border-t border-slate-100 px-4 pb-5 pt-6">
        {isError ? <ErrorState error="Tren tidak dapat dimuat" onRetry={refetch} /> : isLoading || !data ? <Skeleton className="h-72" /> : <AdherenceTrendChart data={data} variant="area" height={300} />}
      </div>
    </Card>
  )
}

function WorkloadCard() {
  const { data, isLoading, isError, refetch } = useKaderWorkload()
  return (
    <Card>
      <CardHeader
        title="Beban Kerja Kader / PMO"
        subtitle="Top performer bulan ini"
        action={
          <Link to="/kader" className="inline-flex shrink-0 items-center gap-1 text-[15px] font-semibold text-brand-600 hover:underline">
            Kelola <ExternalLink className="size-3.5" />
          </Link>
        }
      />
      <div className="mt-5 border-t border-slate-100 px-6 py-6">
        {isError ? (
          <ErrorState error="Data kader tidak dapat dimuat" onRetry={refetch} />
        ) : isLoading ? (
          <div className="space-y-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : (
          <ul className="space-y-6">
            {data?.slice(0, 4).map((w) => (
              <li key={w.kader.id} className="flex items-center gap-4">
                <Avatar name={w.kader.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[17px] font-medium">{w.kader.name}</span>
                    <span className="text-[15px] font-semibold tabular-nums">{w.successRate}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={w.successRate} aria-valuemin={0} aria-valuemax={100}>
                    <div className={cn('h-full rounded-full', w.successRate >= 90 ? 'bg-ok-500' : 'bg-warn-500')} style={{ width: `${w.successRate}%` }} />
                  </div>
                  <div className="mt-1.5 text-[15px] text-slate-400">
                    {w.kader.wilayah} · {w.patients} pasien
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
