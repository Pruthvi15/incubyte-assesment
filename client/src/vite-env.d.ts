/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the EMS API. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
