import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AuthCard } from '../../components/AuthCard';
import { Alert } from '../../components/ui/Alert';
import { TextField } from '../../components/ui/TextField';
import { buttonStyles, linkStyles } from '../../components/ui/styles';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.email('Invalid email address'),
    customerId: z.string().min(1, 'Customer ID is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    consentToDataUsage: z.boolean().refine((v) => v === true, {
      message: 'You must consent to data usage',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterFormInputs = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
    defaultValues: { consentToDataUsage: false },
  });

  const onSubmit: SubmitHandler<RegisterFormInputs> = async (data) => {
    try {
      setError(null);
      // TODO: Implement registration API call
      console.log('Register attempt for customer:', data.customerId);
      // navigate('/login');
    } catch {
      setError('Registration failed. Please try again.');
    }
  };

  return (
    <AuthCard title="Create Account">
      <div className="space-y-4">
        {error && <Alert severity="error">{error}</Alert>}

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <TextField
            label="Full Name"
            placeholder="Enter your full name"
            autoComplete="name"
            {...register('name')}
            error={errors.name?.message}
          />
          <TextField
            label="Email"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            {...register('email')}
            error={errors.email?.message}
          />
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
            autoComplete="new-password"
            {...register('password')}
            error={errors.password?.message}
          />
          <TextField
            label="Confirm Password"
            type="password"
            placeholder="Confirm your password"
            autoComplete="new-password"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />

          <div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-brand-600"
                {...register('consentToDataUsage')}
              />
              I consent to data usage for banking services
            </label>
            {errors.consentToDataUsage && (
              <p className="mt-1 text-xs text-red-600">{errors.consentToDataUsage.message}</p>
            )}
          </div>

          <button type="submit" className={`${buttonStyles.primary} w-full`}>
            Register
          </button>
        </form>

        <p className="text-center text-sm">
          Already have an account?{' '}
          <Link to="/login" className={linkStyles}>
            Login here
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
