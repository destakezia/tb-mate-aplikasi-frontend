import { cn } from '@/lib/utils'

/** Logo TB Mate: dua hati bertaut dalam rangkulan dua tangan (garis putih) */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn('size-10', className)} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* tangan kiri & kanan */}
      <path d="M8.5 21.5c-2.6 3.2-2.4 8 .8 11.6 3.6 4 9.2 6.6 14.7 7.4" strokeWidth="2.6" />
      <path d="M39.5 21.5c2.6 3.2 2.4 8-.8 11.6-3.6 4-9.2 6.6-14.7 7.4" strokeWidth="2.6" />
      {/* hati luar */}
      <path d="M24 35c-6.6-4.2-12.2-8.9-12.2-15.2 0-3.7 2.8-6.6 6.4-6.6 2.4 0 4.4 1.2 5.8 3.2 1.4-2 3.4-3.2 5.8-3.2 3.6 0 6.4 2.9 6.4 6.6 0 6.3-5.6 11-12.2 15.2z" strokeWidth="2.6" />
      {/* hati dalam */}
      <path d="M24 28.5c-3.4-2.3-6.1-4.6-6.1-7.6 0-1.8 1.4-3.2 3.1-3.2 1.3 0 2.3.7 3 1.8.7-1.1 1.7-1.8 3-1.8 1.7 0 3.1 1.4 3.1 3.2 0 3-2.7 5.3-6.1 7.6z" strokeWidth="2.2" />
    </svg>
  )
}

/** Ikon aplikasi (kotak teal gelap) untuk halaman login */
export function AppIcon({ className }: { className?: string }) {
  return (
    <span className={cn('relative grid size-12 shrink-0 place-items-center rounded-xl bg-brand-800 text-white shadow-md shadow-brand-900/30', className)}>
      <LogoMark className="-mt-1.5 size-[62%]" />
      <span className="absolute bottom-[9%] text-[0.36rem] font-extrabold leading-none tracking-tight">TB Mate</span>
    </span>
  )
}

export function Logo({ subtitle = 'TB Care Platform', light }: { subtitle?: string; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark className={cn('size-11', light ? 'text-white' : 'text-brand-500')} />
      <div className="leading-tight">
        <div className={cn('h-display text-[17px] font-bold', light ? 'text-white' : 'text-ink')}>TBMate</div>
        <div className={cn('text-[13px]', light ? 'text-accent-300' : 'text-muted')}>{subtitle}</div>
      </div>
    </div>
  )
}

/** Lencana faskes generik (lingkaran biru-emas). Jika backend mengirim logoUrl, gambar itu yang dipakai. */
export function FacilityBadge({ logoUrl, name, className }: { logoUrl?: string | null; name?: string; className?: string }) {
  if (logoUrl) return <img src={logoUrl} alt={name ?? 'Logo faskes'} className={cn('size-11 shrink-0 rounded-full object-contain', className)} />
  return (
    <svg viewBox="0 0 44 44" className={cn('size-11 shrink-0', className)} aria-hidden>
      <circle cx="22" cy="22" r="21" fill="#1e3a8a" />
      <circle cx="22" cy="22" r="17.5" fill="none" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="1.4 1.6" />
      <circle cx="22" cy="22" r="13" fill="#fde68a" />
      <circle cx="22" cy="22" r="13" fill="none" stroke="#1e3a8a" strokeWidth="1" />
      <rect x="16" y="18" width="12" height="10" rx="1" fill="#1e3a8a" />
      <path d="M22 14.5v5M19.5 17h5" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M18.5 21h2M23.5 21h2M18.5 24h2M23.5 24h2" stroke="#fde68a" strokeWidth="1.2" />
    </svg>
  )
}
