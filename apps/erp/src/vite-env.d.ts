/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

interface ImportMetaEnv {
  /** The API's origin; by default the local one in development and production's otherwise. */
  readonly VITE_API_URL?: string;
}
