import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, Plus, UserPlus } from 'lucide-react'
import { AdherenceBar, Avatar, Button, Card, EmptyState, ErrorState, Field, Input, Modal, Pagination, SearchInput, Segmented, Select, Skeleton, StatTile } from '@/components/ui'
import { KaderCell, PageHeader, PhaseBadge, PriorityBadge } from '@/components/shared'
import { EscalateModal } from '@/components/modals'
import { useCreatePatient, useKaders, usePatients, usePatientSummary } from '@/hooks/queries'
import { useDebounce } from '@/hooks/useUtils'
import { useAuth } from '@/context/AuthContext'
import { RISK_FACTORS } from '@/lib/constants'
import { ApiError } from '@/api/client'
import { cn, fmt, getErrorMessage } from '@/lib/utils'
import type { CreatePatientPayload, PatientListItem, PriorityLevel, TreatmentPhase } from '@/types'

export default function PatientsPage() {
  const { user } = useAuth()
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [phase, setPhase] = useState<TreatmentPhase | 'semua'>((sp.get('phase') as TreatmentPhase) ?? 'semua')
  const [priority, setPriority] = useState<PriorityLevel | 'semua'>((sp.get('priority') as PriorityLevel) ?? 'semua')
  const [page, setPage] = useState(Number(sp.get('page') ?? 1))
  const [addOpen, setAddOpen] = useState(false)
  const [escalate, setEscalate] = useState<PatientListItem | null>(null)
  const dq = useDebounce(q)
  const PAGE_SIZE = 12

  // sinkronkan filter ke URL agar bisa dibagikan / tombol back berfungsi
  useEffect(() => {
    const next = new URLSearchParams()
    if (dq) next.set('q', dq)
    if (phase !== 'semua') next.set('phase', phase)
    if (priority !== 'semua') next.set('priority', priority)
    if (page > 1) next.set('page', String(page))
    setSp(next, { replace: true })
  }, [dq, phase, priority, page, setSp])

  // dukung pencarian dari topbar saat sudah di halaman ini
  useEffect(() => {
    const urlQ = sp.get('q') ?? ''
    if (urlQ !== dq) setQ(urlQ)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp.get('q')])

  const { data, isLoading, isError, refetch } = usePatients({ q: dq, phase, priority, page, pageSize: PAGE_SIZE })
  const { data: sum, isLoading: sumLoading } = usePatientSummary()
  const reset = (fn: () => void) => (fn(), setPage(1))
  const atRisk = priority === 'semua' ? undefined : priority

  return (
    <>
      <PageHeader
        title="Manajemen Pasien"
        subtitle={`Daftar lengkap pasien TB terdaftar di ${user?.facility.name}`}
        actions={
          <Button size="lg" icon={<Plus className="size-5" />} onClick={() => setAddOpen(true)}>
            Tambah Pasien
          </Button>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile tone="brand" value={fmt.number(sum?.total ?? 0)} label="Total Pasien" loading={sumLoading} onClick={() => reset(() => (setPhase('semua'), setPriority('semua')))} active={phase === 'semua' && priority === 'semua'} />
        <StatTile tone="info" value={fmt.number(sum?.intensif ?? 0)} label="Fase Intensif" loading={sumLoading} onClick={() => reset(() => setPhase('intensif'))} active={phase === 'intensif'} />
        <StatTile tone="indigo" value={fmt.number(sum?.lanjutan ?? 0)} label="Fase Lanjutan" loading={sumLoading} onClick={() => reset(() => setPhase('lanjutan'))} active={phase === 'lanjutan'} />
        <StatTile tone="danger" value={fmt.number(sum?.ltfuRisk ?? 0)} label="LTFU Berisiko" loading={sumLoading} onClick={() => reset(() => setPriority(priority === 'prioritas_tinggi' ? 'semua' : 'prioritas_tinggi'))} active={priority === 'prioritas_tinggi'} />
      </div>

      <Card className="mt-7 overflow-hidden">
        <div className="flex flex-col gap-3 p-6 pb-4 xl:flex-row xl:items-center">
          <SearchInput value={q} onChange={(v) => reset(() => setQ(v))} placeholder="Cari nama / ID / NIK pasien..." className="flex-1" />
          <Segmented
            value={phase}
            onChange={(v) => reset(() => setPhase(v))}
            activeClass="bg-brand-500 border-brand-500 text-white"
            options={[
              { value: 'semua', label: 'Semua Fase' },
              { value: 'intensif', label: 'Fase Intensif' },
              { value: 'lanjutan', label: 'Fase Lanjutan' },
            ]}
          />
          {atRisk && (
            <button onClick={() => reset(() => setPriority('semua'))} className="focus-ring rounded-full border border-danger-200 bg-danger-50 px-3 py-1.5 text-sm font-medium text-danger-600 hover:bg-danger-100">
              Status: {atRisk === 'prioritas_tinggi' ? 'Prioritas Tinggi' : atRisk === 'perhatian' ? 'Perhatian' : 'Normal'} ✕
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px]">
            <thead>
              <tr>
                <th className="th pl-6">Pasien</th>
                <th className="th">Fase & Status</th>
                <th className="th">Kader PMO</th>
                <th className="th w-64">Kepatuhan</th>
                <th className="th pr-6">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading &&
                Array.from({ length: 6 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="td px-6">
                      <Skeleton className="h-14" />
                    </td>
                  </tr>
                ))}
              {data?.items.map((p) => (
                <tr key={p.id} className="transition hover:bg-slate-50/60">
                  <td className="td py-6 pl-6">
                    <Link to={`/pasien/${p.id}`} className="group flex items-center gap-4">
                      <Avatar name={p.name} letter size="lg" />
                      <div className="leading-tight">
                        <div className="text-[17px] font-semibold text-ink group-hover:text-brand-600">
                          {p.name}, {p.age} thn
                        </div>
                        <div className="id-mono mt-1 flex items-center gap-1.5 text-[13px]">
                          {p.id}
                          {p.tbType === 'RO' && <span className="rounded bg-danger-50 px-1 font-sans text-[11px] font-bold text-danger-600">TB RO</span>}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className="td">
                    <div className="flex flex-col items-start gap-2">
                      <PhaseBadge phase={p.phase} />
                      <PriorityBadge level={p.priority} />
                    </div>
                  </td>
                  <td className="td">
                    <KaderCell kader={p.kader} avatar={false} />
                  </td>
                  <td className="td">
                    <AdherenceBar value={p.adherence} />
                  </td>
                  <td className="td pr-6">
                    <div className="flex items-center gap-2">
                      <Link to={`/pasien/${p.id}`}>
                        <Button size="sm" variant="outline-brand" icon={<Eye className="size-4" />}>
                          Detail
                        </Button>
                      </Link>
                      {p.priority !== 'normal' && (
                        <Button size="sm" variant="soft-danger" onClick={() => setEscalate(p)}>
                          Eskalasi
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {isError && <ErrorState error="Daftar pasien gagal dimuat" onRetry={refetch} />}
          {data && data.items.length === 0 && <EmptyState title="Pasien tidak ditemukan" description="Coba kata kunci lain atau hapus filter." />}
        </div>
        {data && data.total > 0 && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} shown={data.items.length} onChange={setPage} unit="pasien" />}
      </Card>

      <AddPatientModal open={addOpen} onClose={() => setAddOpen(false)} />
      {escalate && <EscalateModal open onClose={() => setEscalate(null)} patient={escalate} />}
    </>
  )
}

const emptyForm: CreatePatientPayload = {
  name: '',
  nik: '',
  gender: 'P',
  birthDate: '',
  phone: '',
  address: '',
  tbType: 'SO',
  startDate: new Date().toISOString().slice(0, 10),
  kaderId: '',
  riskFactors: [],
}

function AddPatientModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<CreatePatientPayload>(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { data: kaders = [] } = useKaders()
  const create = useCreatePatient()
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setForm(emptyForm)
      setErrors({})
    }
  }, [open])

  const set = <K extends keyof CreatePatientPayload>(k: K, v: CreatePatientPayload[K]) => setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Nama wajib diisi'
    if (!/^\d{16}$/.test(form.nik)) e.nik = 'NIK harus 16 digit angka'
    if (!form.birthDate) e.birthDate = 'Tanggal lahir wajib diisi'
    if (!/^0\d{8,13}$/.test(form.phone.replace(/[-\s]/g, ''))) e.phone = 'Nomor HP tidak valid (awali 08…)'
    if (!form.kaderId) e.kaderId = 'Pilih kader pendamping'
    if (!form.startDate) e.startDate = 'Wajib diisi'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    if (!validate()) return
    try {
      const p = await create.mutateAsync(form)
      toast.success(`${p.name} terdaftar dengan ID ${p.id}`)
      onClose()
      navigate(`/pasien/${p.id}`)
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrors(e.fieldErrors)
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Tambah Pasien Baru"
      description="Data pasien hanya dapat diakses kader pendamping atas persetujuan pasien (UU PDP No. 27/2022)."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Batal</Button>
          <Button loading={create.isPending} onClick={submit} icon={<UserPlus className="size-4" />}>Simpan Pasien</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Nama lengkap" required error={errors.name}>
            <Input value={form.name} invalid={!!errors.name} onChange={(e) => set('name', e.target.value)} placeholder="Sesuai KTP" />
          </Field>
        </div>
        <Field label="NIK" required error={errors.nik}>
          <Input inputMode="numeric" maxLength={16} value={form.nik} invalid={!!errors.nik} onChange={(e) => set('nik', e.target.value.replace(/\D/g, ''))} placeholder="16 digit" />
        </Field>
        <Field label="Jenis kelamin" required>
          <Select value={form.gender} onChange={(e) => set('gender', e.target.value as 'L' | 'P')}>
            <option value="P">Perempuan</option>
            <option value="L">Laki-laki</option>
          </Select>
        </Field>
        <Field label="Tanggal lahir" required error={errors.birthDate}>
          <Input type="date" value={form.birthDate} invalid={!!errors.birthDate} onChange={(e) => set('birthDate', e.target.value)} max={new Date().toISOString().slice(0, 10)} />
        </Field>
        <Field label="No. HP / WhatsApp" required error={errors.phone}>
          <Input inputMode="tel" value={form.phone} invalid={!!errors.phone} onChange={(e) => set('phone', e.target.value)} placeholder="08xx-xxxx-xxxx" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Alamat domisili">
            <Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Jalan, RT/RW, kelurahan" />
          </Field>
        </div>
        <Field label="Jenis TB" required>
          <Select value={form.tbType} onChange={(e) => set('tbType', e.target.value as 'SO' | 'RO')}>
            <option value="SO">TB Sensitif Obat (SO) · 6 bulan</option>
            <option value="RO">TB Resistan Obat (RO) · 9–24 bulan</option>
          </Select>
        </Field>
        <Field label="Tanggal mulai pengobatan" required error={errors.startDate}>
          <Input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Kader pendamping (PMO)" required error={errors.kaderId}>
            <Select value={form.kaderId} invalid={!!errors.kaderId} onChange={(e) => set('kaderId', e.target.value)}>
              <option value="">Pilih kader…</option>
              {kaders
                .filter((k) => k.status !== 'offline')
                .map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name} — {k.wilayah} · {k.patientCount} pasien
                  </option>
                ))}
            </Select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <span className="label">Faktor risiko LTFU</span>
          <div className="flex flex-wrap gap-2">
            {RISK_FACTORS.map((f) => {
              const on = form.riskFactors.includes(f)
              return (
                <button
                  type="button"
                  key={f}
                  onClick={() => set('riskFactors', on ? form.riskFactors.filter((x) => x !== f) : [...form.riskFactors, f])}
                  className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold transition', on ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-line text-muted hover:bg-slate-50')}
                  aria-pressed={on}
                >
                  {f}
                </button>
              )
            })}
          </div>
          <p className="mt-1.5 text-xs text-muted">Dipakai mesin prioritas untuk menghitung skor risiko putus berobat.</p>
        </div>
      </div>
    </Modal>
  )
}
