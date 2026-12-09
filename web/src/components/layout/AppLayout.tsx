import { useCallback, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  BarChart3,
  Bell,
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  Phone,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useDashboardSummary, useInterventionSummary, useMarkNotification, useNotifications, usePatients } from '@/hooks/queries'
import { useClickOutside, useDebounce } from '@/hooks/useUtils'
import { Avatar, Badge, Button, Modal, SearchInput } from '@/components/ui'
import { FacilityBadge, Logo } from './Logo'
import { cn, fmt } from '@/lib/utils'
import { env } from '@/lib/env'
import { PRIORITY } from '@/lib/constants'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/intervensi', label: 'Intervensi', icon: AlertTriangle, badge: true },
  { to: '/pasien', label: 'Manajemen Pasien', icon: Users },
  { to: '/kader', label: 'Manajemen Kader', icon: UserCheck },
  { to: '/laporan', label: 'Laporan', icon: BarChart3 },
  { to: '/pengaturan', label: 'Pengaturan', icon: Settings },
]

const TITLES: Record<string, string> = {
  '': 'Dashboard Overview',
  intervensi: 'Intervensi',
  pasien: 'Manajemen Pasien',
  kader: 'Manajemen Kader',
  laporan: 'Laporan',
  pengaturan: 'Pengaturan',
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const section = location.pathname.split('/')[1] ?? ''

  return (
    <div className="flex min-h-full">
      {/* Sidebar desktop */}
      <aside className="hidden w-72 shrink-0 bg-brand-500 lg:block 2xl:w-80">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Sidebar mobile (drawer) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
            <button className="absolute right-3 top-4 rounded-lg p-1.5 text-white/80 hover:bg-white/10" onClick={() => setMobileOpen(false)} aria-label="Tutup menu">
              <X className="size-5" />
            </button>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={TITLES[section] ?? 'TB Mate'} onMenu={() => setMobileOpen(true)} />
        <main className="w-full max-w-[1600px] flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  const { data: interv } = useInterventionSummary()
  return (
    <div className="flex h-full flex-col bg-brand-500 text-white">
      <div className="border-b border-white/10 px-6 py-6">
        <Logo light />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto py-6" aria-label="Navigasi utama">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group focus-ring flex items-center gap-3.5 border-l-4 py-3.5 pl-5 pr-4 text-[15px] transition',
                isActive ? 'border-accent-300 bg-white/20 font-semibold text-white' : 'border-transparent text-white/75 hover:bg-white/10 hover:text-white',
              )
            }
          >
            {({ isActive }) => (
              <>
                <n.icon className={cn('size-5', isActive ? 'text-accent-300' : 'text-white/70')} strokeWidth={1.8} />
                <span>{n.label}</span>
                {n.badge && !!interv?.total && (
                  <span className="grid h-6 min-w-6 place-items-center rounded-full bg-danger-500 px-1.5 text-xs font-bold text-white">{interv.total}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      {user && (
        <NavLink to="/pengaturan" onClick={onNavigate} className="flex items-center gap-3 border-t border-white/10 px-6 py-5 transition hover:bg-white/5">
          <Avatar name={user.name} src={user.avatarUrl} className="bg-accent-600" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-semibold">{user.name}</div>
            <div className="truncate text-[13px] text-accent-300">{user.title}</div>
          </div>
        </NavLink>
      )}
    </div>
  )
}

function Topbar({ title, onMenu }: { title: string; onMenu: () => void }) {
  const { user } = useAuth()
  const { data: summary, isError } = useDashboardSummary()
  const [hotline, setHotline] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="flex h-20 items-center gap-4 px-4 sm:px-6 lg:px-8">
        <button onClick={onMenu} className="focus-ring -ml-1 rounded-lg p-2 text-ink lg:hidden" aria-label="Buka menu">
          <Menu className="size-5" />
        </button>
        <div className="hidden items-center gap-3 md:flex">
          <FacilityBadge logoUrl={user?.facility.logoUrl} name={user?.facility.name} className="size-10" />
          <div className="leading-tight">
            <div className="text-[13px] text-muted">Faskes Partner</div>
            <div className="h-display whitespace-nowrap text-[15px] font-bold">{user?.facility.name}</div>
          </div>
        </div>
        <div
          className={cn(
            'hidden items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-[13px] font-medium xl:flex',
            isError ? 'border-danger-200 bg-danger-50 text-danger-600' : 'border-ok-200 bg-ok-50 text-ok-700',
          )}
        >
          <span className={cn('size-1.5 rounded-full animate-pulse-dot', isError ? 'bg-danger-500' : 'bg-ok-500')} />
          {isError ? 'Koneksi terputus' : `Sistem Online · Sinkron ${summary ? fmt.ago(summary.lastSyncAt) : '...'}`}
        </div>
        <div className="hidden truncate text-sm text-slate-700 sm:block">
          <span className="mr-2 text-slate-400">/</span>
          {title}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <GlobalSearch />
          <Button variant="danger" size="sm" icon={<Phone className="size-4" />} onClick={() => setHotline(true)} className="h-9 rounded-full px-4">
            <span className="hidden sm:inline">Hotline</span>
          </Button>
          <NotificationBell />
          <UserMenu />
        </div>
      </div>

      <Modal
        open={hotline}
        onClose={() => setHotline(false)}
        size="sm"
        title="Hotline Darurat"
        description="Gunakan untuk kondisi gawat darurat pasien (sesak berat, batuk darah masif, penurunan kesadaran)."
        footer={
          <>
            <Button variant="secondary" onClick={() => setHotline(false)}>
              Tutup
            </Button>
            <a href={`tel:${env.hotline}`}>
              <Button variant="danger" icon={<Phone className="size-4" />}>
                Panggil {env.hotline}
              </Button>
            </a>
          </>
        }
      >
        <div className="rounded-2xl bg-danger-50 p-4 text-sm text-danger-700">
          Nomor gawat darurat: <b className="text-lg">{env.hotline}</b>
          <p className="mt-1 text-xs text-danger-600">Catat tindakan di halaman pasien setelah penanganan agar alur Closed-Loop Care tetap lengkap.</p>
        </div>
      </Modal>
    </header>
  )
}

function GlobalSearch() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const debounced = useDebounce(q)
  const navigate = useNavigate()
  const close = useCallback(() => setOpen(false), [])
  const ref = useClickOutside<HTMLDivElement>(close)
  const { data, isFetching } = usePatients({ q: debounced, pageSize: 6, page: 1 }, { enabled: debounced.length >= 2 })
  const show = open && debounced.length >= 2

  return (
    <div ref={ref} className="relative hidden md:block">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          navigate(`/pasien?q=${encodeURIComponent(q)}`)
          setOpen(false)
        }}
        onFocus={() => setOpen(true)}
      >
        <SearchInput value={q} onChange={(v) => (setQ(v), setOpen(true))} placeholder="Cari Pasien ID / NIK..." className="w-56 xl:w-72" inputClassName="h-10 rounded-full bg-white py-2" />
      </form>
      {show && (
        <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          {isFetching && !data ? (
            <p className="p-4 text-xs text-muted">Mencari…</p>
          ) : data?.items.length ? (
            <ul>
              {data.items.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => (navigate(`/pasien/${p.id}`), setOpen(false), setQ(''))}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50"
                  >
                    <Avatar name={p.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{p.name}</div>
                      <div className="text-[11px] text-muted">{p.id}</div>
                    </div>
                    <Badge tone={PRIORITY[p.priority].tone} dot>
                      {PRIORITY[p.priority].label}
                    </Badge>
                  </button>
                </li>
              ))}
              <li className="border-t border-line">
                <button onClick={() => (navigate(`/pasien?q=${encodeURIComponent(q)}`), setOpen(false))} className="w-full px-4 py-2.5 text-left text-xs font-semibold text-brand-600 hover:bg-slate-50">
                  Lihat semua hasil ({data.total}) →
                </button>
              </li>
            </ul>
          ) : (
            <p className="p-4 text-xs text-muted">Tidak ada pasien yang cocok dengan “{debounced}”.</p>
          )}
        </div>
      )}
    </div>
  )
}

function NotificationBell() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useClickOutside<HTMLDivElement>(close)
  const { data = [] } = useNotifications()
  const mark = useMarkNotification()
  const navigate = useNavigate()
  const unread = data.filter((n) => !n.read).length
  const tone = { darurat: 'danger', peringatan: 'warn', info: 'info' } as const

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="focus-ring relative grid size-10 place-items-center rounded-full border border-line bg-slate-50 text-ink hover:bg-slate-100" aria-label={`Notifikasi, ${unread} belum dibaca`}>
        <Bell className="size-[18px]" />
        {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-danger-500 px-1 text-[11px] font-bold text-white ring-2 ring-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-sm font-bold">Notifikasi</span>
            {unread > 0 && (
              <button className="text-xs font-semibold text-brand-600 hover:underline" onClick={() => mark.mutate('all')}>
                Tandai semua dibaca
              </button>
            )}
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {data.length === 0 && <li className="p-6 text-center text-xs text-muted">Belum ada notifikasi</li>}
            {data.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => {
                    if (!n.read) mark.mutate(n.id)
                    if (n.link) navigate(n.link)
                    setOpen(false)
                  }}
                  className={cn('flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50', !n.read && 'bg-brand-50/40')}
                >
                  <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : { danger: 'bg-danger-500', warn: 'bg-warn-500', info: 'bg-info-500' }[tone[n.level]])} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-semibold">{n.title}</span>
                      <Badge tone={tone[n.level]} className="capitalize">
                        {n.level}
                      </Badge>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted">{n.body}</p>
                    <p className="mt-1 text-[10px] text-muted/80">{fmt.ago(n.at)}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useClickOutside<HTMLDivElement>(close)
  const navigate = useNavigate()
  if (!user) return null
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="focus-ring flex items-center gap-1.5 rounded-full p-0.5 hover:bg-slate-100" aria-label="Menu akun">
        <Avatar name={user.name} src={user.avatarUrl} />
        <ChevronDown className="size-4 text-slate-400" />
      </button>
      {open && (
        <div className="absolute right-0 top-11 w-56 overflow-hidden rounded-2xl border border-line bg-white py-1 shadow-xl">
          <div className="border-b border-line px-4 py-3">
            <div className="truncate text-sm font-bold">{user.name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
          </div>
          <button onClick={() => (navigate('/pengaturan'), setOpen(false))} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-slate-50">
            <Settings className="size-4 text-muted" /> Pengaturan
          </button>
          <button onClick={() => logout()} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-50">
            <LogOut className="size-4" /> Keluar
          </button>
        </div>
      )}
    </div>
  )
}
