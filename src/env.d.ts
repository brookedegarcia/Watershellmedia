/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Google Apps Script web app URL that receives inquiries (public). */
  readonly PUBLIC_INQUIRY_ENDPOINT?: string;
  /** Cloudflare Turnstile site key (public). The secret key lives only in Apps Script. */
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
