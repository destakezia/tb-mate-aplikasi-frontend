import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { format, subMonths } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { Download, FileDown } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Select, Skeleton } from '@/components/ui'
import { PageHeader } from '@/components/shared'
import { ImportSitbModal } from '@/components/modals'
import { AdherenceTrendChart, PhaseDonut } from '@/components/charts'
import { usePhaseDistribution, useReportSummary, useReportTrends, useSitbTemplates } from '@/hooks/queries'
import { reportApi } from '@/api/services'
import { cn, downloadBlob, fmt, getErrorMessage } from '@/lib/utils'
import type { SitbTemplate } from '@/types'

export default function ReportsPage() {
  const periods = useMemo(() => Array.from({ length: 12 }, (_, i) => subMonths(new Date(), i)).map((d) => ({ value: format(d, 'yyyy-MM'), label: format(d, 'MMMM yyyy', { locale: localeId }) })), [])
  const [period, setPeriod] = useState(periods[0].value)
  const [importOpen, setImportOpen] = useState(false)
  const { data: s, isLoading } = useReportSummary(period)
  const { data: trend } = useReportTrends(period)
  const { data: phase } = usePhaseDistribution(period)
  const { data: templates } = useSitbTemplates(period)
  const prevLabel = format(subMonths(new Date(`${period}-01T00:00:00`), 1), 'MMM', { locale: localeId })

  const tiles = [
    { value: s ? fmt.pct(s.adherenceRate) : '', label: 'Tingkat Kepatuhan', sub: s ? `${s.adherenceDelta >= 0 ? '↑' : '↓'}${fmt.pct(Math.abs(s.adherenceDelta))} dari ${prevLabel}` : '', cls: 'text-ok-700', subCls: s && s.adherenceDelta < 0 ? 'text-danger-600' : 'text-ok-600' },
    { value: s?.ltfuCount, label: 'Pasien LTFU', sub: 'Perlu eskalasi', cls: 'text-danger-700', subCls: 'text-danger-600' },
    { value: s ? fmt.number(s.activeCohort) : '', label: 'Total Kohort Aktif', sub: s ? `${s.intensivePct}% Fase Intensif` : '', cls: 'text-brand-700', subCls: 'text-brand-600' },
    { value: s?.successCases, label: 'Kasus Sukses', sub: 'Selesai bulan ini', cls: 'text-info-700', subCls: 'text-info-600' },
  ]

  return (
    <>
      <PageHeader
        title="Laporan"
        subtitle="Laporan program TB dan ekspor data ke sistem SITB nasional"
        actions={
          <>
            <Select aria-label="Periode laporan" value={period} onChange={(e) => setPeriod(e.target.value)} className="h-12 w-52 rounded-xl bg-white text-base capitalize">
              {periods.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
            <Button size="lg" icon={<FileDown className="size-5" />} onClick={() => setImportOpen(true)}>
              Import SITB
            </Button>
          </>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Card key={t.label} className="px-6 py-6">
            {isLoading ? <Skeleton className="h-9 w-24" /> : <div className={cn('h-display text-[36px] font-bold leading-none tracking-tight', t.cls)}>{t.value}</div>}
            <div className="mt-3 text-[17px] font-medium">{t.label}</div>
            <div className={cn('mt-0.5 text-[15px]', t.subCls)}>{t.sub}</div>
          </Card>
        ))}
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="pb-5">
          <CardHeader title="Tren Kepatuhan 6 Bulan" />
          <div className="px-4 pt-5">{trend ? <AdherenceTrendChart data={trend} height={320} /> : <Skeleton className="mx-2 h-[320px]" />}</div>
        </Card>
        <Card className="p-6">
          <h3 className="h-display mb-6 text-lg font-bold">Distribusi Fase</h3>
          {phase ? <PhaseDonut data={phase} /> : <Skeleton className="h-64" />}
        </Card>
      </div>

      <Card className="mt-7 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <h3 className="h-display text-lg font-bold">Template Ekspor SITB</h3>
          <Badge tone="ok">Siap Import</Badge>
        </div>
        <ul className="divide-y divide-slate-100">
          {!templates && (
            <li className="p-6">
              <Skeleton className="h-12" />
            </li>
          )}
          {templates?.map((t) => <TemplateRow key={t.code} t={t} period={period} />)}
        </ul>
      </Card>
      <ImportSitbModal open={importOpen} onClose={() => setImportOpen(false)} />
    </>
  )
}

const FORMAT_LABEL = { xlsx: 'Excel (.xlsx)', pdf: 'PDF', csv: 'CSV' } as const

function TemplateRow({ t, period }: { t: SitbTemplate; period: string }) {
  const [busy, setBusy] = useState(false)
  const formatsLabel = t.formats.length > 1 ? t.formats.map((f) => (f === 'xlsx' ? 'Excel' : FORMAT_LABEL[f])).join(' + ') : FORMAT_LABEL[t.formats[0]]
  // jika ada beberapa format, unduh semuanya (mis. TB12 = PDF + Excel)
  const download = async () => {
    setBusy(true)
    try {
      for (const f of t.formats) {
        const { blob, filename } = await reportApi.exportSitb(t.code, period, f)
        downloadBlob(blob, filename)
      }
      toast.success(`${t.code} berhasil diunduh`)
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <li className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="text-[17px] font-semibold">
          {t.code} - {t.name}
        </div>
        <div className="mt-0.5 text-[15px] text-slate-500">
          {t.periodLabel ?? `${fmt.number(t.recordCount ?? 0)} catatan`} · {formatsLabel}
        </div>
      </div>
      <Button size="md" variant="outline-brand" className="h-11 px-5" loading={busy} icon={<Download className="size-4" />} onClick={download}>
        Unduh
      </Button>
    </li>
  )
}
