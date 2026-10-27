/**
 * Service packages and add-ons: the owner's current working scope.
 *
 * Every name, price, description and inclusion here was supplied by the
 * owner. Do not add services, prices or deliverables. Unpriced add-ons stay
 * unpriced ("Quoted on request") until the owner supplies a price.
 *
 * Higher tiers build on lower tiers: each package's first item is
 * "Everything in <previous package>".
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
    audience:
      'For businesses that want a clear strategy and content plan but prefer to create and publish content themselves.',
    included: [
      'Initial social media audit',
      'Monthly content strategy and plan',
      'Monthly content calendar',
      'Post concepts, hooks, and creative direction',
      'Script or content outlines where appropriate',
      'Caption writing',
      'Shot suggestions and recording examples',
      'Monthly review call to discuss performance and next steps',
    ],
    notIncluded: ['Publishing and scheduling', 'Community management'],
    note: 'You record, edit, and publish the content.',
  },
  {
    id: 'content-studio',
    name: 'Content Studio',
    price: 1000,
    startingAt: true,
    audience:
      'For businesses that can provide footage but want professional editing and publishing handled.',
    included: [
      'Everything in Content Blueprint',
      'Client-provided footage',
      'Recording guidance and examples',
      'Video and content editing',
      'Captions and post preparation',
      'Publishing and scheduling',
      'Three posts per week per included platform',
      'Instagram and Facebook',
      'Monthly review call',
    ],
    notIncluded: ['On-site filming', 'Community management'],
    note: 'You are responsible for recording and supplying footage.',
  },
  {
    id: 'content-production',
    name: 'Content Production',
    price: 1800,
    startingAt: true,
    audience:
      'For businesses that want Watershell Media to create the footage as well as manage the content production process.',
    included: [
      'Everything in Content Studio',
      'One half-day on-site filming session per month',
      'Professional content capture',
      'Editing and preparation of captured footage',
      'Publishing and scheduling',
      'Three posts per week per included platform',
      'Instagram and Facebook',
      'Monthly review call',
    ],
    notIncluded: ['Community management'],
    note: 'Additional filming sessions are available as a paid add-on.',
  },
  {
    id: 'full-service',
    name: 'Full Service',
    price: 2500,
    startingAt: true,
    audience:
      'For businesses that want their social media managed from content creation through day-to-day audience engagement.',
    included: [
      'Everything in Content Production',
      'Community management',
      'Daily account check-in',
      'Dedicated engagement window during the first hour after each post',
      'Responding to comments and direct messages',
      'Guiding interested prospects toward booking or the appropriate next step',
      'Escalating complex sales questions to the business owner',
      'Proactive engagement with relevant accounts',
      'One special event coverage session of up to two hours per month, subject to location and scheduling',
      'Monthly review call',
    ],
    notIncluded: [],
    note: 'Additional event coverage is available as a paid add-on.',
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
