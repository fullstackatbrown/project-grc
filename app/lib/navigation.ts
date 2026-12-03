export type NavLink = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export const navigationLinks: NavLink[] = [
  {label: 'Home', href: '/'},
  {label: 'Clients', href: '/clients'},
  {
    label: 'Members',
    href: '/members',
    children: [
      {label: 'Current members', href: '/members'},
      {label: 'Apply', href: '/apply'},
    ],
  },
  {label: 'Insights', href: '/insights'},
  {label: 'Contact Us', href: 'mailto:grcbrown@brown.edu'},
];

export function isActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}
