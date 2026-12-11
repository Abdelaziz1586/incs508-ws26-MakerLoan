import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from './app/routes';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './features/auth/LoginPage';
import { CataloguePage } from './features/catalogue/CataloguePage';
import { EquipmentDetailPage } from './features/catalogue/EquipmentDetailPage';
import { LoanDeskPage } from './features/loanDesk/LoanDeskPage';
import { MyLoansPage } from './features/overdue/MyLoansPage';
import { NotificationsPage } from './features/overdue/NotificationsPage';
import { ManagerDashboardPage } from './features/reports/ManagerDashboardPage';
import { UtilizationReportsPage } from './features/reports/UtilizationReportsPage';
import { MyReservationsPage } from './features/reservations/MyReservationsPage';

/**
 * CENTRAL ROUTER
 * All SRS routes are pre-wired here.
 */
export function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path={ROUTES.catalogue} element={<CataloguePage />} />
        <Route path={ROUTES.equipmentDetail} element={<EquipmentDetailPage />} />
        <Route path={ROUTES.reservations} element={<MyReservationsPage />} />
        <Route path={ROUTES.loans} element={<MyLoansPage />} />
        <Route path={ROUTES.notifications} element={<NotificationsPage />} />
        <Route path={ROUTES.loanDesk} element={<LoanDeskPage />} />
        <Route path={ROUTES.managerDashboard} element={<ManagerDashboardPage />} />
        <Route path={ROUTES.utilizationReports} element={<UtilizationReportsPage />} />
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path="*" element={<Navigate to={ROUTES.catalogue} replace />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
