import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AuthCard } from '../../components/AuthCard';
import { Alert } from '../../components/ui/Alert';
import { TextField } from '../../components/ui/TextField';
import { buttonStyles, linkStyles } from '../../components/ui/styles';

const loginSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export function LoginPage() {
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
      console.log('Login attempt for customer:', data.customerId);
      // navigate('/app/dashboard');
    } catch {
      setError('Login failed. Please try again.');
    }
  };

  return (
    <AuthCard title="My Bank Login">
      <div className="space-y-4">
        {isExpired && (
          <Alert severity="warning">Your session has expired. Please log in again.</Alert>
        )}
        {error && <Alert severity="error">{error}</Alert>}

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <TextField
            label="Customer ID"
            placeholder="Enter your customer ID"
            autoComplete="username"
            {...register('customerId')}
            error={errors.customerId?.message}
          />
          <TextField
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            {...register('password')}
            error={errors.password?.message}
          />
          <button type="submit" className={`${buttonStyles.primary} w-full`}>
            Login
          </button>
        </form>

        <p className="text-center text-sm">
          Don't have an account?{' '}
          <Link to="/register" className={linkStyles}>
            Register here
          </Link>
        </p>
        <p className="text-center text-sm">
          <Link to="/" className={linkStyles}>
            Back to home
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
