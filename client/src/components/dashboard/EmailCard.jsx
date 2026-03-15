import * as Dialog from '@radix-ui/react-dialog';
import { useDeleteEmail } from '../../hooks/useDeleteEmail.js';

const TONE_COLORS = {
  formal: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  conversational: 'bg-green-500/10 text-green-400 border-green-500/20',
  bold: 'bg-red-500/10 text-red-400 border-red-500/20',
  empathetic: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  humorous: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
};

const GOAL_LABELS = {
  book_a_call: 'Book Call',
  share_resource: 'Share Resource',
  ask_feedback: 'Ask Feedback',
  pitch_offer: 'Pitch Offer',
  recruit: 'Recruit',
};

export function EmailCard({ email, onClickExpand }) {
  const { deleteEmail, isDeleting } = useDeleteEmail();

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this email?')) {
      deleteEmail(email._id);
    }
  };

  const formattedDate = new Date(email.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div 
      role="button"
      tabIndex={0}
      onClick={() => onClickExpand(email)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClickExpand(email);
        }
      }}
      aria-label={`View email to ${email.recipientName}`}
      className="glass-card p-5 cursor-pointer hover:-translate-y-1 hover:shadow-xl outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200 group flex flex-col h-full bg-slate-900 border border-slate-700/50 hover:border-indigo-500/50 relative overflow-hidden"
    >
      {/* Top Meta info */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex flex-wrap gap-2">
          <span className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-md border ${TONE_COLORS[email.tone] || TONE_COLORS.formal}`}>
            {email.tone}
          </span>
          <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-md border bg-slate-800 text-slate-300 border-slate-700">
            {GOAL_LABELS[email.goal] || 'Custom Goal'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{formattedDate}</span>
          <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-slate-500 hover:text-red-400 transition-colors bg-slate-800/80 p-1.5 rounded-md opacity-0 group-hover:opacity-100 disabled:opacity-50"
            title="Delete Email"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Recipient Context */}
      <div className="mb-4 text-sm">
        <p className="text-slate-400">
          To: <span className="text-white font-medium">{email.recipientName}</span> at <span className="text-slate-300">{email.recipientCompany}</span>
        </p>
      </div>

      {/* Email Snippet */}
      <div className="flex-1 bg-slate-950/50 border border-slate-800 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-slate-200 mb-2 truncate">
          {email.subject}
        </h4>
        <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
          {email.body}
        </p>
      </div>
      
      {/* Footer Indicators */}
      {email.followUpSequence && email.followUpSequence.length > 0 && (
        <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-400/90 badge">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          Includes 3-Step Drip Sequence
        </div>
      )}
    </div>
  );
}
