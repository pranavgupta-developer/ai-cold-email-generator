import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import axiosInstance from '../../lib/axios.js'; // Adjust path if needed

// ─── Validation Schema ─────────────────────────────────────────────────────────
const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

// ─── Icons ────────────────────────────────────────────────────────────────────
function MailIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

// ─── Form Input (Shared pattern) ───────────────────────────────────────────────
function FormInput({ id, label, icon, type = 'text', registration, error }) {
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
          className={`w-full bg-slate-800/70 border text-slate-100 placeholder-slate-600 rounded-xl pl-10 pr-4 py-3 text-sm
            focus:outline-none focus:ring-2 transition-all duration-200
            ${error
              ? 'border-red-500/70 focus:ring-red-500/30'
              : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/25'
            }`}
          {...registration}
        />
      </div>
      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ForgotPasswordPage() {
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotSchema) });

  async function onSubmit(data) {
    try {
      await axiosInstance.post('/auth/forgot-password', data);
      setIsSuccess(true);
      toast.success('Reset link sent to your email.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send reset email. Please try again.';
      toast.error(msg);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 70%), #0F172A' }}>
      
      {/* Decorative orb */}
      <div className="fixed top-[-120px] left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 mb-4 shadow-indigo">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-indigo-400" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
              <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold gradient-text mb-1">Reset Password</h1>
          <p className="text-slate-400 text-sm">
            {isSuccess ? "Check your inbox for instructions" : "Enter your email to receive a reset link"}
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          {isSuccess ? (
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm text-slate-300">
                We've sent a password reset link to your email address. Please check your inbox and spam folder.
              </p>
              <Link to="/login" className="block w-full py-3 px-6 text-center text-sm font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-xl hover:bg-indigo-500/20 transition-all">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <FormInput
                id="email"
                label="Email address"
                icon={<MailIcon />}
                type="email"
                registration={register('email')}
                error={errors.email?.message}
              />

              <button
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
                    Sending…
                  </span>
                ) : 'Send Reset Link'}
              </button>
            </form>
          )}

          {!isSuccess && (
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-400">
              <Link to="/login" className="flex items-center gap-1 hover:text-indigo-400 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
