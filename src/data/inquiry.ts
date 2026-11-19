/**
 * Discovery-call questionnaire options. Wording supplied by the owner.
 * The `value` strings are what the Google Apps Script accepts; keep them in
 * sync with integrations/google-apps-script/Code.gs.
 */
export interface Option {
  value: string;
  label: string;
  description?: string;
}

/**
 * Step "services" (DRAFT wording): which services the inquiry is about.
 * Values match the ServiceId in src/data/services.ts and the `?service=`
 * parameter on "Book a Discovery Call" links.
 *
 * The deployed Apps Script does not know this field yet, so the page sends
 * the choice inside additionalInfo ("Services requested: …") and, when
 * Social Media is not chosen, fills the social-media-only fields the script
 * requires with neutral values (see buildPayload in discovery-call.astro).
 */
export const serviceOptions: Option[] = [
  { value: 'social', label: 'Social media management' },
  { value: 'photography', label: 'Photography' },
  { value: 'videography', label: 'Videography' },
  { value: 'audio', label: 'Audio recording' },
  { value: 'events', label: 'Event coverage' },
];

/** Step E. Values match the package ids in src/data/packages.ts. */
export const supportOptions: Option[] = [
  { value: 'content-blueprint', label: 'Content Blueprint', description: 'Strategy and planning.' },
  { value: 'content-studio', label: 'Content Studio', description: 'Editing and publishing using footage you provide.' },
  { value: 'content-production', label: 'Content Production', description: 'On-site filming, editing, and publishing.' },
  { value: 'full-service', label: 'Full Service', description: 'Content production and community management.' },
  { value: 'not-sure', label: "I'm not sure yet", description: "I'd like guidance." },
];

/** Step D (multiple choice). */
export const goalOptions: Option[] = [
  { value: 'leads', label: 'Generate leads or inquiries' },
  { value: 'awareness', label: 'Increase brand awareness' },
  { value: 'consistency', label: 'Post consistently' },
  { value: 'showcase', label: 'Showcase products or services' },
  { value: 'engagement', label: 'Create more engaging content' },
  { value: 'time', label: 'Save time managing social media' },
  { value: 'other', label: 'Other' },
];

/**
 * Question steps in order (the welcome and confirmation screens are not
 * counted). Steps marked socialOnly are shown only when Social Media is one
 * of the chosen services.
 */
export const inquirySteps: { id: string; title: string; socialOnly?: boolean }[] = [
  { id: 'contact', title: 'Contact information' },
  { id: 'services', title: 'What you need' },
  { id: 'business', title: 'Your business and online presence' },
  { id: 'history', title: 'Social media support so far', socialOnly: true },
  { id: 'goals', title: 'Goals and challenges', socialOnly: true },
  { id: 'support', title: 'Type of support', socialOnly: true },
  { id: 'details', title: 'Anything else' },
  { id: 'review', title: 'Review your answers' },
];
