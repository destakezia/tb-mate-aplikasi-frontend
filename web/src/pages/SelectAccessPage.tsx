import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Activity, CheckCircle2, ChevronRight, LogOut, Shield } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { AppIcon, FacilityBadge } from '@/components/layout/Logo'
import { useAuth } from '@/context/AuthContext'
import { accessStore } from '@/api/client'
import { cn } from '@/lib/utils'
import type { AccessRole } from '@/types'

const DEFAULT_ROLE: AccessRole = {
  id: 'petugas_monitoring',
  name: 'Petugas Monitoring TB',
  description: 'Memantau kondisi pasien, kepatuhan pengobatan, tindak lanjut, dan intervensi.',
  modules: ['Dashboard Utama', 'Manajemen Pasien', 'Intervensi & Prioritas', 'Manajemen Kader', 'Pelaporan'],
}

/** Halaman "Pilih Akses Anda" — tampil setelah login berhasil */
export default function SelectAccessPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const roles = user?.accessRoles?.length ? user.accessRoles : [DEFAULT_ROLE]
  const [selected, setSelected] = useState(roles[0].id)

  if (!user) return null
  const enter = () => {
    accessStore.set(selected)
    navigate(from === '/pilih-akses' ? '/' : from, { replace: true })
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-[#eef7f9] to-[#e3f2f4] px-4 py-12 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-center gap-3">
          <AppIcon className="size-12" />
          <span className="h-display text-[28px] font-bold">TBMate</span>
        </div>
        <div className="mt-7 flex justify-center">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-brand-200 bg-white px-5 py-2 text-[15px] shadow-sm">
            <CheckCircle2 className="size-5 text-ok-500" />
            Selamat datang, <b className="font-semibold text-brand-700">{user.name}</b>
          </div>
        </div>
        <h1 className="h-display mt-7 text-center text-[28px] font-bold sm:text-[32px]">Pilih Akses Anda</h1>
        <p className="mt-2 text-center text-[15px] text-slate-500 sm:text-base">Pilih peran yang sesuai dengan tugas Anda di fasilitas kesehatan.</p>

        <div role="radiogroup" aria-label="Pilih akses" className="mt-9 space-y-4">
          {roles.map((r) => {
            const active = r.id === selected
            return (
              <button
                key={r.id}
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(r.id)}
                className={cn(
                  'focus-ring flex w-full gap-5 rounded-3xl border-2 bg-white p-6 text-left transition sm:p-7',
                  active ? 'border-brand-300 shadow-lg shadow-brand-500/10' : 'border-transparent shadow-sm hover:border-slate-200',
                )}
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ok-100 text-brand-600">
                  <Activity className="size-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2.5">
                    <span className="h-display text-lg font-bold">{r.name}</span>
                    {roles.length === 1 || active ? <Badge tone="brand">Peran Anda</Badge> : null}
                  </span>
                  <span className="mt-1.5 block text-[15px] text-slate-500 sm:text-base">{r.description}</span>
                  <span className="mt-4 flex flex-wrap gap-2">
                    {r.modules.map((m) => (
                      <span key={m} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-600">
                        {m}
                      </span>
                    ))}
                  </span>
                </span>
                <span className={cn('mt-1 grid size-7 shrink-0 place-items-center rounded-full border-2', active ? 'border-brand-400 bg-brand-400' : 'border-slate-300')}>
                  {active && <span className="size-2.5 rounded-full bg-white" />}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex items-center gap-4 rounded-3xl bg-white px-6 py-5 shadow-sm">
          <FacilityBadge logoUrl={user.facility.logoUrl} name={user.facility.name} className="size-12" />
          <div className="min-w-0 flex-1">
            <div className="text-[13px] text-slate-400">Fasilitas Kesehatan</div>
            <div className="h-display truncate text-lg font-bold">{user.facility.fullName ?? user.facility.name}</div>
          </div>
          <span className="flex items-center gap-2 text-[15px] font-medium text-ok-600">
            <span className="size-2.5 rounded-full bg-ok-500" /> Terhubung
          </span>
        </div>

        <Button size="lg" className="mt-7 h-14 w-full rounded-2xl text-lg" onClick={enter}>
          Masuk ke Dashboard <ChevronRight className="size-5" />
        </Button>
        <p className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Shield className="size-4" /> Data pasien dilindungi sesuai regulasi privasi kesehatan Indonesia
        </p>
        <div className="mt-6 text-center">
          <button onClick={() => logout()} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-danger-600">
            <LogOut className="size-4" /> Bukan Anda? Keluar
          </button>
        </div>
      </div>
    </div>
  )
}
