/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_USE_MOCK?: string
  readonly VITE_API_BASE_URL?: string
  readonly VITE_DEV_PROXY_TARGET?: string
  readonly VITE_POLL_INTERVAL_MS?: string
  readonly VITE_HOTLINE_NUMBER?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
