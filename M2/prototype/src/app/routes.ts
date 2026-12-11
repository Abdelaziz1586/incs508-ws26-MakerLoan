import type { UserRole } from '../types/domain';

/**
 * CENTRALIZED ROUTE REGISTRY
 * All prototype routes and top-nav items are defined here.
 */

export const ROUTES = {
  catalogue: '/',
  equipmentDetail: '/equipment/:id',
  equipmentDetailPath: (id: string) => `/equipment/${id}`,
  reservations: '/reservations',
  loans: '/loans',
  notifications: '/notifications',
  loanDesk: '/loan-desk',
  managerDashboard: '/manager',
  utilizationReports: '/reports',
  login: '/login',
} as const;

export interface NavItem {
  to: string;
  label: string;
  owner: 'Youssef' | 'Kareem' | 'M2 Team';
  featureTag: string;
  /** SRS R20: When specified, only users with one of these roles see this nav link */
  allowedRoles?: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  { to: ROUTES.catalogue, label: 'Catalogue', owner: 'Youssef', featureTag: 'F1' },
  { to: ROUTES.reservations, label: 'My Reservations', owner: 'Youssef', featureTag: 'F2' },
  { to: ROUTES.loans, label: 'My Loans', owner: 'Kareem', featureTag: 'F4' },
  { to: ROUTES.notifications, label: 'Notifications', owner: 'Kareem', featureTag: 'F4' },
  { to: ROUTES.loanDesk, label: 'Loan Desk', owner: 'Kareem', featureTag: 'F3' },
  {
    to: ROUTES.managerDashboard,
    label: 'Manager Dashboard',
    owner: 'M2 Team',
    featureTag: 'F6',
    allowedRoles: ['makerspace_manager', 'finance_staff'],
  },
  {
    to: ROUTES.utilizationReports,
    label: 'Utilization Reports',
    owner: 'M2 Team',
    featureTag: 'F6',
    allowedRoles: ['makerspace_manager', 'finance_staff'],
  },
];
