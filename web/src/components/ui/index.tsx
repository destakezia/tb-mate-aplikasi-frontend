import { useEffect, useId, type ButtonHTMLAttributes, type ReactNode, forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, Loader2, Search, X } from 'lucide-react'
import { cn, initials } from '@/lib/utils'
import type { Tone } from '@/lib/constants'

// ---------------- Badge (pill bergaris tepi seperti Figma) ----------------
const toneClass: Record<Tone, string> = {
  danger: 'bg-danger-50 text-danger-600 border-danger-200',
  warn: 'bg-warn-50 text-warn-700 border-warn-200',
  ok: 'bg-ok-50 text-ok-700 border-ok-200',
  info: 'bg-info-50 text-info-700 border-info-200',
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  neutral: 'bg-slate-50 text-slate-600 border-slate-200',
}
const dotClass: Record<Tone, string> = {
  danger: 'bg-danger-500',
  warn: 'bg-warn-500',
  ok: 'bg-ok-500',
  info: 'bg-info-500',
  brand: 'bg-brand-500',
  neutral: 'bg-slate-400',
}

export function Badge({ tone = 'neutral', dot, children, className, size = 'md' }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string; size?: 'sm' | 'md' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs leading-5',
        toneClass[tone],
        className,
      )}
    >
      {dot && <span className={cn('size-1.5 shrink-0 rounded-full', dotClass[tone])} />}
      {children}
    </span>
  )
}

// ---------------- Button ----------------
type BtnVariant = 'primary' | 'secondary' | 'danger' | 'warn' | 'ghost' | 'outline-brand' | 'soft-danger' | 'link'
const btnVariant: Record<BtnVariant, string> = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 shadow-sm shadow-brand-800/20',
  secondary: 'bg-white text-ink border border-line hover:bg-slate-50 shadow-sm shadow-slate-900/5',
  danger: 'bg-danger-500 text-white hover:bg-danger-600 shadow-sm shadow-danger-700/20',
  warn: 'bg-warn-500 text-white hover:bg-warn-600 shadow-sm shadow-warn-700/20',
  ghost: 'text-ink/80 hover:bg-slate-100',
  'outline-brand': 'border border-brand-200 bg-white text-brand-700 hover:bg-brand-50',
  'soft-danger': 'bg-danger-100 text-danger-600 hover:bg-danger-200',
  link: 'text-brand-600 hover:text-brand-700 hover:underline',
}
const btnSize = {
  xs: 'h-7 px-3 text-xs rounded-lg gap-1',
  sm: 'h-8 px-3.5 text-[13px] rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-[15px] rounded-xl gap-2',
  icon: 'size-9 rounded-full',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: keyof typeof btnSize
  loading?: boolean
  icon?: ReactNode
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'focus-ring inline-flex shrink-0 items-center justify-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        btnVariant[variant],
        btnSize[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  )
})

/** Tombol ikon bulat kecil (telepon / edit) seperti di daftar kader */
export function IconButton({ tone = 'neutral', label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'brand' | 'neutral'; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'focus-ring grid size-10 shrink-0 place-items-center rounded-full border transition',
        tone === 'brand' ? 'border-brand-200 bg-brand-50 text-brand-600 hover:bg-brand-100' : 'border-line bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

// ---------------- Card ----------------
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('card', className)}>{children}</div>
}
export function CardHeader({ title, subtitle, icon, action, className }: { title: ReactNode; subtitle?: ReactNode; icon?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-start justify-between gap-3 px-6 pt-6', className)}>
      <div className="min-w-0">
        <h3 className="h-display flex items-center gap-2 text-lg font-bold text-ink">
          {icon}
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ---------------- Stat tile berwarna (Intervensi / Pasien / Kader) ----------------
const tileTone: Record<Tone, { box: string; value: string; label: string }> = {
  danger: { box: 'bg-danger-50 border-danger-200', value: 'text-danger-600', label: 'text-danger-600' },
  warn: { box: 'bg-warn-50 border-warn-200', value: 'text-warn-700', label: 'text-warn-700' },
  ok: { box: 'bg-ok-50 border-ok-200', value: 'text-ok-700', label: 'text-ok-700' },
  info: { box: 'bg-info-50 border-info-200', value: 'text-info-700', label: 'text-info-700' },
  brand: { box: 'bg-brand-50 border-brand-200', value: 'text-brand-800', label: 'text-brand-700' },
  neutral: { box: 'bg-white border-line', value: 'text-ink', label: 'text-muted' },
}
export function StatTile({
  value,
  label,
  tone = 'neutral',
  loading,
  onClick,
  active,
  className,
}: {
  value: ReactNode
  label: string
  tone?: Tone | 'indigo'
  loading?: boolean
  onClick?: () => void
  active?: boolean
  className?: string
}) {
  const Comp = onClick ? 'button' : 'div'
  const t =
    tone === 'indigo' ? { box: 'bg-indigo-50 border-indigo-200', value: 'text-indigo-800', label: 'text-indigo-700' } : tileTone[tone]
  return (
    <Comp
      onClick={onClick}
      className={cn(
        'focus-ring rounded-2xl border px-6 py-5 text-left transition',
        t.box,
        onClick && 'cursor-pointer hover:brightness-[0.98]',
        active && 'ring-2 ring-current/20 ring-offset-2 ring-offset-canvas',
        className,
      )}
    >
      {loading ? <Skeleton className="h-8 w-16" /> : <div className={cn('h-display text-[32px] font-bold leading-none tracking-tight', t.value)}>{value}</div>}
      <div className={cn('mt-2.5 text-sm font-medium', t.label)}>{label}</div>
    </Comp>
  )
}

// ---------------- Avatar ----------------
export function Avatar({ name, src, size = 'md', className, letter }: { name: string; src?: string | null; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string; letter?: boolean }) {
  const s = { sm: 'size-8 text-[11px]', md: 'size-10 text-sm', lg: 'size-12 text-base', xl: 'size-16 text-xl' }[size]
  if (src) return <img src={src} alt={name} className={cn('shrink-0 rounded-full object-cover', s, className)} />
  const text = letter ? (name.replace(/^(dr\.?|bu|pak|mbak|mas|ibu|bapak)\s+/i, '').trim()[0] ?? '?').toUpperCase() : initials(name)
  return (
    <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white', !className?.includes('bg-') && 'bg-brand-500', s, className)}>
      {text}
    </span>
  )
}

// ---------------- Progress ----------------
export function AdherenceBar({ value, showLabel = true, className, labelClassName }: { value: number; showLabel?: boolean; className?: string; labelClassName?: string }) {
  const barColor = value >= 85 ? 'bg-ok-600' : 'bg-warn-600'
  return (
    <div className={cn('flex items-center gap-3', className)} title={`Kepatuhan ${value}%`}>
      <div className="h-2 w-full min-w-16 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full rounded-full transition-all', barColor)} style={{ width: `${Math.max(3, value)}%` }} />
      </div>
      {showLabel && <span className={cn('w-10 shrink-0 text-right text-sm font-semibold tabular-nums text-ink', labelClassName)}>{value}%</span>}
    </div>
  )
}

// ---------------- Skeleton / States ----------------
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-slate-200/70', className)} />
}
export function EmptyState({ title, description, icon, action }: { title: string; description?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-slate-50 text-slate-400">{icon ?? <Inbox className="size-6" />}</div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const msg = error instanceof Error ? error.message : typeof error === 'string' ? error : 'Periksa koneksi lalu coba lagi.'
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-danger-50 text-danger-500">
        <AlertTriangle className="size-6" />
      </div>
      <p className="text-sm font-semibold">Gagal memuat data</p>
      <p className="mt-1 text-xs text-muted">{msg}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  )
}

// ---------------- Filter pill ----------------
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  activeClass = 'bg-accent-500 border-accent-500 text-white',
  size = 'md',
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; count?: number }[]
  className?: string
  activeClass?: string
  size?: 'sm' | 'md'
}) {
  return (
    <div role="tablist" className={cn('flex flex-wrap items-center gap-2', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'focus-ring whitespace-nowrap rounded-full border font-medium transition',
              size === 'sm' ? 'px-3.5 py-1 text-[13px]' : 'px-4 py-1.5 text-sm',
              active ? cn(activeClass, 'shadow-sm') : 'border-line bg-white text-slate-600 hover:bg-slate-50 hover:text-ink',
            )}
          >
            {o.label}
            {o.count !== undefined && <span className={cn('ml-1.5 rounded-full px-1.5 text-[11px]', active ? 'bg-white/20' : 'bg-slate-100')}>{o.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

// ---------------- Search ----------------
export function SearchInput({ value, onChange, placeholder, className, inputClassName }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; inputClassName?: string }) {
  return (
    <label className={cn('relative block', className)}>
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cn('input pl-11', inputClassName)} />
      {value && (
        <button type="button" onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label="Hapus pencarian">
          <X className="size-4" />
        </button>
      )}
    </label>
  )
}

// ---------------- Pagination (kotak bernomor seperti Figma) ----------------
export function Pagination({ page, pageSize, total, onChange, unit = 'data', shown }: { page: number; pageSize: number; total: number; onChange: (p: number) => void; unit?: string; shown?: number }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const count = shown ?? Math.max(0, Math.min(pageSize, total - (page - 1) * pageSize))
  const nums = Array.from(new Set([1, 2, 3, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages))).sort((a, b) => a - b)
  const sq = 'focus-ring grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-medium transition'
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row">
      <p className="text-sm text-muted">
        Menampilkan {count.toLocaleString('id-ID')} dari {total.toLocaleString('id-ID')} {unit}
      </p>
      {pages > 1 && (
        <nav className="flex items-center gap-1.5" aria-label="Halaman">
          <button className={cn(sq, 'bg-slate-50 text-slate-500 hover:bg-slate-100 disabled:opacity-40')} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Sebelumnya">
            <ChevronLeft className="size-4" />
          </button>
          {nums.map((n, i) => (
            <span key={n} className="flex items-center gap-1.5">
              {i > 0 && n - nums[i - 1] > 1 && <span className={cn(sq, 'bg-slate-50 text-slate-400')}>…</span>}
              <button
                onClick={() => onChange(n)}
                aria-current={n === page ? 'page' : undefined}
                className={cn(sq, n === page ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100')}
              >
                {n}
              </button>
            </span>
          ))}
          <button className={cn(sq, 'bg-slate-50 text-slate-500 hover:bg-slate-100 disabled:opacity-40')} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Berikutnya">
            <ChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </div>
  )
}

// ---------------- Modal ----------------
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  header,
  bodyClassName,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** header kustom (mis. header teal di Form Eskalasi). Jika diisi, title hanya untuk aksesibilitas. */
  header?: ReactNode
  bodyClassName?: string
}) {
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
  if (!open) return null
  const w = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' }[size]
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby={id}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cn('relative flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl', w)}>
        {header ? (
          <div id={id}>{header}</div>
        ) : (
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:px-8">
            <div className="min-w-0">
              <h2 id={id} className="h-display text-xl font-bold text-ink">
                {title}
              </h2>
              {description && <div className="mt-0.5 text-sm text-muted">{description}</div>}
            </div>
            <button onClick={onClose} className="focus-ring -mr-2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Tutup">
              <X className="size-6" />
            </button>
          </div>
        )}
        <div className={cn('overflow-y-auto px-6 py-6 sm:px-8', bodyClassName)}>{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 px-6 pb-6 sm:px-8">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

// ---------------- Form fields ----------------
export function Field({ label, error, hint, children, required, className }: { label: string; error?: string; hint?: string; children: ReactNode; required?: boolean; className?: string }) {
  return (
    <div className={className}>
      <span className="label">
        {label}
        {required && <span className="text-danger-500"> *</span>}
      </span>
      {children}
      {error ? <p className="mt-1 text-xs text-danger-600">{error}</p> : hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input({ className, invalid, ...p }, ref) {
  return <input ref={ref} className={cn('input', invalid && 'border-danger-500 focus:ring-danger-100', className)} {...p} />
})
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(function Select({ className, invalid, children, ...p }, ref) {
  return (
    <select
      ref={ref}
      className={cn('input appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9', invalid && 'border-danger-500', className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231d293d' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
      {...p}
    >
      {children}
    </select>
  )
})
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(function Textarea({ className, invalid, ...p }, ref) {
  return <textarea ref={ref} rows={3} className={cn('input resize-none', invalid && 'border-danger-500', className)} {...p} />
})

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('focus-ring relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-brand-500' : 'bg-slate-300')}
      >
        <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </label>
  )
}

/** Ikon kotak berwarna (kartu ringkasan dashboard) */
export function IconChip({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  const c = {
    danger: 'bg-danger-100 text-danger-500',
    warn: 'bg-warn-100 text-warn-600',
    ok: 'bg-ok-100 text-ok-600',
    info: 'bg-info-100 text-info-600',
    brand: 'bg-cyan-100 text-brand-600',
    neutral: 'bg-slate-100 text-slate-500',
  }[tone]
  return <span className={cn('grid size-14 shrink-0 place-items-center rounded-2xl', c, className)}>{children}</span>
}

/** Label section huruf kapital (mis. "KEPATUHAN DOSIS MINGGU INI") */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <h4 className={cn('mb-3 text-sm font-semibold uppercase tracking-[0.06em] text-slate-500', className)}>{children}</h4>
}

export { Search }
