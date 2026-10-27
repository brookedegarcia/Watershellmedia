/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Google Apps Script web app URL that receives inquiries (public). */
  readonly PUBLIC_INQUIRY_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
