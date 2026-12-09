import axios, { AxiosError, type AxiosRequestConfig } from 'axios'
import { env } from '@/lib/env'

/**
 * ============================================================
 *  HTTP CLIENT
 * ============================================================
 * - Base URL dari VITE_API_BASE_URL
 * - Token JWT disimpan di localStorage & dikirim sebagai "Authorization: Bearer <token>"
 * - Respons 401 => sesi dihapus & diarahkan ke /login
 * - Jika VITE_USE_MOCK=true, request dijawab oleh mock adapter (src/api/mock)
 *
 * PENYESUAIAN BACKEND: jika format respons backend berbeda,
 * cukup ubah fungsi `unwrap` dan `toApiError` di bawah ini.
 */

const TOKEN_KEY = 'tbmate.token'

const ACCESS_KEY = 'tbmate.access'
/** Akses/peran yang dipilih di halaman "Pilih Akses Anda" — dikirim sebagai header X-Access-Role */
export const accessStore = {
  get(): string | null {
    try {
      return sessionStorage.getItem(ACCESS_KEY)
    } catch {
      return null
    }
  },
  set(id: string | null) {
    try {
      if (id) sessionStorage.setItem(ACCESS_KEY, id)
      else sessionStorage.removeItem(ACCESS_KEY)
    } catch {
      /* abaikan */
    }
  },
}

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY) ?? memoryToken
    } catch {
      return memoryToken
    }
  },
  /** remember=true → localStorage (tetap login), false → sessionStorage (hilang saat tab ditutup) */
  set(token: string | null, remember = true) {
    memoryToken = token
    try {
      localStorage.removeItem(TOKEN_KEY)
      sessionStorage.removeItem(TOKEN_KEY)
      sessionStorage.removeItem(ACCESS_KEY)
      if (token) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
    } catch {
      /* storage tidak tersedia (mode privat) — tetap pakai memori */
    }
  },
}
let memoryToken: string | null = null

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20000,
  headers: { Accept: 'application/json' },
})

if (env.useMock) {
  // Lazy import supaya kode mock tidak ikut terbawa ketika tidak dipakai
  http.defaults.adapter = async (config) => {
    const { mockAdapter } = await import('./mock/adapter')
    return mockAdapter(config)
  }
}

http.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  const access = accessStore.get()
  if (access) config.headers.set('X-Access-Role', access)
  return config
})

type UnauthorizedListener = () => void
const unauthorizedListeners = new Set<UnauthorizedListener>()
export const onUnauthorized = (fn: UnauthorizedListener) => {
  unauthorizedListeners.add(fn)
  return () => {
    unauthorizedListeners.delete(fn)
  }
}

http.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      tokenStore.set(null)
      unauthorizedListeners.forEach((fn) => fn())
    }
    return Promise.reject(toApiError(error))
  },
)

// ---------- Normalisasi respons & error ----------

export class ApiError extends Error {
  status: number
  fieldErrors?: Record<string, string>
  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/**
 * Backend disarankan membungkus respons: { "data": ... }.
 * Fungsi ini juga menerima respons tanpa pembungkus.
 */
function unwrap<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'data' in (body as Record<string, unknown>)) {
    return (body as { data: T }).data
  }
  return body as T
}

function toApiError(error: AxiosError): ApiError {
  if (error.response) {
    const body = error.response.data as { message?: string; errors?: Record<string, string | string[]> } | undefined
    const fieldErrors = body?.errors
      ? Object.fromEntries(Object.entries(body.errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]))
      : undefined
    return new ApiError(body?.message ?? `Permintaan gagal (${error.response.status})`, error.response.status, fieldErrors)
  }
  if (error.code === 'ECONNABORTED') return new ApiError('Server tidak merespons. Periksa koneksi internet.', 0)
  return new ApiError('Tidak dapat terhubung ke server.', 0)
}

// ---------- Helper ringkas ----------
export const api = {
  get: async <T>(url: string, config?: AxiosRequestConfig) => unwrap<T>((await http.get(url, config)).data),
  post: async <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>((await http.post(url, body, config)).data),
  patch: async <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>((await http.patch(url, body, config)).data),
  put: async <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>((await http.put(url, body, config)).data),
  delete: async <T>(url: string, config?: AxiosRequestConfig) => unwrap<T>((await http.delete(url, config)).data),
  blob: async (url: string, config?: AxiosRequestConfig) => (await http.get<Blob>(url, { ...config, responseType: 'blob' })).data,
}

/** Hapus parameter kosong / "semua" sebelum dikirim ke backend */
export function cleanParams<T extends object>(params?: T): Partial<T> | undefined {
  if (!params) return undefined
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'semua'),
  ) as Partial<T>
}
