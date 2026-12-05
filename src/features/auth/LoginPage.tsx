import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AppBar,
  Toolbar,
  Box,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  Alert,
  Link,
  InputAdornment,
  IconButton,
  Stack,
  CircularProgress,
} from '@mui/material';
import {
  AccountBalance as BankIcon,
  Person as PersonIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { loginWithJsonServer } from './../../services/authApi';
import { clearJwtSession } from './../../services/jwtSession';

const BRAND = {
  navy: '#0B3B75',
  navyHover: '#082C58',
  bgCanvas: '#EBF2FA',
  border: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
};

const loginSchema = z.object({
  customerId: z
    .string()
    .trim()
    .min(1, 'Customer ID is required')
    .min(4, 'Customer ID must be at least 4 characters')
    .max(20, 'Customer ID must not exceed 20 characters')
    .regex(
      /^[A-Za-z0-9]+$/,
      'Customer ID must contain only letters and numbers (e.g., CUST001)'
    ),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters')
    .refine((val) => val.trim().length > 0, 'Password cannot be only spaces'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const isExpired = searchParams.get('expired') === '1';

  useEffect(() => {
    if (isExpired) {
      clearJwtSession();
    }
  }, [isExpired]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      customerId: '',
      password: '',
    },
  });

  const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
    try {
      setError(null);
      const { user, token } = await loginWithJsonServer(
        data.customerId,
        data.password
      );

      // Token is stored in localStorage via createJwtForUser; attach as Bearer token for API calls
      if (token) {
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid Customer ID and/or Password. Please try again.'
      );
    }
  };

  const handleCancel = () => {
    reset();
    setError(null);
    navigate('/');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background:
          'radial-gradient(circle at 20% 25%, #DCE8F8 0%, #EBF2FA 45%, #F4F7FB 100%)',
      }}
    >
      {/* Top Navy Header Bar */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: BRAND.navy,
          borderBottom: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <Toolbar sx={{ minHeight: 60, px: { xs: 2, sm: 3 } }}>
          <Box
            onClick={() => navigate('/')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              cursor: 'pointer',
            }}
          >
            <BankIcon sx={{ fontSize: 26, color: '#FFFFFF' }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: '#FFFFFF',
                letterSpacing: '-0.01em',
                fontSize: '1.15rem',
              }}
            >
              My Bank
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Centered Login Card */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          py: 4,
        }}
      >
        <Card
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 420,
            borderRadius: 3.5,
            bgcolor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            boxShadow: '0 16px 40px rgba(11, 59, 117, 0.08)',
          }}
        >
          <CardContent sx={{ p: { xs: 3.5, sm: 4.5 } }}>
            {/* Bank Emblem & Title */}
            <Box sx={{ textAlign: 'center', mb: 3.5 }}>
              <BankIcon
                sx={{
                  fontSize: 48,
                  color: BRAND.navy,
                  mb: 0.75,
                }}
              />
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: BRAND.navy,
                  fontSize: '1.85rem',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                }}
              >
                My Bank
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: BRAND.textSecondary,
                  fontWeight: 500,
                  mt: 0.5,
                }}
              >
                Simple. Secure. Banking.
              </Typography>
            </Box>

            {isExpired && (
              <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
                Your session has expired. Please log in again.
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <TextField
                fullWidth
                placeholder="Customer ID (e.g., CUST001)"
                aria-label="Customer ID"
                margin="dense"
                autoComplete="username"
                {...register('customerId')}
                error={!!errors.customerId}
                helperText={errors.customerId?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: '#64748B', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: 1.5,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    bgcolor: '#FFFFFF',
                    '& fieldset': { borderColor: BRAND.border },
                    '&:hover fieldset': { borderColor: BRAND.navy },
                    '&.Mui-focused fieldset': { borderColor: BRAND.navy },
                  },
                }}
              />

              <TextField
                fullWidth
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                aria-label="Password"
                margin="dense"
                autoComplete="current-password"
                {...register('password')}
                error={!!errors.password}
                helperText={errors.password?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: '#64748B', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? (
                          <VisibilityOff sx={{ color: '#64748B', fontSize: 20 }} />
                        ) : (
                          <Visibility sx={{ color: '#64748B', fontSize: 20 }} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: 2.5,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    bgcolor: '#FFFFFF',
                    '& fieldset': { borderColor: BRAND.border },
                    '&:hover fieldset': { borderColor: BRAND.navy },
                    '&.Mui-focused fieldset': { borderColor: BRAND.navy },
                  },
                }}
              />

              <Stack spacing={1.5}>
                <Button
                  fullWidth
                  variant="contained"
                  type="submit"
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : null
                  }
                  sx={{
                    bgcolor: BRAND.navy,
                    color: '#FFFFFF',
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    py: 1.2,
                    borderRadius: 2,
                    boxShadow: 'none',
                    '&:hover': {
                      bgcolor: BRAND.navyHover,
                      boxShadow: 'none',
                    },
                  }}
                >
                  {isSubmitting ? 'Signing in...' : 'Login'}
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  type="button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  sx={{
                    color: BRAND.navy,
                    borderColor: BRAND.navy,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    py: 1.15,
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: BRAND.navyHover,
                      bgcolor: '#EFF6FF',
                    },
                  }}
                >
                  Cancel
                </Button>
              </Stack>
            </form>

            <Typography
              variant="body2"
              sx={{
                textAlign: 'center',
                mt: 3,
                color: BRAND.textSecondary,
              }}
            >
              Don&apos;t have an account?{' '}
              <Link
                onClick={() => navigate('/register')}
                underline="hover"
                sx={{
                  cursor: 'pointer',
                  color: BRAND.navy,
                  fontWeight: 600,
                }}
              >
                Register here
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}