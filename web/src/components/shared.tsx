import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { Avatar, Badge, Button } from '@/components/ui'
import { PHASE, PRIORITY } from '@/lib/constants'
import type { Intervention, KaderRef, PriorityLevel, TreatmentPhase } from '@/types'
import { cn, fmt } from '@/lib/utils'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="h-display text-[28px] font-bold leading-tight tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1.5 text-base text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}

export function PriorityBadge({ level, size }: { level: PriorityLevel; size?: 'sm' | 'md' }) {
  const p = PRIORITY[level]
  return (
    <Badge tone={p.tone} dot size={size}>
      {p.label}
    </Badge>
  )
}

/** variant "outline" = pill teal (Manajemen Pasien), "muted" = pill abu (Intervensi) */
export function PhaseBadge({ phase, variant = 'outline' }: { phase: TreatmentPhase; variant?: 'outline' | 'muted' }) {
  return variant === 'muted' ? (
    <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-[13px] font-medium text-ink">{PHASE[phase]}</span>
  ) : (
    <Badge tone="brand">{PHASE[phase]}</Badge>
  )
}

export function KaderCell({ kader, avatar = true }: { kader: KaderRef | null; avatar?: boolean }) {
  if (!kader) return <span className="text-xs italic text-muted">Belum ditugaskan</span>
  return (
    <div className="flex items-center gap-3">
      {avatar && <Avatar name={kader.name} size="sm" className="size-9" />}
      <div className="leading-tight">
        <div className="whitespace-nowrap text-sm font-semibold text-ink">{kader.name}</div>
        <div className="mt-0.5 whitespace-nowrap text-[13px] text-slate-400">{kader.wilayah}</div>
      </div>
    </div>
  )
}

export function PatientCell({ id, name, age, link = true, compactAge }: { id: string; name: string; age?: number; link?: boolean; compactAge?: boolean }) {
  const content = (
    <div className="leading-tight">
      <div className="text-[15px] font-semibold text-ink group-hover:text-brand-600">
        <span className="whitespace-nowrap">{name}</span>{' '}
        {age !== undefined && <span className="whitespace-nowrap text-sm font-normal text-slate-400">({age}{compactAge ? '' : ' '}thn)</span>}
      </div>
      <div className="id-mono mt-1">{id}</div>
    </div>
  )
  return link ? (
    <Link to={`/pasien/${id}`} className="group focus-ring rounded">
      {content}
    </Link>
  ) : (
    content
  )
}

/** Tiga aksi standar intervensi (Eskalasi Medis / Re-assign / Detail) seperti di Figma */
export function InterventionActions({ item, onEscalate, onReassign, onDetail }: { item: Intervention; onEscalate: () => void; onReassign: () => void; onDetail: () => void }) {
  const escalated = item.status === 'dieskalasi'
  return (
    <div className="flex w-40 flex-col items-stretch gap-2">
      <Button size="xs" className="h-8" variant={escalated ? 'secondary' : item.priority === 'prioritas_tinggi' ? 'danger' : 'warn'} onClick={onEscalate} disabled={escalated}>
        {escalated ? 'Sudah Dieskalasi' : 'Eskalasi Medis'}
      </Button>
      <Button size="xs" className="h-8" variant="outline-brand" onClick={onReassign}>
        Re-assign
      </Button>
      <button onClick={onDetail} className="focus-ring inline-flex items-center justify-start gap-1.5 self-start rounded px-4 py-1 text-[13px] font-semibold text-brand-600 hover:underline">
        <Eye className="size-3.5" /> Detail
      </button>
    </div>
  )
}

export function DueLabel({ dueAt }: { dueAt: string | null }) {
  if (!dueAt) return null
  const overdue = new Date(dueAt).getTime() < Date.now()
  return (
    <span className={cn('mt-1 block text-xs font-medium', overdue ? 'text-danger-600' : 'text-muted')}>
      {overdue ? `Lewat batas · ${fmt.ago(dueAt)}` : `Batas respons ${fmt.dateTime(dueAt)}`}
    </span>
  )
}
