import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Download, Pencil, Phone, Plus, RotateCcw, Star, UserCheck, UserPlus } from 'lucide-react'
import { Avatar, Badge, Button, Card, EmptyState, ErrorState, Field, IconButton, Input, Modal, SearchInput, Select, Skeleton, StatTile } from '@/components/ui'
import { PageHeader, PhaseBadge, PriorityBadge } from '@/components/shared'
import { ReassignModal } from '@/components/modals'
import { qk, useCreateKader, useKader, useKaders, useKaderSummary } from '@/hooks/queries'
import { kaderApi } from '@/api/services'
import { useDebounce } from '@/hooks/useUtils'
import { KADER_STATUS, WILAYAH } from '@/lib/constants'
import { ApiError } from '@/api/client'
import { cn, downloadBlob, fmt, getErrorMessage } from '@/lib/utils'
import type { CreateKaderPayload, Kader, KaderDetail, KaderStatus, PatientListItem } from '@/types'

export default function KadersPage() {
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<Kader | null>(null)
  const dq = useDebounce(q)
  const { data, isLoading, isError, refetch } = useKaders({ q: dq })
  const { data: sum, isLoading: sumLoading } = useKaderSummary()

  return (
    <>
      <PageHeader
        title="Manajemen Kader"
        subtitle="Kelola dan pantau kinerja kader pendamping pengobatan"
        actions={
          <Button size="lg" icon={<Plus className="size-5" />} onClick={() => setAddOpen(true)}>
            Tambah Kader
          </Button>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile tone="brand" value={sum?.totalActive ?? 0} label="Total Kader Aktif" loading={sumLoading} />
        <StatTile tone="info" value={sum?.visitsToday ?? 0} label="Kunjungan Hari Ini" loading={sumLoading} />
        <StatTile tone="ok" value={`${sum?.avgSuccessRate ?? 0}%`} label="Rata-rata Sukses" loading={sumLoading} />
        <StatTile tone="warn" value={sum?.onBreak ?? 0} label="Kader Istirahat" loading={sumLoading} />
      </div>

      <div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(340px,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="h-display text-lg font-bold">Daftar Kader / PMO</h3>
            <SearchInput value={q} onChange={setQ} placeholder="Cari kader / wilayah…" className="sm:w-64" inputClassName="h-10 py-2" />
          </div>
          {isError ? (
            <ErrorState error="Daftar kader gagal dimuat" onRetry={refetch} />
          ) : isLoading ? (
            <div className="space-y-4 p-6">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : !data?.length ? (
            <EmptyState title="Kader tidak ditemukan" />
          ) : (
            <ul className="max-h-[820px] divide-y divide-slate-100 overflow-y-auto">
              {data.map((k) => {
                const st = KADER_STATUS[k.status]
                const good = k.successRate >= 90
                return (
                  <li key={k.id} className={cn('flex items-center gap-5 px-6 py-6 transition', selected === k.id ? 'bg-brand-50/60' : 'hover:bg-slate-50/70')}>
                    <button onClick={() => setSelected(k.id)} className="focus-ring flex min-w-0 flex-1 items-center gap-5 rounded-lg text-left">
                      <Avatar name={k.name} src={k.avatarUrl} size="xl" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-xl font-medium">{k.name}</span>
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </div>
                        <div className="mt-1 text-[15px] text-slate-500">
                          {k.wilayah} · {k.patientCount} pasien · Bergabung {fmt.date(k.joinedAt, 'MMM yyyy')}
                        </div>
                        <div className="mt-2 flex items-center gap-4">
                          <div className="h-2 w-48 shrink-0 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={k.successRate} aria-valuemin={0} aria-valuemax={100}>
                            <div className={cn('h-full rounded-full', good ? 'bg-ok-600' : 'bg-warn-600')} style={{ width: `${k.successRate}%` }} />
                          </div>
                          <span className="flex items-center gap-1.5 text-[15px] font-semibold">
                            {k.successRate}% Follow-up Selesai
                            <Star className={cn('size-4', good ? 'fill-ok-500 text-ok-500' : 'fill-warn-500 text-warn-500')} />
                          </span>
                        </div>
                      </div>
                    </button>
                    <div className="flex shrink-0 gap-3">
                      <a href={`tel:${k.phone.replace(/[^\d+]/g, '')}`} aria-label={`Telepon ${k.name}`} title={k.phone} className="focus-ring grid size-12 place-items-center rounded-full border border-brand-200 bg-brand-50 text-brand-600 hover:bg-brand-100">
                        <Phone className="size-5" />
                      </a>
                      <IconButton label={`Ubah ${k.name}`} onClick={() => setEditing(k)} className="size-12">
                        <Pencil className="size-5" />
                      </IconButton>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <div className="xl:sticky xl:top-28">
          <KaderPanel id={selected} />
        </div>
      </div>

      <KaderFormModal open={addOpen} onClose={() => setAddOpen(false)} />
      <KaderFormModal open={!!editing} kader={editing} onClose={() => setEditing(null)} />
    </>
  )
}

function KaderPanel({ id }: { id: string | null }) {
  const { data: k, isLoading, isError, refetch } = useKader(id)
  const [redistribute, setRedistribute] = useState(false)
  const [downloading, setDownloading] = useState(false)

  if (!id)
    return (
      <Card className="grid min-h-[420px] place-items-center p-8 xl:min-h-[860px] xl:place-items-start xl:pt-28">
        <div className="text-center xl:w-full">
          <UserCheck className="mx-auto size-11 text-slate-300" strokeWidth={1.5} />
          <p className="mt-3 text-lg text-slate-400">Pilih kader untuk melihat profil</p>
        </div>
      </Card>
    )
  if (isError) return <Card><ErrorState error="Profil kader gagal dimuat" onRetry={refetch} /></Card>
  if (isLoading || !k) return <Card className="p-6"><Skeleton className="h-96" /></Card>

  const period = format(new Date(), 'yyyy-MM')
  const download = async () => {
    setDownloading(true)
    try {
      const { blob, filename } = await kaderApi.report(k.id, period)
      downloadBlob(blob, filename)
      toast.success(`Laporan ${k.name} diunduh`)
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setDownloading(false)
    }
  }
  const visitPct = k.visitsThisMonth.total ? Math.round((k.visitsThisMonth.done / k.visitsThisMonth.total) * 100) : 0

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 px-6 py-4 font-semibold">Profil Kader</div>
      <div className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={k.name} src={k.avatarUrl} size="xl" className="size-20 text-2xl" />
          <div>
            <div className="h-display text-xl font-bold">{k.name}</div>
            <Badge tone="ok" className="mt-1.5">Kader/PMO</Badge>
          </div>
        </div>
        <dl className="mt-6 space-y-4 text-[15px]">
          {[
            ['Wilayah', k.wilayah],
            ['Bergabung', fmt.date(k.joinedAt, 'MMM yyyy')],
            ['Email', k.email ?? '-'],
            ['Telepon', k.phone],
          ].map(([l, v]) => (
            <div key={l} className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">{l}</dt>
              <dd className="truncate text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 rounded-2xl border border-line p-4">
          <div className="text-sm font-semibold text-brand-600">Performa Pendampingan</div>
          <div className="mt-3 grid grid-cols-3 gap-2.5 text-center">
            {[
              [k.patientCount, 'Pasien Dampingan'],
              [`${k.successRate}%`, 'Follow-up Selesai'],
              [k.activeMonths, 'Bulan Aktif'],
            ].map(([v, l]) => (
              <div key={String(l)} className="rounded-xl bg-slate-50 px-2 py-3">
                <div className="h-display text-xl font-bold text-brand-700">{v}</div>
                <div className="mt-1 text-[11px] leading-tight text-slate-400">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-500">Kunjungan bulan ini</span>
            <span className="font-semibold text-brand-600">
              {k.visitsThisMonth.done} dari {k.visitsThisMonth.total} selesai
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.max(4, visitPct)}%` }} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button className="bg-brand-700 hover:bg-brand-800" icon={<RotateCcw className="size-4" />} onClick={() => setRedistribute(true)} disabled={!k.patients.length}>
            Distribusi Ulang
          </Button>
          <Button variant="secondary" icon={<Download className="size-4" />} loading={downloading} onClick={download}>
            Laporan
          </Button>
        </div>
      </div>
      <RedistributeModal open={redistribute} onClose={() => setRedistribute(false)} kader={k} />
    </Card>
  )
}

/** Distribusi ulang pasien kader (mis. kader istirahat) — memakai PATCH /patients/:id { kaderId } per pasien */
function RedistributeModal({ open, onClose, kader }: { open: boolean; onClose: () => void; kader: KaderDetail }) {
  const [moving, setMoving] = useState<PatientListItem | null>(null)
  return (
    <>
      <Modal open={open && !moving} onClose={onClose} size="lg" title="Distribusi Ulang Pasien" description={`${kader.patients.length} pasien didampingi ${kader.name} · pilih pasien yang akan dipindahkan ke kader lain`}>
        <ul className="divide-y divide-slate-100 rounded-2xl border border-line">
          {kader.patients.map((p) => (
            <li key={p.id} className="flex items-center gap-4 px-4 py-3">
              <Avatar name={p.name} letter />
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{p.name}</div>
                <div className="id-mono">{p.id}</div>
              </div>
              <div className="hidden gap-2 sm:flex">
                <PhaseBadge phase={p.phase} />
                <PriorityBadge level={p.priority} />
              </div>
              <Button size="sm" variant="outline-brand" onClick={() => setMoving(p)}>
                Pindahkan
              </Button>
            </li>
          ))}
        </ul>
      </Modal>
      {moving && <ReassignModal open onClose={() => setMoving(null)} patient={moving} currentKader={moving.kader} />}
    </>
  )
}

function KaderFormModal({ open, onClose, kader }: { open: boolean; onClose: () => void; kader?: Kader | null }) {
  const editMode = !!kader
  const [form, setForm] = useState<CreateKaderPayload & { status?: KaderStatus }>({ name: '', phone: '', wilayah: '', email: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const create = useCreateKader()
  const qc = useQueryClient()
  const update = useMutation({
    mutationFn: (body: Partial<CreateKaderPayload> & { status?: KaderStatus }) => kaderApi.update(kader!.id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.kaders }),
  })

  useEffect(() => {
    if (open) {
      setForm(kader ? { name: kader.name, phone: kader.phone, wilayah: kader.wilayah, status: kader.status } : { name: '', phone: '', wilayah: '', email: '' })
      setErrors({})
    }
  }, [open, kader])

  const submit = async () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Nama wajib diisi'
    if (!/^0\d{8,13}$/.test(form.phone.replace(/[-\s]/g, ''))) e.phone = 'Nomor HP tidak valid'
    if (!form.wilayah) e.wilayah = 'Pilih wilayah kerja'
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      if (editMode) await update.mutateAsync(form)
      else await create.mutateAsync(form)
      toast.success(editMode ? 'Data kader diperbarui' : `${form.name} ditambahkan sebagai kader`)
      onClose()
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) setErrors(err.fieldErrors)
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editMode ? 'Ubah Data Kader' : 'Tambah Kader / PMO'}
      description={editMode ? kader?.id : 'Kader akan menerima undangan login Aplikasi Kader via SMS/WhatsApp.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Batal</Button>
          <Button loading={create.isPending || update.isPending} onClick={submit} icon={<UserPlus className="size-4" />}>{editMode ? 'Simpan' : 'Tambah Kader'}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Nama lengkap" required error={errors.name}>
            <Input value={form.name} invalid={!!errors.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="mis. Bu Rara Rahayu" />
          </Field>
        </div>
        <Field label="No. HP / WhatsApp" required error={errors.phone}>
          <Input inputMode="tel" value={form.phone} invalid={!!errors.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="08xx-xxxx-xxxx" />
        </Field>
        <Field label="Wilayah kerja" required error={errors.wilayah}>
          <Select value={form.wilayah} invalid={!!errors.wilayah} onChange={(e) => setForm((f) => ({ ...f, wilayah: e.target.value }))}>
            <option value="">Pilih wilayah…</option>
            {WILAYAH.map((w) => <option key={w}>{w}</option>)}
          </Select>
        </Field>
        {editMode ? (
          <div className="sm:col-span-2">
            <Field label="Status">
              <Select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as KaderStatus }))}>
                {(Object.keys(KADER_STATUS) as KaderStatus[]).map((s) => <option key={s} value={s}>{KADER_STATUS[s].label}</option>)}
              </Select>
            </Field>
          </div>
        ) : (
          <div className="sm:col-span-2">
            <Field label="Email (opsional)">
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </Field>
          </div>
        )}
      </div>
    </Modal>
  )
}
