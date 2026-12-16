/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_PHP_BACKEND_URL: string
  readonly VITE_ML_BASE_URL: string
  readonly VITE_ML_SERVICE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
