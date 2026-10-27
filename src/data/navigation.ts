/**
 * Site navigation and calls to action.
 *
 * Pages that exist use their route (Services, the discovery-call
 * questionnaire). Until the About, Portfolio and Contact pages exist, their
 * links point to the matching homepage sections (Contact goes to the
 * questionnaire) so visitors never reach a broken URL. When a page is built,
 * change its href to the page route (e.g. '/about/').
 */
export interface NavItem {
  label: string;
  href: string;
}

/**
 * Destination for every "Book a Discovery Call" button: the inquiry
 * questionnaire, which hands off to the Google Calendar booking page.
 * Package buttons add `?package=<id>` so the questionnaire preselects it.
 */
export const DISCOVERY_CALL_HREF = '/discovery-call/';

/**
 * Destination for the three service cards on the homepage: the package
 * comparison on the Services page.
 */
export const SERVICES_DETAILS_HREF = '/services/#packages';

export const primaryNav: NavItem[] = [
  { label: 'Services', href: '/services/' },
  { label: 'About', href: '/#about' }, // future: /about/
  { label: 'Portfolio', href: '/#portfolio' }, // future: /portfolio/
  { label: 'Contact', href: DISCOVERY_CALL_HREF }, // future: /contact/
];

/** Primary call to action (label approved by the owner). */
export const primaryCta: NavItem = {
  label: 'Book a Discovery Call',
  href: DISCOVERY_CALL_HREF,
};
