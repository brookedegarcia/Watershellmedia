/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Google Calendar appointment schedule booking URL (public). */
  readonly PUBLIC_DISCOVERY_CALL_URL?: string;
  /** Google Apps Script web app URL that receives inquiries (public). */
  readonly PUBLIC_INQUIRY_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
