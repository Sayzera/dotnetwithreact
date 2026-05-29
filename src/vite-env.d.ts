/// <reference types="vite/client" />
interface ImportMetaEnv {
    readonly VITE_API_URL: string
    readonly VITE_APP_TITLE: string
    // diğer env değişkenleri...
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv
  }