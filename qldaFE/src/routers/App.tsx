import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import PublicRoute from "@/components/PublicRoute";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Toaster } from "sonner";
import { PATHS } from "@/constants/paths";
import PageLoader from "@/views/pages/PageLoader";
import { PERMISSIONS } from "@/config/permissions";
import UserManagementPage from "@/views/pages/UserManagementPage";

const queryClient = new QueryClient();

const DashboardPage = lazy(() => import("../views/pages/DashboardPage"));
const NotFound = lazy(() => import("../views/pages/NotFound"));
const AuthScreen = lazy(() => import("@/views/login-and-registor/AuthScreen"));
const Disbursement = lazy(() => import("@/views/pages/DisbursementPage"));
const ProjectPhaseTemplatesPage = lazy(() => import("@/views/pages/ProjectPhaseTemplatesPage"));
const ProjectsPage = lazy(() => import("../views/pages/ProjectsPage"));
const TasksPage = lazy(() => import("../views/pages/TasksPage"));
const ReportPage = lazy(() => import("@/views/pages/ReportPage"));
const ProjectCreatePage = lazy(() => import("@/views/pages/ProjectCreatePage"));
const ProjectEditPage = lazy(() => import("@/views/pages/ProjectEditPage"));
const ProjectDetailPage = lazy(() => import("@/views/pages/ProjectDetailPage"));
const TaskDetailPage = lazy(() => import("@/views/pages/TaskDetailPage"));

const UnauthorizedPage = lazy(() => import("@/views/pages/UnauthorizedPage"));


const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster
        richColors
        position="top-center"
        toastOptions={{
          duration: 2000,
        }}
      />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path={PATHS.HOME} element={<Navigate to={PATHS.DASHBOARD} replace />} />
          <Route path={PATHS.AUTH} element={<PublicRoute><AuthScreen /></PublicRoute>} />
          <Route path={PATHS.UNAUTHORIZED} element={<UnauthorizedPage />} />

          <Route element={<AppLayout />}>
            <Route
              path={PATHS.DASHBOARD}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.DASHBOARD_VIEW}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={PATHS.PROJECTS}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.PROJECT_VIEW}>
                  <ProjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={PATHS.PROJECT_DETAIL}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.PROJECT_VIEW}>
                  <ProjectDetailPage />
                </ProtectedRoute>
              }
            />

            <Route
              path={PATHS.TASK_DETAIL}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.TASK_VIEW}>
                  <TaskDetailPage />
                </ProtectedRoute>
              }
            />

            <Route
              path={PATHS.DISBURSEMENT}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.DISBURSEMENT_VIEW}>
                  <Disbursement />
                </ProtectedRoute>
              }
            />
            <Route
              path={PATHS.TASKS}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.TASK_VIEW}>
                  <TasksPage />
                </ProtectedRoute>
              }
            />


            {/* --- CÁC ROUTE YÊU CẦU QUYỀN CAO HƠN --- */}
            <Route
              path={PATHS.PROJECT_NEW}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.PROJECT_CREATE}>
                  <ProjectCreatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path={PATHS.PROJECT_EDIT}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.PROJECT_EDIT}>
                  <ProjectEditPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={PATHS.PHASES}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.PHASE_TEMPLATE_MANAGE}>
                  <ProjectPhaseTemplatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={PATHS.REPORTS}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.REPORT_VIEW}>
                  <ReportPage />
                </ProtectedRoute>
              }
            />


            <Route
              path={PATHS.MANAGERMENT_USERS}
              element={
                <ProtectedRoute requiredPermission={PERMISSIONS.MANAGEMENT_USERS_ACTION}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />

          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

    </TooltipProvider>
  </QueryClientProvider>
);

export default App;