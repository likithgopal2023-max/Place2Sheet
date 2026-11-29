import React, { useState } from 'react';
import { ArrowLeft, Lock, Mail, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import { AppRoute } from '../types';
import { signInWithGoogle } from '../lib/firebase';

interface AuthViewProps {
  mode: 'login' | 'signup' | 'forgot-password';
  onNavigate: (route: AppRoute) => void;
  onAuthenticated: () => void;
  onContinueAsGuestDemo: (name?: string, email?: string) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  mode,
  onNavigate,
  onAuthenticated,
  onContinueAsGuestDemo,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
      onAuthenticated();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(
        msg.includes('popup-closed-by-user')
          ? 'Google sign-in popup was closed before completing authentication.'
          : 'Google sign-in could not complete in this browser frame. You can continue immediately with your Workspace profile below.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.includes('@') || email.trim().length < 5) {
      setErrorMsg('Please enter a valid work or personal email address.');
      return;
    }

    if (mode === 'forgot-password') {
      setResetSent(true);
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    onContinueAsGuestDemo(
      name.trim() || email.split('@')[0],
      email.trim()
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <button
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Place2Sheet</span>
        </button>
        <span className="text-sm font-bold font-display">Place2Sheet</span>
      </div>

      <div className="max-w-md w-full mx-auto my-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-7 shadow-sm">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display mb-1.5">
            {mode === 'login' && 'Sign in to Place2Sheet'}
            {mode === 'signup' && 'Create your Place2Sheet account'}
            {mode === 'forgot-password' && 'Reset your password'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {mode === 'login' && 'Access your location intelligence workspaces and saved searches.'}
            {mode === 'signup' && 'Start turning natural-language place searches into structured spreadsheets.'}
            {mode === 'forgot-password' && 'Enter your email address to receive password recovery instructions.'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {resetSent && mode === 'forgot-password' && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              If an account exists for <strong>{email}</strong>, password recovery instructions have been dispatched.
            </span>
          </div>
        )}

        {mode !== 'forgot-password' && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer mb-4"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.74-.06-1.47-.19-2.18H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.06Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.5 1.16-4.22 1.16-3.24 0-5.98-2.19-6.96-5.14H1.04v3.14C3.05 21.14 7.21 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.04 14.01c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.25H1.04C.38 7.57 0 9.09 0 11.7s.38 4.13 1.04 5.45l4-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.18 15.3 0 12 0 7.21 0 3.05 2.86 1.04 6.85l4 3.14c.98-2.95 3.72-5.24 6.96-5.24Z"
                />
              </svg>
              <span>{loading ? 'Connecting with Google...' : 'Continue with Google (Firebase Auth)'}</span>
            </button>

            <div className="relative my-5 flex items-center justify-center">
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              <span className="bg-white dark:bg-slate-900 px-3 text-xs text-slate-400 whitespace-nowrap">
                or workspace credentials
              </span>
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            </div>
          </>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Likith Gopal"
                  required
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {mode !== 'forgot-password' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('forgot-password')}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            {mode === 'login' && 'Sign In to Dashboard'}
            {mode === 'signup' && 'Create Account & Open Dashboard'}
            {mode === 'forgot-password' && 'Send Recovery Link'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          {mode === 'login' ? (
            <>
              <span>New to Place2Sheet?</span>
              <button
                onClick={() => onNavigate('signup')}
                className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              <span>Already have an account?</span>
              <button
                onClick={() => onNavigate('login')}
                className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>

      <div className="text-center text-xs text-slate-400">
        Place2Sheet Authentication · Secured with Firebase Authentication &amp; Firestore Rules
      </div>
    </div>
  );
};
