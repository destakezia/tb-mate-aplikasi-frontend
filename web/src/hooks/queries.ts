import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  dashboardApi,
  interventionApi,
  kaderApi,
  notificationApi,
  patientApi,
  reportApi,
  settingsApi,
  sitbApi,
} from '@/api/services'
import { env } from '@/lib/env'
import { toFollowUps, toPatientDetail, toSymptoms, toTimeline } from '@/api/mappers'
import type { PasienDetailObj } from '@/api/contract'
import type {
  ActivityFilter,
  CreateKaderPayload,
  CreatePatientPayload,
  EscalatePayload,
  InterventionListParams,
  NakesSettings,
  ListParams,
  PatientListParams,
  ReassignPayload,
} from '@/types'

/** Kunci cache terpusat — mempermudah invalidasi setelah mutasi */
export const qk = {
  dashboard: ['dashboard'] as const,
  summary: ['dashboard', 'summary'] as const,
  activity: (t: ActivityFilter) => ['dashboard', 'activity', t] as const,
  trends: (m: number, phase: string) => ['dashboard', 'trends', m, phase] as const,
  workload: ['dashboard', 'workload'] as const,
  interventions: ['interventions'] as const,
  interventionList: (p?: InterventionListParams) => ['interventions', 'list', p] as const,
  interventionSummary: ['interventions', 'summary'] as const,
  patients: ['patients'] as const,
  patientList: (p?: PatientListParams) => ['patients', 'list', p] as const,
  patientSummary: ['patients', 'summary'] as const,
  patient: (id: string) => ['patients', 'detail', id] as const,
  patientAdherence: (id: string, m: string) => ['patients', 'detail', id, 'adherence', m] as const,
  patientFollowUps: (id: string) => ['patients', 'detail', id, 'follow-ups'] as const,
  patientSymptoms: (id: string) => ['patients', 'detail', id, 'symptoms'] as const,
  patientTimeline: (id: string) => ['patients', 'detail', id, 'timeline'] as const,
  kaders: ['kaders'] as const,
  kaderList: (p?: object) => ['kaders', 'list', p] as const,
  kaderSummary: ['kaders', 'summary'] as const,
  kader: (id: string) => ['kaders', 'detail', id] as const,
  reports: ['reports'] as const,
  notifications: ['notifications'] as const,
  settings: ['settings'] as const,
}

const live = { refetchInterval: env.pollInterval, refetchIntervalInBackground: false }

// ---------- Dashboard ----------
export const useDashboardSummary = () => useQuery({ queryKey: qk.summary, queryFn: dashboardApi.summary, ...live })
export const useActivityFeed = (type: ActivityFilter) =>
  useQuery({ queryKey: qk.activity(type), queryFn: () => dashboardApi.activity(type, 20), ...live, placeholderData: keepPreviousData })
export const useTrends = (months = 6, phase: 'semua' | 'intensif' | 'lanjutan' = 'semua') =>
  useQuery({ queryKey: qk.trends(months, phase), queryFn: () => dashboardApi.trends(months, phase), placeholderData: keepPreviousData })
export const useKaderWorkload = () => useQuery({ queryKey: qk.workload, queryFn: dashboardApi.kaderWorkload })

// ---------- Intervensi ----------
export const useInterventions = (params: InterventionListParams) =>
  useQuery({ queryKey: qk.interventionList(params), queryFn: () => interventionApi.list(params), placeholderData: keepPreviousData, ...live })
export const useInterventionDetail = (id: string | null) =>
  useQuery({ queryKey: ['interventions', 'detail', id], queryFn: () => interventionApi.detail(id!), enabled: !!id })
export const useInterventionSummary = () => useQuery({ queryKey: qk.interventionSummary, queryFn: interventionApi.summary, ...live })

function useInvalidateCases() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: qk.interventions }),
      qc.invalidateQueries({ queryKey: qk.dashboard }),
      qc.invalidateQueries({ queryKey: qk.patients }),
      qc.invalidateQueries({ queryKey: qk.kaders }),
    ])
}

export function useEscalateIntervention() {
  const invalidate = useInvalidateCases()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: EscalatePayload }) => interventionApi.escalate(id, body),
    onSuccess: invalidate,
  })
}
export function useReassignIntervention() {
  const invalidate = useInvalidateCases()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ReassignPayload }) => interventionApi.reassign(id, body),
    onSuccess: invalidate,
  })
}

// ---------- Pasien ----------
export const usePatients = (params: PatientListParams, opts?: { enabled?: boolean }) =>
  useQuery({ queryKey: qk.patientList(params), queryFn: () => patientApi.list(params), placeholderData: keepPreviousData, enabled: opts?.enabled ?? true })
export const usePatientSummary = () => useQuery({ queryKey: qk.patientSummary, queryFn: patientApi.summary })
/** Satu request GET /nakes/pasien/:id dipakai bersama oleh detail, follow-up, keluhan, dan timeline. */
const usePatientRaw = <T,>(id: string, select: (o: PasienDetailObj) => T) =>
  useQuery({ queryKey: ['patients', 'detail', id, 'raw'], queryFn: () => patientApi.raw(id), enabled: !!id, select })
export const usePatient = (id: string) => usePatientRaw(id, toPatientDetail)
export const usePatientAdherence = (id: string, month: string) =>
  useQuery({ queryKey: qk.patientAdherence(id, month), queryFn: () => patientApi.adherence(id, month), enabled: !!id, placeholderData: keepPreviousData })
export const usePatientFollowUps = (id: string) => usePatientRaw(id, toFollowUps)
export const usePatientSymptoms = (id: string) => usePatientRaw(id, toSymptoms)
export const usePatientTimeline = (id: string) => usePatientRaw(id, toTimeline)

export function useCreatePatient() {
  const invalidate = useInvalidateCases()
  return useMutation({ mutationFn: (body: CreatePatientPayload) => patientApi.create(body), onSuccess: invalidate })
}
export function useEscalatePatient() {
  const invalidate = useInvalidateCases()
  return useMutation({ mutationFn: ({ id, body }: { id: string; body: EscalatePayload }) => patientApi.escalate(id, body), onSuccess: invalidate })
}
export function useUpdatePatientKader() {
  const invalidate = useInvalidateCases()
  return useMutation({ mutationFn: ({ id, kaderId }: { id: string; kaderId: string }) => patientApi.update(id, { kaderId }), onSuccess: invalidate })
}

// ---------- Kader ----------
export const useKaders = (params?: ListParams & { status?: string }) =>
  useQuery({ queryKey: qk.kaderList(params), queryFn: () => kaderApi.list(params), placeholderData: keepPreviousData })
export const useKaderSummary = () => useQuery({ queryKey: qk.kaderSummary, queryFn: kaderApi.summary })
export const useKader = (id: string | null) => useQuery({ queryKey: qk.kader(id ?? ''), queryFn: () => kaderApi.detail(id!), enabled: !!id })
export function useCreateKader() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (body: CreateKaderPayload) => kaderApi.create(body), onSuccess: () => qc.invalidateQueries({ queryKey: qk.kaders }) })
}

// ---------- Laporan ----------
export const useReportSummary = (period: string) => useQuery({ queryKey: [...qk.reports, 'summary', period], queryFn: () => reportApi.summary(period) })
export const useReportTrends = (period: string) => useQuery({ queryKey: [...qk.reports, 'trends', period], queryFn: () => reportApi.trends(period) })
export const usePhaseDistribution = (period: string) =>
  useQuery({ queryKey: [...qk.reports, 'phase', period], queryFn: () => reportApi.phaseDistribution(period) })
export const useSitbTemplates = (period: string) =>
  useQuery({ queryKey: [...qk.reports, 'templates', period], queryFn: () => reportApi.sitbTemplates(period), placeholderData: keepPreviousData })
export function useSitbImport() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (file: File) => sitbApi.import(file), onSuccess: () => qc.invalidateQueries() })
}

// ---------- Notifikasi ----------
export const useNotifications = () => useQuery({ queryKey: qk.notifications, queryFn: notificationApi.list, ...live })
export function useMarkNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string | 'all') => (id === 'all' ? notificationApi.markAllRead() : notificationApi.markRead(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications }),
  })
}

// ---------- Pengaturan ----------
export const useSettings = () => useQuery({ queryKey: qk.settings, queryFn: settingsApi.get })
export function useUpdateFaskes() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: Partial<NakesSettings['faskes']>) => settingsApi.updateFaskes(b), onSuccess: () => qc.invalidateQueries({ queryKey: qk.settings }) })
}
export function useUpdatePreferensi() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (b: Partial<NakesSettings['preferensi']>) => settingsApi.updatePreferensi(b), onSuccess: () => qc.invalidateQueries({ queryKey: qk.settings }) })
}
