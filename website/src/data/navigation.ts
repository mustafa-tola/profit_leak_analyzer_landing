export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
  { label: 'Product', href: '#capabilities' },
  { label: 'Industries', href: '#industries' },
  { label: 'Pricing', href: '#pricing' },
];

export const footerLinks: NavLink[] = [
  ...navLinks.map(link => link.href === '#industries' ? { ...link, href: '/industries' } : link),
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Sample report', href: '/demo' },
  { label: 'Request a demo', href: '#request-demo' },
];
