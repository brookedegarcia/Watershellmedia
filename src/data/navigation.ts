/**
 * Site navigation and calls to action.
 *
 * One tab per page: Home (the company) and one tab for each service.
 * Never link to a route that does not exist.
 */
export interface NavItem {
  label: string;
  href: string;
}

/**
 * Destination for every "Book a Discovery Call" button: the inquiry
 * questionnaire, which saves to the Google Sheet and then hands off to the
 * Google Calendar booking page.
 * Service pages add `?service=<id>` so the questionnaire preselects it;
 * social media package buttons add `?package=<id>` as well.
 */
export const DISCOVERY_CALL_HREF = '/discovery-call/';

/** Link to the questionnaire with a service (and optionally a package) preselected. */
export const discoveryCallHref = (service?: string, pkg?: string) => {
  const params = new URLSearchParams();
  if (service) params.set('service', service);
  if (pkg) params.set('package', pkg);
  const query = params.toString();
  return query ? `${DISCOVERY_CALL_HREF}?${query}` : DISCOVERY_CALL_HREF;
};

export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Social Media', href: '/social-media/' },
  { label: 'Photography', href: '/photography/' },
  { label: 'Videography', href: '/videography/' },
  { label: 'Audio', href: '/audio/' },
  { label: 'Events', href: '/events/' },
];

/** Primary call to action (label approved by the owner). */
export const primaryCta: NavItem = {
  label: 'Book a Discovery Call',
  href: DISCOVERY_CALL_HREF,
};
