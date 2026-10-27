/**
 * Site navigation and calls to action.
 *
 * Until the Services, About, Portfolio and Contact pages exist, navigation
 * links point to the matching homepage sections so visitors never reach a
 * broken URL. When a page is built, change its href to the page route
 * (e.g. '/services/').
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
 * PLACEHOLDER destination for the three service cards on the homepage.
 * Points to a clearly labelled note under the cards ("Services page coming
 * soon") until the Services page exists. Then change it to the page route,
 * e.g. '/services/' (or per-service anchors such as '/services/#strategy').
 */
export const SERVICES_DETAILS_HREF = '/#services-details';

export const primaryNav: NavItem[] = [
  { label: 'Services', href: '/#services' }, // future: /services/
  { label: 'About', href: '/#about' }, // future: /about/
  { label: 'Portfolio', href: '/#portfolio' }, // future: /portfolio/
  { label: 'Contact', href: DISCOVERY_CALL_HREF }, // future: /contact/
];

/** Primary call to action (label approved by the owner). */
export const primaryCta: NavItem = {
  label: 'Book a Discovery Call',
  href: DISCOVERY_CALL_HREF,
};
