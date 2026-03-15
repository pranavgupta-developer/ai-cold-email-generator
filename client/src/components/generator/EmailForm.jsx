import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ToneSelector } from './ToneSelector.jsx';
import { useAuthStore } from '../../store/useAuthStore.js';

const generatorSchema = z.object({
  senderName: z.string().trim().min(2, 'Required'),
  senderCompany: z.string().trim().min(2, 'Required'),
  senderOffer: z.string().trim().min(10, 'Please describe your offer in a bit more detail (min 10 chars)'),
  recipientName: z.string().trim().min(2, 'Required'),
  recipientTitle: z.string().trim().min(2, 'Required'),
  recipientCompany: z.string().trim().min(2, 'Required'),
  recipientIndustry: z.string().trim().min(2, 'Required'),
  emailGoal: z.string().trim().min(2, 'Required'),
  tone: z.string().trim().min(2, 'Required'),
  recipientContext: z.string().optional(),
});

const DEFAULT_GOALS = [
  { id: 'book_a_call', label: 'Book a discovery call' },
  { id: 'share_resource', label: 'Share a free resource/lead magnet' },
  { id: 'ask_feedback', label: 'Ask for feedback/advice' },
  { id: 'pitch_offer', label: 'Direct pitch of product/service' },
  { id: 'recruit', label: 'Recruiting for an open role' },
  { id: 'custom', label: 'Custom goal...' },
];

export function EmailForm({ onSubmit, isGenerating }) {
  const user = useAuthStore(state => state.user);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(generatorSchema),
    defaultValues: {
      senderName: user?.name || '',
      senderCompany: '',
      senderOffer: '',
      recipientName: '',
      recipientTitle: '',
      recipientCompany: '',
      recipientIndustry: '',
      emailGoal: user?.preferences?.defaultGoal || 'book_a_call',
      tone: user?.preferences?.defaultTone || 'conversational',
      recipientContext: '',
    },
  });

  const selectedGoal = useWatch({ control, name: 'emailGoal' });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 glass-card p-6 md:p-8">
      
      {/* ─── ABOUT YOU ─── */}
      <div>
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4 border-b border-slate-700/50 pb-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs">1</span>
          About You / Your Offer
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Your Name</label>
            <input
              {...register('senderName')}
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                errors.senderName ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {errors.senderName && <p className="text-xs text-red-400">{errors.senderName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Your Company</label>
            <input
              {...register('senderCompany')}
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                errors.senderCompany ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {errors.senderCompany && <p className="text-xs text-red-400">{errors.senderCompany.message}</p>}
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-medium text-slate-300">
              Your Product / Service / Offer <span className="text-slate-500 text-xs font-normal">(1-3 sentences)</span>
            </label>
            <textarea
              {...register('senderOffer')}
              rows={3}
              placeholder="e.g. We provide an AI tool that helps sales teams write hyper-personalized cold emails in seconds, increasing reply rates by 300%."
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none ${
                errors.senderOffer ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {errors.senderOffer && <p className="text-xs text-red-400">{errors.senderOffer.message}</p>}
          </div>
        </div>
      </div>

      {/* ─── ABOUT THEM ─── */}
      <div>
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4 border-b border-slate-700/50 pb-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs">2</span>
          About The Recipient
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Their Name</label>
            <input
              {...register('recipientName')}
              placeholder="e.g. Sarah"
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                errors.recipientName ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {errors.recipientName && <p className="text-xs text-red-400">{errors.recipientName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Their Job Title</label>
            <input
              {...register('recipientTitle')}
              placeholder="e.g. VP of Sales"
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                errors.recipientTitle ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {errors.recipientTitle && <p className="text-xs text-red-400">{errors.recipientTitle.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Their Company</label>
            <input
              {...register('recipientCompany')}
              placeholder="e.g. Acme Corp"
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                errors.recipientCompany ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {errors.recipientCompany && <p className="text-xs text-red-400">{errors.recipientCompany.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Industry</label>
            <input
              {...register('recipientIndustry')}
              placeholder="e.g. B2B SaaS"
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                errors.recipientIndustry ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {errors.recipientIndustry && <p className="text-xs text-red-400">{errors.recipientIndustry.message}</p>}
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-medium text-slate-300">
              Personalization Context <span className="text-slate-500 text-xs font-normal">(Optional but highly recommended)</span>
            </label>
            <textarea
              {...register('recipientContext')}
              rows={2}
              placeholder="e.g. Saw your recent LinkedIn post about scaling sales teams..."
              className="w-full bg-slate-800/70 border border-slate-700 rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* ─── EMAIL PARAMETERS ─── */}
      <div>
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4 border-b border-slate-700/50 pb-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs">3</span>
          Email Settings
        </h3>
        <div className="space-y-6">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Primary Goal</label>
            
            <select
              {...register('emailGoal')}
              className={`w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-sm text-white appearance-none outline-none transition-all ${
                errors.emailGoal ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            >
              {DEFAULT_GOALS.map(goal => (
                <option key={goal.id} value={goal.id}>{goal.label}</option>
              ))}
            </select>
            
            {selectedGoal === 'custom' && (
              <input
                {...register('emailGoal')}
                placeholder="What exactly do you want them to do?"
                className="w-full mt-2 bg-slate-800/70 border border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            )}
            {errors.emailGoal && <p className="text-xs text-red-400">{errors.emailGoal.message}</p>}
          </div>

          <Controller
            name="tone"
            control={control}
            render={({ field }) => (
              <ToneSelector selectedTone={field.value} onChange={field.onChange} />
            )}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isGenerating}
        className="w-full relative overflow-hidden bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700
          text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900
          disabled:opacity-70 disabled:cursor-not-allowed shadow-indigo mt-8"
      >
        {isGenerating ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Generating Magic...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/>
              <path d="m14 7 3 3"/>
              <path d="M5 6v4"/>
              <path d="M19 14v4"/>
              <path d="M10 2v2"/>
              <path d="M7 8H3"/>
              <path d="M21 16h-4"/>
              <path d="M11 3H9"/>
            </svg>
            Generate Email
          </span>
        )}
      </button>
    </form>
  );
}
