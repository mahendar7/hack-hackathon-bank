import { createBrowserRouter, Navigate } from "react-router-dom";
import { AUTH_ENABLED } from "./config";
import { Layout } from "../components/Layout";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { NotFoundPage } from "../components/NotFoundPage";
import { LoginPage } from "../features/auth/LoginPage";
import { DashboardPage } from "../features/accounts/DashboardPage";
import { AccountDetailsPage } from "../features/accounts/AccountDetailsPage";
import { BeneficiariesPage } from "../features/beneficiaries/BeneficiariesPage";
import { FundTransferPage } from "../features/transfer/FundTransferPage";
import { ProfilePage } from "../features/profile/ProfilePage";
import { PublicPage } from "../features/public/PublicPage";

const toDashboard = <Navigate to="/app/dashboard" replace />;

export const router = createBrowserRouter([
  {
    path: "/",
    element: AUTH_ENABLED ? (
      <ErrorBoundary>
        <PublicPage />
      </ErrorBoundary>
    ) : (
      toDashboard
    ),
  },
  {
    path: "/dashboard",
    element: (
      <ErrorBoundary>
        <Layout>
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <DashboardPage />
          </ProtectedRoute>
        </Layout>
      </ErrorBoundary>
    ),
  },
  {
    path: "/app",
    element: (
      <ErrorBoundary>
        <Layout />
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "accounts/:id",
        element: (
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <AccountDetailsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "beneficiaries",
        element: (
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <BeneficiariesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "transfer",
        element: (
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <FundTransferPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: "/login",
    element: AUTH_ENABLED ? (
      <ErrorBoundary>
        <LoginPage />
      </ErrorBoundary>
    ) : (
      toDashboard
    ),
  },
  {
    path: "/public",
    element: (
      <ErrorBoundary>
        <PublicPage />
      </ErrorBoundary>
    ),
  },
  {
    path: "*",
    element: (
      <ErrorBoundary>
        <NotFoundPage />
      </ErrorBoundary>
    ),
  },
]);