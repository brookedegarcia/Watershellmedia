/**
 * Site navigation. Page names follow the approved site plan.
 * The routes do not exist yet; they are built in Step 3.
 */
export interface NavItem {
  label: string;
  href: string;
}

export const primaryNav: NavItem[] = [
  { label: 'Services', href: '/services/' },
  { label: 'About', href: '/about/' },
  { label: 'Portfolio', href: '/portfolio/' },
  { label: 'Contact', href: '/contact/' },
];

/**
 * Primary call to action. The questionnaire leads into booking a discovery
 * call (approved plan). The label is provisional until the owner confirms it.
 */
export const primaryCta: NavItem = {
  label: 'Book a discovery call',
  href: '/contact/',
};
