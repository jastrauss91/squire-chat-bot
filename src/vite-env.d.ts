/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SERVICENOW_INSTANCE: string
  readonly VITE_SERVICENOW_USERNAME: string
  readonly VITE_SERVICENOW_PASSWORD: string
  readonly VITE_SERVICENOW_CLIENT_ID: string
  readonly VITE_SERVICENOW_CLIENT_SECRET: string
  readonly VITE_SERVICENOW_API_VERSION: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
