import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  Alert,
  Link,
} from '@mui/material';

const loginSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const isExpired = searchParams.get('expired') === '1';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
    try {
      setError(null);
      // TODO: Implement login API call
      console.log('Login attempt:', data);
      // navigate('/dashboard');
    } catch {
      setError('Login failed. Please try again.');
    }
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <Card sx={{ width: '100%', boxShadow: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" sx={{ mb: 3, textAlign: 'center' }}>
              My Bank Login
            </Typography>

            {isExpired && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Your session has expired. Please log in again.
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)}>
              <TextField
                fullWidth
                label="Customer ID"
                placeholder="Enter your customer ID"
                margin="normal"
                {...register('customerId')}
                error={!!errors.customerId}
                helperText={errors.customerId?.message}
              />

              <TextField
                fullWidth
                label="Password"
                type="password"
                placeholder="Enter your password"
                margin="normal"
                {...register('password')}
                error={!!errors.password}
                helperText={errors.password?.message}
              />

              <Button
                fullWidth
                variant="contained"
                type="submit"
                sx={{ mt: 3, mb: 2 }}
              >
                Login
              </Button>
            </form>

            <Typography variant="body2" sx={{ textAlign: 'center', mt: 2 }}>
              Don't have an account?{' '}
              <Link
                onClick={() => navigate('/register')}
                sx={{ cursor: 'pointer' }}
              >
                Register here
              </Link>
            </Typography>

            <Typography variant="body2" sx={{ textAlign: 'center', mt: 1 }}>
              <Link
                onClick={() => navigate('/')}
                sx={{ cursor: 'pointer' }}
              >
                Back to home
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}
