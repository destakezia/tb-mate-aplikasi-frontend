import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Building2, ChevronRight, Eye, EyeOff, Shield } from 'lucide-react'
import { Button, Input, Modal } from '@/components/ui'
import { AppIcon, Logo } from '@/components/layout/Logo'
import { useAuth } from '@/context/AuthContext'
import { ApiError, accessStore } from '@/api/client'
import { env } from '@/lib/env'
import { fmt, getErrorMessage } from '@/lib/utils'

export default function LoginPage() {
  const { status, login } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [email, setEmail] = useState(env.useMock ? 'nakes@rsua.id' : '')
  const [password, setPassword] = useState(env.useMock ? 'tbmate123' : '')
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [info, setInfo] = useState<null | 'lupa' | 'akses' | 'privasi'>(null)
  // Kontrak API tidak punya endpoint statistik publik: panel kiri memakai angka representatif dari Figma.
  const stats = { data: { activePatients: 1092, adherenceRate: 88.4, activeKader: 48, partnerName: 'RS Universitas Airlangga' } }

  // setelah login, user memilih akses dulu (halaman Pilih Akses) sebelum masuk dashboard
  if (status === 'authenticated') return <Navigate to={accessStore.get() ? from : '/pilih-akses'} replace state={{ from }} />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const fe: Record<string, string> = {}
    if (!email.trim()) fe.email = 'Email / ID pengguna wajib diisi'
    if (!password) fe.password = 'Kata sandi wajib diisi'
    setFieldErrors(fe)
    if (Object.keys(fe).length) return
    setLoading(true)
    try {
      await login({ email: email.trim(), password }, remember)
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) setFieldErrors(err.fieldErrors)
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-canvas lg:flex-row">
      {/* Panel kiri */}
      <section className="relative flex flex-col items-center overflow-hidden bg-brand-500 px-8 py-10 text-white lg:w-[44%] lg:py-14">
        <div className="self-center">
          <Logo light />
        </div>
        <HeroIllustration className="mt-8 w-full max-w-md lg:mt-14" />
        <h2 className="h-display mt-8 text-center text-2xl font-bold lg:mt-12 lg:text-[30px]">Pemantauan Terpadu Pasien TB</h2>
        <p className="mt-3 max-w-md text-center text-[15px] leading-relaxed text-white/90 lg:text-base">
          Platform terintegrasi untuk monitoring kepatuhan pengobatan, koordinasi kader, dan pelaporan program TB nasional.
        </p>
        {stats.data && (
          <>
            <div className="mt-8 grid w-full max-w-md grid-cols-3 gap-3">
              {[
                [fmt.number(stats.data.activePatients), 'Pasien Aktif'],
                [fmt.pct(stats.data.adherenceRate), 'Kepatuhan'],
                [stats.data.activeKader, 'Kader Aktif'],
              ].map(([v, l]) => (
                <div key={String(l)} className="rounded-xl border border-white/20 bg-white/10 px-2 py-3 text-center">
                  <div className="h-display text-xl font-bold">{v}</div>
                  <div className="mt-0.5 text-[13px] text-white/80">{l}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm">
              <Building2 className="size-4" /> Bermitra dengan {stats.data.partnerName}
            </div>
          </>
        )}
      </section>

      {/* Panel kanan */}
      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[480px] rounded-[28px] bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-10">
          <div className="flex items-center gap-3">
            <AppIcon className="size-11" />
            <div className="leading-tight">
              <div className="text-[13px] text-slate-400">Dashboard Monitoring TB</div>
              <div className="h-display text-lg font-bold">TBMate</div>
            </div>
          </div>
          <h1 className="h-display mt-7 text-[26px] font-bold leading-tight sm:text-[28px]">Masuk ke Akun Institusi</h1>
          <p className="mt-2 text-[15px] text-slate-500">Kelola pemantauan dan tindak lanjut pasien TB secara terintegrasi.</p>

          <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="label">
                Email / ID Pengguna
              </label>
              <Input id="email" autoComplete="username" placeholder="Masukkan email atau ID pengguna" className="h-12" value={email} invalid={!!fieldErrors.email} onChange={(e) => setEmail(e.target.value)} />
              {fieldErrors.email && <p className="mt-1 text-xs text-danger-600">{fieldErrors.email}</p>}
            </div>
            <div>
              <label htmlFor="password" className="label">
                Kata Sandi
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  className="h-12 pr-12"
                  value={password}
                  invalid={!!fieldErrors.password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" onClick={() => setShow((s) => !s)} className="focus-ring absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-ink" aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                  {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1 text-xs text-danger-600">{fieldErrors.password}</p>}
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-slate-600">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-[18px] rounded border-slate-300 accent-brand-500" />
                Ingat saya
              </label>
              <button type="button" onClick={() => setInfo('lupa')} className="text-[15px] font-semibold text-brand-600 hover:underline">
                Lupa kata sandi?
              </button>
            </div>

            {error && <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">{error}</div>}

            <Button type="submit" size="lg" loading={loading} className="h-[52px] w-full text-base">
              Masuk <ChevronRight className="size-5" />
            </Button>
          </form>

          <p className="mt-6 text-center text-[15px] text-slate-500">
            Belum memiliki akses?{' '}
            <button type="button" onClick={() => setInfo('akses')} className="font-semibold text-brand-600 hover:underline">
              Hubungi administrator institusi
            </button>
          </p>
          <div className="mt-6 flex gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3.5 text-sm text-slate-500">
            <Shield className="mt-0.5 size-4 shrink-0" />
            Data pasien dilindungi dan hanya dapat diakses sesuai hak akses pengguna.
          </div>
          <div className="mt-5 text-center">
            <button type="button" onClick={() => setInfo('privasi')} className="text-sm text-slate-400 hover:text-ink">
              Privasi & Keamanan
            </button>
          </div>
          {env.useMock && <p className="mt-4 text-center text-xs text-slate-400">Mode demo: kredensial contoh sudah terisi.</p>}
        </div>
      </section>

      <Modal
        open={!!info}
        onClose={() => setInfo(null)}
        size="sm"
        title={info === 'lupa' ? 'Lupa kata sandi' : info === 'akses' ? 'Meminta akses' : 'Privasi & Keamanan'}
        footer={<Button onClick={() => setInfo(null)}>Mengerti</Button>}
      >
        <p className="text-[15px] leading-relaxed text-slate-600">
          {info === 'lupa' && 'Atur ulang kata sandi dilakukan oleh administrator institusi Anda. Hubungi admin faskes dengan menyebutkan email atau ID pengguna Anda.'}
          {info === 'akses' && 'Akun TB Mate untuk tenaga kesehatan dibuat oleh administrator institusi (admin faskes). Hubungi admin di unit program TB fasilitas Anda untuk didaftarkan.'}
          {info === 'privasi' &&
            'Data pasien hanya ditampilkan kepada petugas yang berwenang. NIK ditampilkan tersamar, notifikasi pasien dapat menyembunyikan kata "TB", dan setiap akses tercatat untuk audit sesuai regulasi privasi data kesehatan Indonesia.'}
        </p>
      </Modal>
    </div>
  )
}

/** Ilustrasi panel login: gedung faskes di tengah lingkaran, dikelilingi kartu data */
function HeroIllustration({ className }: { className?: string }) {
  const card = 'fill-white/15 stroke-white/40'
  return (
    <svg viewBox="0 0 560 520" className={className} aria-hidden>
      <circle cx="280" cy="260" r="255" className="fill-white/[0.07]" />
      <circle cx="280" cy="260" r="175" className="fill-white/[0.09]" />
      <circle cx="280" cy="260" r="115" fill="none" className="stroke-white/30" strokeDasharray="4 6" />
      {/* garis penghubung */}
      <g className="stroke-white/30" strokeDasharray="4 5" strokeWidth="1.5">
        <path d="M150 190 L230 240" />
        <path d="M410 160 L330 220" />
        <path d="M150 360 L230 330" />
        <path d="M410 360 L330 320" />
      </g>
      {/* gedung */}
      <rect x="180" y="210" width="200" height="200" rx="10" className={card} strokeWidth="2" />
      <rect x="226" y="176" width="108" height="64" rx="8" className={card} strokeWidth="2" />
      <path d="M280 192v26M267 205h26" className="stroke-white" strokeWidth="7" strokeLinecap="round" />
      {[0, 1, 2, 3].map((c) =>
        [0, 1].map((r) => <rect key={`${c}-${r}`} x={204 + c * 50} y={252 + r * 52} width="26" height="26" rx="4" className="fill-white/25 stroke-white/40" />),
      )}
      <rect x="257" y="352" width="46" height="58" rx="5" className="fill-white/30 stroke-white/50" />
      {/* kartu grafik kiri atas */}
      <g transform="translate(40 135)">
        <rect width="150" height="92" rx="12" className={card} strokeWidth="1.5" />
        <circle cx="28" cy="28" r="12" className="fill-white/60" />
        <rect x="50" y="20" width="70" height="7" rx="3.5" className="fill-white/70" />
        <rect x="50" y="34" width="48" height="6" rx="3" className="fill-white/40" />
        <path d="M14 76 L42 62 L66 68 L92 52 L118 58 L138 44" fill="none" className="stroke-white/80" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      {/* kartu grid kanan atas */}
      <g transform="translate(370 110)">
        <rect width="152" height="92" rx="12" className={card} strokeWidth="1.5" />
        <circle cx="28" cy="28" r="12" className="fill-white/60" />
        <rect x="50" y="20" width="72" height="7" rx="3.5" className="fill-white/70" />
        <rect x="50" y="34" width="44" height="6" rx="3" className="fill-white/40" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={14 + i * 33} y="56" width="24" height="18" rx="4" className="fill-white/40" />)}
      </g>
      {/* kartu centang kiri bawah */}
      <g transform="translate(40 320)">
        <rect width="150" height="92" rx="12" className="fill-emerald-300/30 stroke-emerald-200/60" strokeWidth="1.5" />
        <rect x="14" y="20" width="70" height="7" rx="3.5" className="fill-white/70" />
        <rect x="14" y="34" width="48" height="6" rx="3" className="fill-white/40" />
        <circle cx="112" cy="56" r="20" className="fill-emerald-400/90" />
        <path d="M102 56l7 7 13-14" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* kartu laporan kanan bawah */}
      <g transform="translate(370 315)">
        <rect width="152" height="92" rx="12" className="fill-amber-200/25 stroke-amber-200/60" strokeWidth="1.5" />
        <rect x="14" y="20" width="62" height="7" rx="3.5" className="fill-white/70" />
        <rect x="14" y="34" width="42" height="6" rx="3" className="fill-white/40" />
        <rect x="14" y="54" width="124" height="7" rx="3.5" className="fill-amber-200/70" />
        <rect x="14" y="68" width="90" height="6" rx="3" className="fill-white/40" />
      </g>
    </svg>
  )
}
