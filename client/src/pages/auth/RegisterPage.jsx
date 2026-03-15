import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/useAuthStore.js';

// ─── Validation Schema ─────────────────────────────────────────────────────────
const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Please enter a valid email'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ─── Password Strength Helper ─────────────────────────────────────────────────
function getStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score; // 0-5
}

const strengthLabels = ['', 'Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
const strengthColors = ['', '#EF4444', '#F97316', '#EAB308', '#22C55E', '#10B981'];

function PasswordStrengthBar({ password }) {
  const score = getStrength(password);
  if (!password) return null;
  return (
    <div className="space-y-1.5 mt-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= score ? strengthColors[score] : '#334155' }}
          />
        ))}
      </div>
      <p className="text-xs" style={{ color: strengthColors[score] || '#94A3B8' }}>
        {strengthLabels[score] || 'Enter password'}
      </p>
    </div>
  );
}

// ─── Shared Sub-components ───────────────────────────────────────────────────
function FormInput({ id, label, icon, type = 'text', registration, error, rightElement, hint }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-300">
        {label}
      </label>
      <div className="relative group">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors duration-200">
          {icon}
        </span>
        <input
          id={id}
          type={type}
          autoComplete={id}
          className={`w-full bg-slate-800/70 border text-slate-100 placeholder-slate-600 rounded-xl pl-10 pr-10 py-3 text-sm
            focus:outline-none focus:ring-2 transition-all duration-200
            ${error
              ? 'border-red-500/70 focus:ring-red-500/30'
              : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/25'
            }`}
          {...registration}
        />
        {rightElement && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2">{rightElement}</span>
        )}
      </div>
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1"><span>⚠</span> {error}</p>
      )}
    </div>
  );
}

// Icons
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M20 21a8 8 0 1 0-16 0" />
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = ({ show }) => show ? (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
) : (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function RegisterPage() {
  const registerUser = useAuthStore((state) => state.register);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const passwordValue = useWatch({ control, name: 'password', defaultValue: '' });

  async function onSubmit(data) {
    try {
      await registerUser({ name: data.name, email: data.email, password: data.password });
      toast.success('Account created! Welcome aboard 🎉');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 py-12"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 70%), #0F172A' }}
    >
      <div className="fixed top-[-120px] left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 mb-4 shadow-indigo">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-indigo-400" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
              <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold gradient-text mb-1">Create your account</h1>
          <p className="text-slate-400 text-sm">Start crafting AI-powered cold emails today</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FormInput
              id="name"
              label="Full name"
              icon={<UserIcon />}
              type="text"
              registration={register('name')}
              error={errors.name?.message}
            />

            <FormInput
              id="email"
              label="Email address"
              icon={<MailIcon />}
              type="email"
              registration={register('email')}
              error={errors.email?.message}
            />

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative group">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors duration-200">
                  <LockIcon />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`w-full bg-slate-800/70 border text-slate-100 placeholder-slate-600 rounded-xl pl-10 pr-10 py-3 text-sm
                    focus:outline-none focus:ring-2 transition-all duration-200
                    ${errors.password
                      ? 'border-red-500/70 focus:ring-red-500/30'
                      : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/25'
                    }`}
                  {...register('password')}
                />
                <button type="button" onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  <EyeIcon show={showPassword} />
                </button>
              </div>
              <PasswordStrengthBar password={passwordValue} />
              {errors.password && (
                <p className="text-xs text-red-400 flex items-center gap-1"><span>⚠</span> {errors.password.message}</p>
              )}
            </div>

            <FormInput
              id="confirmPassword"
              label="Confirm password"
              icon={<LockIcon />}
              type={showConfirm ? 'text' : 'password'}
              registration={register('confirmPassword')}
              error={errors.confirmPassword?.message}
              rightElement={
                <button type="button" onClick={() => setShowConfirm((v) => !v)}
                  className="text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}>
                  <EyeIcon show={showConfirm} />
                </button>
              }
            />

            <button
              id="register-submit"
              type="submit"
              disabled={isSubmitting}
              className="w-full relative overflow-hidden bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700
                text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200
                focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900
                disabled:opacity-60 disabled:cursor-not-allowed shadow-indigo mt-2"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating account…
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          By creating an account you agree to our{' '}
          <span className="text-slate-500">Terms of Service</span> and{' '}
          <span className="text-slate-500">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
