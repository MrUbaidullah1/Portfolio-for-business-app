import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isValidEmail } from '../utils/format';

export function LoginPage() {
  const { signIn, signInDemo } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/app';

  const [email, setEmail] = useState('demo@bizflow.example');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Enter any demo passphrase of at least 6 characters (not stored).');
      return;
    }
    setError('');
    signIn(email);
    toast('Signed in to BizFlow demo workspace', 'success');
    navigate(from, { replace: true });
  };

  const handleDemoAccess = () => {
    signInDemo();
    toast('Exploring Savannah Retail & Supply demo store', 'info');
    navigate(from, { replace: true });
  };

  return (
    <AuthLayout
      title="Sign in to BizFlow"
      subtitle="Explore the full POS and business analytics workspace with isolated local demo data."
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-3 text-xs leading-relaxed text-sky-900 dark:text-sky-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
        <span>
          This is a client-side demonstration login. No passwords are transmitted, stored, or
          verified against production accounts.
        </span>
      </div>

      <button
        type="button"
        onClick={handleDemoAccess}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
      >
        Enter Demo Account Instantly
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        <span>or use demo form</span>
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@business.example"
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Passphrase (demo only)
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            autoComplete="off"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters (not saved)"
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-900 dark:bg-white px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
        >
          Sign in (Demo)
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        New to BizFlow?{' '}
        <Link
          to="/register"
          className="font-medium text-sky-600 dark:text-sky-400 hover:underline"
        >
          Create demo workspace
        </Link>
      </p>
    </AuthLayout>
  );
}
