import { createBrowserRouter, Navigate } from "react-router-dom";
import { AUTH_ENABLED } from "./config";
import { Layout } from "../components/Layout";
// TODO: Re-enable once authentication is ready.
// import { ProtectedRoute } from "../components/ProtectedRoute";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { NotFoundPage } from "../components/NotFoundPage";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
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
          // <ProtectedRoute>
          <DashboardPage />
          // </ProtectedRoute>
        ),
      },
      {
        path: "dashboard",
        element: (
          // <ProtectedRoute>
          <DashboardPage />
          // </ProtectedRoute>
        ),
      },
      {
        path: "accounts/:id",
        element: (
          // <ProtectedRoute>
          <AccountDetailsPage />
          // </ProtectedRoute>
        ),
      },
      {
        path: "beneficiaries",
        element: (
          // <ProtectedRoute>
          <BeneficiariesPage />
          // </ProtectedRoute>
        ),
      },
      {
        path: "transfer",
        element: (
          // <ProtectedRoute>
          <FundTransferPage />
          // </ProtectedRoute>
        ),
      },
      {
        path: "profile",
        element: (
          // <ProtectedRoute>
          <ProfilePage />
          // </ProtectedRoute>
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
    path: "/register",
    element: AUTH_ENABLED ? (
      <ErrorBoundary>
        <RegisterPage />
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
