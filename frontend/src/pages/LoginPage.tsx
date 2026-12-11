import { type FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/authApi.ts';
import { Alert } from '../components/Alert.tsx';
import { Button } from '../components/Button.tsx';
import { FormInput } from '../components/FormInput.tsx';
import { LoadingSpinner } from '../components/LoadingSpinner.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface LoginLocationState {
  from?: string;
  registrationSuccess?: string;
}

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as LoginLocationState | null) ?? null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setServerError(null);
    clearSessionMessage();

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim(),
        password,
      });
      const destination =
        locationState?.from && locationState.from !== '/login' ? locationState.from : '/dashboard';
      navigate(destination, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError('Unable to sign in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sign In</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your Travel Booking System account.
          </p>
        </div>

        {locationState?.registrationSuccess && !serverError && !sessionMessage && (
          <div className="mb-5">
            <Alert variant="success">{locationState.registrationSuccess}</Alert>
          </div>
        )}

        {(serverError || sessionMessage) && (
          <div className="mb-5">
            <Alert variant="error">{serverError ?? sessionMessage}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormInput
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            disabled={isSubmitting}
          />

          <FormInput
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            enablePasswordToggle
            disabled={isSubmitting}
          />

          <Button type="submit" isLoading={isSubmitting} className="w-full">
            {isSubmitting ? <LoadingSpinner label="Signing in..." /> : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-900">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
