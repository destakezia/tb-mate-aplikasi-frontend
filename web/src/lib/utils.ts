import { clsx, type ClassValue } from 'clsx'
import { format, formatDistanceToNowStrict, parseISO } from 'date-fns'
import { id as localeId } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

const toDate = (d: string | Date) => (typeof d === 'string' ? parseISO(d) : d)

export const fmt = {
  number: (n: number) => new Intl.NumberFormat('id-ID').format(n),
  pct: (n: number, digits = 1) => `${n.toLocaleString('id-ID', { maximumFractionDigits: digits, minimumFractionDigits: n % 1 === 0 ? 0 : digits })}%`,
  date: (d: string | Date, pattern = 'd MMM yyyy') => format(toDate(d), pattern, { locale: localeId }),
  dateTime: (d: string | Date) => format(toDate(d), 'd MMM yyyy, HH.mm', { locale: localeId }),
  longDate: (d: string | Date) => format(toDate(d), 'EEEE, d MMMM yyyy', { locale: localeId }),
  ago: (d: string | Date) => `${formatDistanceToNowStrict(toDate(d), { locale: localeId })} lalu`,
  month: (ym: string) => format(parseISO(`${ym}-01`), 'MMMM yyyy', { locale: localeId }),
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const titled = /^(dr\.?|bu|pak|mbak|mas|ibu|bapak)$/i.test(parts[0] ?? '')
  const rest = titled ? parts.slice(1) : parts
  // "Bu Yuli" -> BY, "dr. Dian Rahmawati" -> DR, "Alya Putri" -> AP
  const pick = rest.length >= 2 ? rest.slice(0, 2) : [parts[0], rest[0] ?? '']
  return pick
    .map((p) => p.replace(/[^\p{L}]/gu, '')[0]?.toUpperCase() ?? '')
    .join('')
}

/** Unduh Blob sebagai file */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function getErrorMessage(err: unknown): string {
  if (typeof err === 'object' && err && 'message' in err) return String((err as { message: unknown }).message)
  return 'Terjadi kesalahan. Coba lagi.'
}
