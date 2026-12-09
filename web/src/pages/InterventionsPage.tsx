import { useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Clock, RefreshCw } from 'lucide-react'
import { Button, Card, EmptyState, ErrorState, Pagination, SearchInput, Segmented, Skeleton, StatTile } from '@/components/ui'
import { DueLabel, InterventionActions, KaderCell, PageHeader, PatientCell, PhaseBadge, PriorityBadge } from '@/components/shared'
import { useInterventionActions } from '@/components/modals'
import { qk, useInterventions, useInterventionSummary } from '@/hooks/queries'
import { useDebounce } from '@/hooks/useUtils'
import { fmt } from '@/lib/utils'
import type { PriorityLevel } from '@/types'

const PRIORITIES = ['semua', 'prioritas_tinggi', 'perhatian', 'normal'] as const

export default function InterventionsPage() {
  const qc = useQueryClient()
  const [sp, setSp] = useSearchParams()
  const priority = (PRIORITIES as readonly string[]).includes(sp.get('priority') ?? '') ? (sp.get('priority') as PriorityLevel | 'semua') : 'semua'
  const q = sp.get('q') ?? ''
  const page = Number(sp.get('page') ?? 1) || 1
  const dq = useDebounce(q)
  const set = (patch: Record<string, string | number | null>) => {
    const next = new URLSearchParams(sp)
    Object.entries(patch).forEach(([k, v]) => (v === null || v === '' || v === 'semua' || (k === 'page' && v === 1) ? next.delete(k) : next.set(k, String(v))))
    setSp(next, { replace: true })
  }

  const params = { priority, q: dq, page, pageSize: 8, status: 'aktif' as const }
  const { data, isLoading, isError, refetch, isFetching } = useInterventions(params)
  const { data: sum, isLoading: sumLoading } = useInterventionSummary()
  const actions = useInterventionActions()
  const setP = (p: PriorityLevel | 'semua') => set({ priority: p, page: 1 })

  return (
    <>
      <PageHeader
        title="Intervensi"
        subtitle="Pasien terdeteksi membutuhkan tindakan segera"
        actions={
          <Button variant="secondary" size="lg" icon={<RefreshCw className={isFetching ? 'size-5 animate-spin' : 'size-5'} />} onClick={() => qc.invalidateQueries({ queryKey: qk.interventions })}>
            Refresh
          </Button>
        }
      />

      <div className="grid gap-5 sm:grid-cols-3 xl:max-w-[1300px]">
        <StatTile tone="danger" value={sum?.prioritasTinggi ?? 0} label="Prioritas Tinggi" loading={sumLoading} onClick={() => setP('prioritas_tinggi')} active={priority === 'prioritas_tinggi'} />
        <StatTile tone="warn" value={sum?.perhatian ?? 0} label="Perhatian" loading={sumLoading} onClick={() => setP('perhatian')} active={priority === 'perhatian'} />
        <StatTile tone="info" value={sum?.followUpKader ?? 0} label="Follow-up Kader" loading={sumLoading} onClick={() => setP('normal')} active={priority === 'normal'} />
      </div>

      <Card className="mt-7 overflow-hidden">
        <div className="flex flex-col gap-3 p-6 pb-4 xl:flex-row xl:items-center">
          <SearchInput value={q} onChange={(v) => set({ q: v, page: 1 })} placeholder="Cari nama / ID pasien..." className="flex-1" />
          <Segmented
            value={priority}
            onChange={setP}
            options={[
              { value: 'semua', label: 'Semua' },
              { value: 'prioritas_tinggi', label: 'Prioritas Tinggi' },
              { value: 'perhatian', label: 'Perhatian' },
              { value: 'normal', label: 'Normal' },
            ]}
          />
        </div>

        {isError ? (
          <ErrorState error="Data intervensi tidak dapat dimuat" onRetry={refetch} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px]">
              <thead>
                <tr>
                  <th className="th pl-6">Pasien & ID</th>
                  <th className="th">Masalah</th>
                  <th className="th">Lama Pengobatan</th>
                  <th className="th">PMO/Kader</th>
                  <th className="th">Sumber & Waktu</th>
                  <th className="th pr-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={6} className="td px-6">
                          <Skeleton className="h-20" />
                        </td>
                      </tr>
                    ))
                  : data?.items.map((it) => (
                      <tr key={it.id} className="transition hover:bg-slate-50/60">
                        <td className="td pl-6">
                          <PatientCell id={it.patient.id} name={it.patient.name} age={it.patient.age} compactAge />
                        </td>
                        <td className="td">
                          <PriorityBadge level={it.priority} />
                          <p className="mt-2 max-w-48 text-[15px] leading-snug text-slate-600">{it.problem}</p>
                        </td>
                        <td className="td">
                          <PhaseBadge phase={it.phase} variant="muted" />
                        </td>
                        <td className="td">
                          <KaderCell kader={it.kader} />
                        </td>
                        <td className="td">
                          <div className="text-[15px] text-slate-700">{it.source}</div>
                          <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                            <Clock className="size-3.5" /> {fmt.ago(it.createdAt)}
                          </div>
                          {it.priority !== 'normal' && it.status !== 'dieskalasi' && <DueLabel dueAt={it.dueAt} />}
                        </td>
                        <td className="td pr-6">
                          <InterventionActions item={it} onEscalate={() => actions.escalate(it)} onReassign={() => actions.reassign(it)} onDetail={() => actions.detail(it)} />
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
            {!isLoading && data?.items.length === 0 && <EmptyState title="Tidak ada kasus" description="Tidak ada intervensi aktif yang cocok dengan filter ini." />}
          </div>
        )}
        {data && <Pagination page={page} pageSize={8} total={data.total} shown={data.items.length} onChange={(p) => set({ page: p })} unit="pasien" />}
      </Card>
      {actions.modals}
    </>
  )
}
