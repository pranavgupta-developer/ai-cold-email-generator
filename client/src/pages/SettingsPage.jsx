import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser } from '../hooks/useUser.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { 
  User, 
  Settings as SettingsIcon, 
  Lock, 
  Trash2, 
  Save, 
  RefreshCcw,
  ShieldCheck,
  AlertTriangle 
} from 'lucide-react';

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address').toLowerCase(),
});

const prefSchema = z.object({
  defaultTone: z.enum(['formal', 'conversational', 'bold', 'empathetic', 'humorous']),
  defaultGoal: z.enum(['book_a_call', 'share_resource', 'ask_feedback', 'pitch_offer', 'recruit']),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function SettingsPage() {
  const { user, updateProfile, updatePreferences, changePassword, deleteAccount } = useUser();
  const logout = useAuthStore((state) => state.logout);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Forms
  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', email: user?.email || '' },
  });

  const prefForm = useForm({
    resolver: zodResolver(prefSchema),
    defaultValues: { 
      defaultTone: user?.preferences?.defaultTone || 'conversational', 
      defaultGoal: user?.preferences?.defaultGoal || 'book_a_call' 
    },
  });

  const pwForm = useForm({
    resolver: zodResolver(passwordSchema),
  });

  async function onProfileSubmit(data) {
    await updateProfile.mutateAsync(data);
  }

  async function onPrefSubmit(data) {
    await updatePreferences.mutateAsync(data);
  }

  async function onPwSubmit(data) {
    try {
      await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      pwForm.reset();
      logout();
    } catch {
      // toast handled in hook
    }
  }

  async function handleDeleteAccount() {
    try {
      await deleteAccount.mutateAsync();
      logout();
    } catch {
      // toast handled in hook
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-4 mb-10">
        <div className="p-3 bg-indigo-500/10 rounded-2xl">
          <SettingsIcon className="w-8 h-8 text-indigo-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Account Settings</h1>
          <p className="text-slate-400 mt-1">Manage your profile, preferences, and security.</p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Profile Card */}
        <motion.section 
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass-card overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-700/50 bg-slate-800/30 flex items-center gap-3">
            <User className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-semibold text-slate-200">Personal Information</h2>
          </div>
          <div className="p-6 md:p-8">
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Full Name</label>
                <input
                  {...profileForm.register('name')}
                  aria-label="Full Name"
                  className={`w-full bg-slate-900/50 border ${profileForm.formState.errors.name ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-200`}
                />
                {profileForm.formState.errors.name && (
                  <p className="text-red-400 text-xs mt-1">{profileForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Email Address</label>
                <input
                  {...profileForm.register('email')}
                  aria-label="Email Address"
                  className={`w-full bg-slate-900/50 border ${profileForm.formState.errors.email ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-200`}
                />
                {profileForm.formState.errors.email && (
                  <p className="text-red-400 text-xs mt-1">{profileForm.formState.errors.email.message}</p>
                )}
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={updateProfile.isPending}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2"
                >
                  {updateProfile.isPending ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </motion.section>

        {/* Preferences Card */}
        <motion.section 
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass-card overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-700/50 bg-slate-800/30 flex items-center gap-3">
            <RefreshCcw className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-semibold text-slate-200">Email Defaults</h2>
          </div>
          <div className="p-6 md:p-8">
            <form onSubmit={prefForm.handleSubmit(onPrefSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Default Tone</label>
                <select
                  {...prefForm.register('defaultTone')}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-200"
                >
                  <option value="conversational">Conversational</option>
                  <option value="formal">Formal</option>
                  <option value="bold">Bold</option>
                  <option value="empathetic">Empathetic</option>
                  <option value="humorous">Humorous</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Default Goal</label>
                <select
                  {...prefForm.register('defaultGoal')}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-200"
                >
                  <option value="book_a_call">Book a Call</option>
                  <option value="share_resource">Share Resource</option>
                  <option value="ask_feedback">Ask for Feedback</option>
                  <option value="pitch_offer">Pitch Offer</option>
                  <option value="recruit">Recruit</option>
                </select>
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={updatePreferences.isPending}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2"
                >
                  {updatePreferences.isPending ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Preferences
                </button>
              </div>
            </form>
          </div>
        </motion.section>

        {/* Security Card */}
        <motion.section 
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass-card overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-700/50 bg-slate-800/30 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-semibold text-slate-200">Security</h2>
          </div>
          <div className="p-6 md:p-8">
            <form onSubmit={pwForm.handleSubmit(onPwSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400 ml-1">Current Password</label>
                  <input
                    type="password"
                    {...pwForm.register('currentPassword')}
                    className={`w-full bg-slate-900/50 border ${pwForm.formState.errors.currentPassword ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-200`}
                  />
                  {pwForm.formState.errors.currentPassword && (
                    <p className="text-red-400 text-xs mt-1">{pwForm.formState.errors.currentPassword.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400 ml-1">New Password</label>
                  <input
                    type="password"
                    {...pwForm.register('newPassword')}
                    className={`w-full bg-slate-900/50 border ${pwForm.formState.errors.newPassword ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-200`}
                  />
                  {pwForm.formState.errors.newPassword && (
                    <p className="text-red-400 text-xs mt-1">{pwForm.formState.errors.newPassword.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400 ml-1">Confirm New Password</label>
                  <input
                    type="password"
                    {...pwForm.register('confirmPassword')}
                    className={`w-full bg-slate-900/50 border ${pwForm.formState.errors.confirmPassword ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-200`}
                  />
                  {pwForm.formState.errors.confirmPassword && (
                    <p className="text-red-400 text-xs mt-1">{pwForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={changePassword.isPending}
                  className="bg-slate-700 hover:bg-slate-600 border border-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2"
                >
                  {changePassword.isPending ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  Change Password
                </button>
              </div>
            </form>
          </div>
        </motion.section>

        {/* Danger Zone */}
        <motion.section 
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass-card overflow-hidden border-red-500/20"
        >
          <div className="px-6 py-4 border-b border-red-500/10 bg-red-500/5 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-semibold text-red-200">Danger Zone</h2>
          </div>
          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-slate-200 font-medium">Delete Account</h3>
                <p className="text-slate-400 text-sm mt-1">
                  Permanently remove all your data, emails, and account. This cannot be undone.
                </p>
              </div>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 px-6 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 self-start md:self-auto"
              >
                <Trash2 className="w-4 h-4" />
                Delete Account
              </button>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card max-w-md w-full p-6 md:p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-slate-100 mb-2">Are you absolutely sure?</h3>
            <p className="text-slate-400 mb-8">
              This action is permanent. You will lose all your saved emails and settings. 
              We cannot recover your account once deleted.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={deleteAccount.isPending}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {deleteAccount.isPending ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Yes, Delete My Account
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-3 rounded-xl transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
