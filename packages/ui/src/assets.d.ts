// Vite resolves `?url` imports to the asset's served (hashed) URL in both apps.
declare module '*?url' {
  const url: string;
  export default url;
}
