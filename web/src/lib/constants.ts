import type {
  ActivityStatus,
  FollowUpMethod,
  FollowUpResult,
  InterventionStatus,
  KaderStatus,
  PriorityLevel,
  TreatmentOutcome,
  TreatmentPhase,
  TriageLevel,
} from '@/types'

export type Tone = 'danger' | 'warn' | 'ok' | 'info' | 'brand' | 'neutral'

export const PRIORITY: Record<PriorityLevel, { label: string; tone: Tone; rank: number }> = {
  prioritas_tinggi: { label: 'Prioritas Tinggi', tone: 'danger', rank: 0 },
  perhatian: { label: 'Perhatian', tone: 'warn', rank: 1 },
  normal: { label: 'Normal', tone: 'ok', rank: 2 },
}

export const TRIAGE: Record<TriageLevel, { label: string; tone: Tone; desc: string }> = {
  merah: { label: 'Merah', tone: 'danger', desc: 'Efek samping berat — evaluasi tenaga kesehatan' },
  kuning: { label: 'Kuning', tone: 'warn', desc: 'Dapat didampingi kader, perlu dipantau' },
  hijau: { label: 'Hijau', tone: 'ok', desc: 'Keluhan umum — cukup edukasi' },
}

export const PHASE: Record<TreatmentPhase, string> = {
  intensif: 'Fase Intensif',
  lanjutan: 'Fase Lanjutan',
}

export const KADER_STATUS: Record<KaderStatus, { label: string; tone: Tone }> = {
  aktif_online: { label: 'Aktif Online', tone: 'ok' },
  kunjungan_rumah: { label: 'Kunjungan Rumah', tone: 'ok' },
  istirahat: { label: 'Istirahat', tone: 'neutral' },
  offline: { label: 'Offline', tone: 'neutral' },
}

export const INTERVENTION_STATUS: Record<InterventionStatus, { label: string; tone: Tone }> = {
  baru: { label: 'Baru', tone: 'info' },
  ditangani_kader: { label: 'Ditangani Kader', tone: 'brand' },
  dieskalasi: { label: 'Dieskalasi', tone: 'danger' },
  selesai: { label: 'Selesai', tone: 'ok' },
}

export const ACTIVITY_STATUS: Record<ActivityStatus, { label: string; tone: Tone }> = {
  terverifikasi: { label: 'Terverifikasi', tone: 'ok' },
  ditinjau: { label: 'Ditinjau', tone: 'warn' },
  tersinkron: { label: 'Tersinkron', tone: 'info' },
  perlu_tinjau: { label: 'Perlu Ditinjau', tone: 'danger' },
  diteruskan: { label: 'Diteruskan', tone: 'danger' },
  baru: { label: 'Baru', tone: 'info' },
}

export const OUTCOME: Record<TreatmentOutcome, string> = {
  aktif: 'Sedang Berobat',
  sembuh: 'Sembuh',
  pengobatan_lengkap: 'Pengobatan Lengkap',
  ltfu: 'Putus Berobat (LTFU)',
  gagal: 'Gagal',
  meninggal: 'Meninggal',
  pindah: 'Pindah',
}

export const FOLLOWUP_METHOD: Record<FollowUpMethod, string> = {
  telepon: 'Telepon',
  chat: 'Chat',
  kunjungan_rumah: 'Kunjungan Rumah',
}

export const FOLLOWUP_RESULT: Record<FollowUpResult, { label: string; tone: Tone }> = {
  resolved: { label: 'Resolved', tone: 'ok' },
  monitoring: { label: 'Monitoring', tone: 'info' },
  eskalasi: { label: 'Eskalasi', tone: 'danger' },
}

/** Faktor risiko LTFU nasional (Azam et al., 2026) */
export const RISK_FACTORS = [
  'Koinfeksi HIV',
  'Usia ≥ 65 tahun',
  'Pembayaran obat mandiri',
  'Tanpa rujukan',
  'Riwayat putus berobat',
  'Tinggal sendiri / tanpa PMO keluarga',
] as const

export const WILAYAH = ['Wilayah A', 'Wilayah B', 'Wilayah C', 'Wilayah D', 'Wilayah E', 'Wilayah F'] as const
