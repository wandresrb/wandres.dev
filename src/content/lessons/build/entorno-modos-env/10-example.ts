// src/vite-env.d.ts
/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_API: string
  readonly VITE_FEATURE_NEW_UI: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
