import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppBarComponent from './components/Appbar';
import AdminLayout from './components/admin/AdminLayout';
import LoginPage from './components/pages/LoginPage';
import RegisterPage from './components/pages/RegisterPage';
import MaintenanceGate from './components/common/MaintenanceGate';
import MaintenanceNoticeListener from './components/common/MaintenanceNoticeListener';
import SystemUpdateListener from './components/common/SystemUpdateListener';
import AdminAssignmentNotificationListener from './components/common/AdminAssignmentNotificationListener';
import {
  hasPermission,
  getFirstAllowedPath,
  canAccessAdminArea,
  getAdminPathForPermission,
} from './utils/permissions';

/** Lazy pages — giảm JS tải lần đầu; UI trang không đổi */
const MainWorkersPage = lazy(() => import('./components/pages/MainWorkersPage'));
const SupervisorsPage = lazy(() => import('./components/pages/SupervisorsPage'));
const CarsTodayPage = lazy(() => import('./components/pages/Home'));
const AddCarPage = lazy(() => import('./components/pages/AddCar'));
const ManageCarsPage = lazy(() => import('./components/pages/ManageCars'));
const AvailableWorkersPage = lazy(() => import('./components/pages/AvailableWorkersPage'));
const LocationManager = lazy(() => import('./components/pages/LocationManager'));
const InsurancePage = lazy(() => import('./components/pages/InsurancePage'));
const WokerAssignment = lazy(() => import('./components/pages/WokerAssignment'));
const RepairHistoryPage = lazy(() => import('./components/pages/RepairHistoryPage'));
const WorkerRevenueChart = lazy(() => import('./components/pages/WorkerRevenueChart'));
const AdminDashboardPage = lazy(() => import('./components/pages/AdminDashboardPage'));
const WeeklyPraiseForm = lazy(() => import('./components/pages/WeeklyPraiseForm'));
const WeeklyWarningForm = lazy(() => import('./components/pages/WeeklyWarningForm'));
const TeamManagement = lazy(() => import('./components/pages/TeamManagement'));
const WorkerGroupManagement = lazy(() => import('./components/pages/WorkerGroupManagement'));
const UserManagement = lazy(() => import('./components/pages/UserManagement'));
const AccountPermissionsPage = lazy(() => import('./components/pages/AccountPermissionsPage'));
const OperationHistoryPage = lazy(() => import('./components/pages/OperationHistoryPage'));
const PayrollPage = lazy(() => import('./components/pages/PayrollPage'));
const QrLabelPage = lazy(() => import('./components/pages/QrLabelPage'));
const SystemSettingsPage = lazy(() => import('./components/pages/SystemSettingsPage'));
const UploadImageByQr = lazy(() => import('./components/pages/UploadImageByQr'));

const RouteFallback = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
    <CircularProgress size={32} />
  </Box>
);

const withSuspense = (node) => (
  <Suspense fallback={<RouteFallback />}>{node}</Suspense>
);

const RequireAuth = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

const PermissionRoute = ({ permission, children }) => {
  const { user } = useAuth();

  if (!user || !hasPermission(user, permission)) {
    return <Navigate to={getFirstAllowedPath(user)} replace />;
  }

  return children;
};

const AdminOnlyRoute = ({ children }) => {
  const { user } = useAuth();

  if (!canAccessAdminArea(user)) {
    return <Navigate to={getFirstAllowedPath(user)} replace />;
  }

  return children;
};

/** Admin mở URL cũ → chuyển sang /admin/... ; giám sát giữ page trên app chính. */
const PreferAdminPath = ({ permission, children }) => {
  const { user } = useAuth();
  const adminPath = getAdminPathForPermission(permission);

  if (canAccessAdminArea(user) && adminPath) {
    return <Navigate to={adminPath} replace />;
  }

  return children;
};

const AppShell = () => (
  <>
    <AppBarComponent />
    <MaintenanceNoticeListener />
    <Box component="main">
      <Outlet />
    </Box>
  </>
);

/** Trang tải ảnh công khai: có AppBar khi đã đăng nhập, không thì chỉ nội dung trang. */
const PublicUploadShell = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return withSuspense(<UploadImageByQr />);
  }

  return (
    <>
      <AppBarComponent />
      <MaintenanceNoticeListener />
      <Box component="main">
        {withSuspense(<UploadImageByQr />)}
      </Box>
    </>
  );
};

const AdminShell = () => (
  <AdminOnlyRoute>
    <AdminLayout />
  </AdminOnlyRoute>
);

const DefaultRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={getFirstAllowedPath(user)} replace />;
};

const AppLayout = () => (
  <Routes>
    <Route element={<AppShell />}>
      <Route path="/" element={<DefaultRedirect />} />
      <Route path="/cars" element={withSuspense(<PermissionRoute permission="cars.today"><CarsTodayPage /></PermissionRoute>)} />
      <Route path="/cars/add" element={withSuspense(<PermissionRoute permission="cars.add"><AddCarPage /></PermissionRoute>)} />
      <Route path="/cars/manage" element={withSuspense(<PermissionRoute permission="cars.manage"><ManageCarsPage /></PermissionRoute>)} />
      <Route path="/workers/available" element={withSuspense(<PermissionRoute permission="workers.available"><AvailableWorkersPage /></PermissionRoute>)} />
      <Route path="/workers/revenue-chart" element={withSuspense(<PermissionRoute permission="reports.revenue"><WorkerRevenueChart /></PermissionRoute>)} />
      <Route path="/workers/weekly-praise" element={withSuspense(<PermissionRoute permission="reports.praise"><WeeklyPraiseForm /></PermissionRoute>)} />
      <Route path="/workers/weekly-warning" element={withSuspense(<PermissionRoute permission="reports.warning"><WeeklyWarningForm /></PermissionRoute>)} />
      <Route path="/woker" element={withSuspense(<PermissionRoute permission="workers.woker"><WokerAssignment /></PermissionRoute>)} />
      <Route path="/repair-history" element={withSuspense(<PermissionRoute permission="workers.repair-history"><RepairHistoryPage /></PermissionRoute>)} />

      <Route
        path="/workers/main"
        element={withSuspense(
          <PermissionRoute permission="workers.main">
            <PreferAdminPath permission="workers.main">
              <MainWorkersPage />
            </PreferAdminPath>
          </PermissionRoute>
        )}
      />
      <Route
        path="/teams"
        element={withSuspense(
          <PermissionRoute permission="teams.manage">
            <PreferAdminPath permission="teams.manage">
              <TeamManagement />
            </PreferAdminPath>
          </PermissionRoute>
        )}
      />
      <Route
        path="/worker-groups"
        element={withSuspense(
          <PermissionRoute permission="worker-groups.manage">
            <PreferAdminPath permission="worker-groups.manage">
              <WorkerGroupManagement />
            </PreferAdminPath>
          </PermissionRoute>
        )}
      />
      <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/system" element={<Navigate to="/admin" replace />} />
      <Route path="/locations" element={<Navigate to="/admin/locations" replace />} />
      <Route path="/insurance" element={<Navigate to="/admin/insurance" replace />} />
      <Route path="/supervisors" element={<Navigate to="/admin/supervisors" replace />} />
      <Route path="/users" element={<Navigate to="/admin/users" replace />} />
      <Route path="/account-permissions" element={<Navigate to="/admin/account-permissions" replace />} />
      <Route path="/audit-logs" element={<Navigate to="/admin/audit-logs" replace />} />
      <Route path="/settings" element={<Navigate to="/admin/settings" replace />} />
      <Route path="/payroll" element={<Navigate to="/admin/payroll" replace />} />
      <Route path="/qr-labels" element={<Navigate to="/admin/qr-labels" replace />} />

      <Route path="*" element={<DefaultRedirect />} />
    </Route>
  </Routes>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <MaintenanceGate>
          <SystemUpdateListener />
          <AdminAssignmentNotificationListener />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            {/* Công khai: ai cũng tải/xem ảnh xe theo QR hoặc số TT */}
            <Route path="/upload-image" element={<PublicUploadShell />} />
            <Route
              path="/admin"
              element={(
                <RequireAuth>
                  <AdminShell />
                </RequireAuth>
              )}
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={withSuspense(<PermissionRoute permission="reports.dashboard"><AdminDashboardPage /></PermissionRoute>)} />
              <Route path="workers" element={withSuspense(<PermissionRoute permission="workers.main"><MainWorkersPage /></PermissionRoute>)} />
              <Route path="teams" element={withSuspense(<PermissionRoute permission="teams.manage"><TeamManagement /></PermissionRoute>)} />
              <Route path="worker-groups" element={withSuspense(<PermissionRoute permission="worker-groups.manage"><WorkerGroupManagement /></PermissionRoute>)} />
              <Route path="locations" element={withSuspense(<PermissionRoute permission="system.locations"><LocationManager /></PermissionRoute>)} />
              <Route path="insurance" element={withSuspense(<PermissionRoute permission="system.insurance"><InsurancePage /></PermissionRoute>)} />
              <Route path="supervisors" element={withSuspense(<PermissionRoute permission="system.supervisors"><SupervisorsPage /></PermissionRoute>)} />
              <Route path="users" element={withSuspense(<PermissionRoute permission="system.users"><UserManagement /></PermissionRoute>)} />
              <Route path="account-permissions" element={withSuspense(<PermissionRoute permission="system.permissions"><AccountPermissionsPage /></PermissionRoute>)} />
              <Route path="audit-logs" element={withSuspense(<PermissionRoute permission="system.audit-logs"><OperationHistoryPage /></PermissionRoute>)} />
              <Route path="settings" element={withSuspense(<PermissionRoute permission="system.settings"><SystemSettingsPage /></PermissionRoute>)} />
              <Route path="payroll" element={withSuspense(<PermissionRoute permission="payroll.manage"><PayrollPage /></PermissionRoute>)} />
              <Route path="qr-labels" element={withSuspense(<PermissionRoute permission="labels.qr"><QrLabelPage /></PermissionRoute>)} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
            <Route
              path="/*"
              element={(
                <RequireAuth>
                  <AppLayout />
                </RequireAuth>
              )}
            />
          </Routes>
        </MaintenanceGate>
      </Router>
    </AuthProvider>
  );
}

export default App;
