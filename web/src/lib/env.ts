/** Konfigurasi runtime dari variabel .env (lihat .env.example) */
export const env = {
  useMock: String(import.meta.env.VITE_USE_MOCK ?? 'true') === 'true',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '/api/v1',
  pollInterval: Number(import.meta.env.VITE_POLL_INTERVAL_MS ?? 30000),
  hotline: (import.meta.env.VITE_HOTLINE_NUMBER as string | undefined) ?? '119',
}
