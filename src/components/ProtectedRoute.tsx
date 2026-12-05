import { useAtomValue } from 'jotai';
import { Navigate } from 'react-router-dom';
import { tokenAtom, userAtom } from '../features/auth/authAtoms';
import type { User } from '../types/index';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: User['role'][];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const token = useAtomValue(tokenAtom);
  const user = useAtomValue(userAtom);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
}
