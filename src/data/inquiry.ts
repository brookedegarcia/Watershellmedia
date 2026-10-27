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

/** Question steps in order (the welcome and confirmation screens are not counted). */
export const inquirySteps = [
  { id: 'contact', title: 'Contact information' },
  { id: 'business', title: 'Your business and online presence' },
  { id: 'history', title: 'Social media support so far' },
  { id: 'goals', title: 'Goals and challenges' },
  { id: 'support', title: 'Type of support' },
  { id: 'details', title: 'Anything else' },
  { id: 'review', title: 'Review your answers' },
] as const;
