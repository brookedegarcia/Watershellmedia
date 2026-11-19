/**
 * Service pages: Photography, Videography, Audio and Events (Social Media has
 * its own page with packages, from src/data/packages.ts).
 *
 * DRAFT COPY: every description, offering and "good to know" line below was
 * written as a starting point and is awaiting the owner's review. Do not add
 * prices, client names, results or deliverables the owner has not confirmed.
 * No prices are published for these services: they are quoted after the
 * discovery call.
 */
export type ServiceId = 'social' | 'photography' | 'videography' | 'audio' | 'events';

export interface Offering {
  title: string;
  text: string;
}

export interface ServicePage {
  id: Exclude<ServiceId, 'social'>;
  slug: string;
  name: string;
  /** Short label for the hero caption and cards. */
  eyebrow: string;
  /** Headline: plain text before and after one italic accent phrase. */
  title: { before: string; accent: string; after?: string };
  intro: string;
  /** Description used for the page's meta description and homepage card. */
  summary: string;
  offeringsTitle: string;
  offerings: Offering[];
  goodToKnow: string[];
  /** Label for the media placeholder until real work is supplied. */
  mediaLabel: string;
}

/** Every service, in navigation order, for the homepage and questionnaire. */
export const serviceList: { id: ServiceId; name: string; href: string; summary: string }[] = [
  {
    id: 'social',
    name: 'Social Media',
    href: '/social-media/',
    summary: 'Strategy, content and management for your accounts, from a monthly plan to fully managed social media.',
  },
  {
    id: 'photography',
    name: 'Photography',
    href: '/photography/',
    summary: 'Brand, product, portrait and event photography, edited and ready to use.',
  },
  {
    id: 'videography',
    name: 'Videography',
    href: '/videography/',
    summary: 'Brand films, short-form social video, interviews and event coverage.',
  },
  {
    id: 'audio',
    name: 'Audio Recording',
    href: '/audio/',
    summary: 'Clean, professional sound for podcasts, interviews, voiceovers and live events.',
  },
  {
    id: 'events',
    name: 'Events',
    href: '/events/',
    summary: 'Photo, video and audio coverage for your event, booked together or on their own.',
  },
];

/** The steps every project follows (shown on each service page). */
export const process: Offering[] = [
  { title: 'Discovery call', text: 'Tell us what you need, when and where. A short questionnaire, then a call at a time that suits you.' },
  { title: 'Plan', text: 'We agree the scope, schedule and deliverables, and you receive a clear quote.' },
  { title: 'Capture', text: 'We arrive prepared, work around your day and get the material you need.' },
  { title: 'Deliver', text: 'Edited files, delivered in the formats you need for your website, social media and beyond.' },
];

export const servicePages: ServicePage[] = [
  {
    id: 'photography',
    slug: 'photography',
    name: 'Photography',
    eyebrow: 'Photography',
    title: { before: 'Images that show your business', accent: 'at its best.' },
    intro:
      'Professional photography for your website, social media and marketing: your products, your space, your people and your events, captured with care and edited to a consistent standard.',
    summary: 'Brand, product, portrait and event photography for businesses, edited and ready to use.',
    offeringsTitle: 'What we photograph',
    offerings: [
      { title: 'Brand and business', text: 'Your space, your team at work and the details that make your business yours.' },
      { title: 'Products', text: 'Clean, consistent product images for your website, online store and social media.' },
      { title: 'Headshots and team portraits', text: 'Natural, professional portraits for your website, profiles and press.' },
      { title: 'Events', text: 'The moments, people and atmosphere of your event, delivered quickly.' },
    ],
    goodToKnow: [
      'Every shoot is quoted after a discovery call, based on time, location and the number of final images.',
      'On-location shoots are subject to location and scheduling.',
      'Final images are edited and delivered digitally, sized for web and social media.',
    ],
    mediaLabel: 'Photography portfolio image (not yet supplied)',
  },
  {
    id: 'videography',
    slug: 'videography',
    name: 'Videography',
    eyebrow: 'Videography',
    title: { before: 'Video that tells your story', accent: 'clearly.' },
    intro:
      'From a short film about your business to vertical video for social media and full event coverage, we plan, film and edit video that is made to be watched.',
    summary: 'Brand films, short-form social video, interviews and event videography for businesses.',
    offeringsTitle: 'What we film',
    offerings: [
      { title: 'Brand and promotional films', text: 'A short film that shows who you are, what you do and why it matters.' },
      { title: 'Short-form social video', text: 'Vertical video and reels, filmed and edited for each platform.' },
      { title: 'Interviews and testimonials', text: 'Well-lit, well-recorded conversations with you, your team or your customers.' },
      { title: 'Event videography', text: 'Highlights, full recordings or both, so your event keeps working after it ends.' },
    ],
    goodToKnow: [
      'Every project is quoted after a discovery call, based on filming time, location and editing.',
      'On-location filming is subject to location and scheduling.',
      'Videos are delivered in the formats and aspect ratios you need, from widescreen to vertical.',
    ],
    mediaLabel: 'Showreel or featured video (not yet supplied)',
  },
  {
    id: 'audio',
    slug: 'audio',
    name: 'Audio Recording',
    eyebrow: 'Audio recording',
    title: { before: 'Sound that sounds', accent: 'professional.' },
    intro:
      'Good audio is what makes people keep listening. We record podcasts, interviews, voiceovers and live events with professional equipment, and clean up and edit the sound so it is ready to publish.',
    summary: 'Podcast, interview, voiceover and event audio recording, edited and ready to publish.',
    offeringsTitle: 'What we record',
    offerings: [
      { title: 'Podcasts', text: 'Recording for solo shows, interviews and panel conversations, on location.' },
      { title: 'Interviews and voiceovers', text: 'Clear voice recording for videos, adverts, training and presentations.' },
      { title: 'Live and event audio', text: 'Talks, panels and performances recorded cleanly from the room.' },
      { title: 'Editing and clean-up', text: 'Noise reduction, levels and edits, so the recording is ready to publish.' },
    ],
    goodToKnow: [
      'Every recording is quoted after a discovery call, based on recording time, location and editing.',
      'On-location recording is subject to location and scheduling.',
      'Audio is delivered as high-quality files ready for podcast platforms, video or archive.',
    ],
    mediaLabel: 'Audio sample (not yet supplied)',
  },
  {
    id: 'events',
    slug: 'events',
    name: 'Events',
    eyebrow: 'Event coverage',
    title: { before: 'Your event,', accent: 'captured.' },
    intro:
      'Photography, video and audio for your event, booked on their own or together. One team, one plan and one point of contact, so you can focus on your guests.',
    summary: 'Event photography, videography and audio recording, booked together or on their own.',
    offeringsTitle: 'Events we cover',
    offerings: [
      { title: 'Conferences and corporate events', text: 'Speakers, sessions, networking and the details that show the scale of the day.' },
      { title: 'Launches and openings', text: 'Product launches, grand openings and brand activations, captured for promotion.' },
      { title: 'Workshops, panels and talks', text: 'Full recordings and highlights you can share, sell or archive.' },
      { title: 'Performances and community events', text: 'The energy of the room, in photos, video and sound.' },
    ],
    goodToKnow: [
      'Book as early as you can: event dates are reserved once the quote is confirmed.',
      'Share your schedule or run of show, so nothing important is missed.',
      'Coverage is subject to location and scheduling, and quoted after a discovery call.',
    ],
    mediaLabel: 'Event coverage image or video (not yet supplied)',
  },
];

export const getServicePage = (id: ServicePage['id']) => servicePages.find((s) => s.id === id)!;
