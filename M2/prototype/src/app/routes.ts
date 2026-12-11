/**
 * CENTRALIZED ROUTE REGISTRY
 * All prototype routes and top-nav items are defined here ahead of time so
 * Youssef and Kareem never need to touch App.tsx or navigation concurrently.
 */

export const ROUTES = {
  catalogue: '/',
  equipmentDetail: '/equipment/:id',
  equipmentDetailPath: (id: string) => `/equipment/${id}`,
  reservations: '/reservations',
  loans: '/loans',
  notifications: '/notifications',
  loanDesk: '/loan-desk',
  safety: '/safety',
  login: '/login',
} as const;

export interface NavItem {
  to: string;
  label: string;
  owner: 'Youssef' | 'Kareem';
  featureTag: string;
}

export const NAV_ITEMS: NavItem[] = [
  { to: ROUTES.catalogue, label: 'Catalogue', owner: 'Youssef', featureTag: 'F1' },
  { to: ROUTES.reservations, label: 'My Reservations', owner: 'Youssef', featureTag: 'F2' },
  { to: ROUTES.loans, label: 'My Loans', owner: 'Kareem', featureTag: 'F4' },
  { to: ROUTES.notifications, label: 'Notifications', owner: 'Kareem', featureTag: 'F4' },
  { to: ROUTES.loanDesk, label: 'Loan Desk', owner: 'Kareem', featureTag: 'F3' },
  { to: ROUTES.safety, label: 'Safety Clearances', owner: 'Kareem', featureTag: 'F5' },
];
