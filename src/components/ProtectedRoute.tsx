import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress, Alert, Container, Button } from '@mui/material';
import {
  checkAuthToken,
  getCachedUser,
  type SessionUser,
  type UserRole,
} from '../services/jwtSession';
import { AUTH_ENABLED } from '../app/config';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute(props: ProtectedRouteProps) {
  // The login check is skipped entirely while authentication is switched off.
  return AUTH_ENABLED ? <SessionGuard {...props} /> : <>{props.children}</>;
}

function SessionGuard({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const location = useLocation();
  const [status, setStatus] = useState<
    'loading' | 'authorized' | 'unauthorized' | 'forbidden'
  >('loading');
  const [user, setUser] = useState<SessionUser | null>(() => getCachedUser());

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const result = await checkAuthToken();
        if (!active) return;

        if (!result.valid || !result.user) {
          setStatus('unauthorized');
          return;
        }

        setUser(result.user);

        if (allowedRoles && !allowedRoles.includes(result.user.role)) {
          setStatus('forbidden');
          return;
        }

        setStatus('authorized');
      } catch {
        if (!active) return;
        const cached = getCachedUser();
        if (!cached) {
          setStatus('unauthorized');
          return;
        }
        if (allowedRoles && !allowedRoles.includes(cached.role)) {
          setStatus('forbidden');
          return;
        }
        setStatus('authorized');
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [allowedRoles, location.pathname]);

  if (status === 'loading') {
    return (
      <Box
        sx={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (status === 'unauthorized') {
    return <Navigate to="/login?expired=1" replace state={{ from: location }} />;
  }

  if (status === 'forbidden') {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Access denied: your role ({user?.role ?? 'unknown'}) does not have
          permission to view this page.
        </Alert>
        <Button variant="contained" href="/dashboard">
          Go to Dashboard
        </Button>
      </Container>
    );
  }

  return <>{children}</>;
}