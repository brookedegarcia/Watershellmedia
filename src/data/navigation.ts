/**
 * Site navigation and calls to action.
 *
 * Pages that exist use their route (Services). Until the About, Portfolio
 * and Contact pages exist, their links point to the matching homepage
 * sections so visitors never reach a broken URL. When a page is built,
 * change its href to the page route (e.g. '/about/').
 */
export interface NavItem {
  label: string;
  href: string;
}

/**
 * PLACEHOLDER destination for every "Book a Discovery Call" button.
 * Points to the final call-to-action section on the homepage until the
 * inquiry questionnaire and booking flow are built (Step 4). Change it here
 * and every CTA on the site follows.
 */
export const DISCOVERY_CALL_HREF = '/#book-a-call';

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
