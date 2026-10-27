/**
 * Service packages and add-ons: the owner's current working scope.
 *
 * Every name, price, description and inclusion here was supplied by the
 * owner. Do not add services, prices or deliverables. Unpriced add-ons stay
 * unpriced ("Quoted on request") until the owner supplies a price.
 *
 * Higher tiers build on lower tiers: each package's first item is
 * "Everything in <previous package>, plus:". Items a package already gets
 * through that line are not repeated. Wording is concise per the owner;
 * operational details (first-hour engagement window, guiding prospects
 * toward booking, escalating complex sales questions) are explained on
 * the discovery call rather than listed. Scope is otherwise unchanged.
 */

export interface ServicePackage {
  id: string;
  name: string;
  /** Monthly price in US dollars. */
  price: number;
  /** True when the price is a starting price ("Starting at"). */
  startingAt: boolean;
  /** Who the package is for. */
  audience: string;
  /** Included items, in the owner's order. */
  included: string[];
  /** Meaningful differences shown as "Not included" (derived from the scope). */
  notIncluded: string[];
  /** Responsibility or add-on note shown under the list. */
  note?: string;
  /** Restrained visual emphasis (Full Service only). */
  emphasis?: boolean;
}

export const packages: ServicePackage[] = [
  {
    id: 'content-blueprint',
    name: 'Content Blueprint',
    price: 500,
    startingAt: false,
    audience: 'Strategy and planning for businesses that create and publish their own content.',
    included: [
      'Initial social media audit',
      'Monthly social media strategy',
      'Monthly content calendar',
      'Post ideas, concepts, and hooks',
      'Captions',
      'Creative direction',
      'Scripts and content outlines, as needed',
      'Shot suggestions and recording examples',
      'Monthly review call',
    ],
    notIncluded: ['Publishing and scheduling', 'Community management'],
    note: 'You create, edit, and publish the content.',
  },
  {
    id: 'content-studio',
    name: 'Content Studio',
    price: 1000,
    startingAt: true,
    audience: 'For businesses that need content editing and publishing handled for them.',
    included: [
      'Everything in Content Blueprint, plus:',
      'Video and content editing',
      'Publishing and scheduling: 3 posts/week per platform',
      'Instagram and Facebook',
      'Recording guidance',
    ],
    notIncluded: ['On-site filming', 'Community management'],
    note: 'You record and supply the footage.',
  },
  {
    id: 'content-production',
    name: 'Content Production',
    price: 1800,
    startingAt: true,
    audience: 'For businesses that want professional content filmed, edited, and published.',
    included: [
      'Everything in Content Studio, plus:',
      'Monthly on-site filming session (half-day)',
      'Video content creation',
      'Editing and publishing of filmed content',
    ],
    notIncluded: ['Community management'],
    note: 'Extra filming sessions: paid add-on.',
  },
  {
    id: 'full-service',
    name: 'Full Service',
    price: 2500,
    startingAt: true,
    audience: 'For businesses that want their social media content and community managed.',
    included: [
      'Everything in Content Production, plus:',
      'Daily community management',
      'Comment and DM responses',
      'External account engagement',
      'Monthly event coverage (1 session, up to 2 hours, subject to location and scheduling)',
    ],
    notIncluded: [],
    note: 'Extra event coverage: paid add-on.',
    emphasis: true,
  },
];

export interface AddOn {
  name: string;
  /** Display price, or the owner's wording for unpriced items. */
  price: string;
}

/** Add-ons with known prices (per month, on top of a package). */
export const pricedAddOns: AddOn[] = [
  { name: 'Repurpose content for TikTok and LinkedIn', price: '+$250/month' },
  { name: 'Create platform-specific content for TikTok and LinkedIn', price: '+$400/month' },
  { name: 'Upgrade to five posts per week on Instagram and Facebook', price: '+$400/month' },
];

/** Add-ons without a published price. Never invent a price for these. */
export const quotedAddOns: AddOn[] = [
  { name: 'Additional filming sessions', price: 'Quoted on request' },
  { name: 'Additional event coverage', price: 'Quoted on request' },
  { name: 'Blogging', price: 'Quoted on request' },
  { name: 'A single additional platform', price: 'Quoted separately' },
  { name: 'More than five posts per week', price: 'Custom quote' },
];

/** Shared rules for the managed packages (Content Studio and above). */
export const packageRules: string[] = [
  'Instagram and Facebook are the standard platforms for managed packages, and cross-posting with appropriate adaptation between them is included.',
  'TikTok and LinkedIn are not included automatically. See the add-ons below.',
  'Standard posting frequency is three posts per week per included platform.',
  'Managed packages include two rounds of minor revisions per piece of content.',
  'Please share feedback within 48 hours to keep production on schedule.',
];

export const formatPrice = (amount: number) => `$${amount.toLocaleString('en-US')}`;
