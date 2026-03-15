import * as Dialog from '@radix-ui/react-dialog';
import { FollowUpSequence } from '../generator/FollowUpSequence.jsx';

export function EmailModal({ isOpen, onClose, email }) {
  if (!email) return null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        {/* Overlay */}
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-in fade-in duration-200" />
        
        {/* Modal Content */}
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-3xl translate-x-[-50%] translate-y-[-50%] rounded-2xl bg-slate-900 border border-slate-700/60 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
          
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
            <div>
              <Dialog.Title className="text-xl font-semibold text-white">
                Email Details
              </Dialog.Title>
              <Dialog.Description className="text-sm text-slate-400 mt-1">
                Generated to: <span className="text-slate-200">{email.recipientName}</span> @ {email.recipientCompany}
              </Dialog.Description>
            </div>
            
            <Dialog.Close asChild>
              <button 
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12"/>
                </svg>
              </button>
            </Dialog.Close>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
            
            {/* Primary Email */}
            <section>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> Original Email
              </h3>
              <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50">
                  <p className="text-sm font-medium text-slate-200">
                    <span className="text-slate-500 mr-2">Subject:</span>
                    {email.subject}
                  </p>
                </div>
                <div className="p-5">
                  <p className="whitespace-pre-wrap text-slate-300 text-[15px] leading-relaxed font-sans">
                    {email.body}
                  </p>
                </div>
              </div>
            </section>

            {/* Drip Sequence (if generated) */}
            {email.followUpSequence && email.followUpSequence.length > 0 && (
              <section className="pt-4">
                <FollowUpSequence 
                  followUps={email.followUpSequence} 
                  originalSubject={email.subject} 
                />
              </section>
            )}

            {/* Meta Tags Footer */}
            <section className="pt-4 border-t border-slate-800">
               <h3 className="text-sm font-semibold text-slate-500 mb-3">Generation Params</h3>
               <div className="flex flex-wrap gap-2 text-xs">
                 <span className="px-3 py-1.5 bg-slate-800 border-slate-700 text-slate-300 rounded-lg">Tone: {email.tone}</span>
                 <span className="px-3 py-1.5 bg-slate-800 border-slate-700 text-slate-300 rounded-lg">Goal: {email.goal}</span>
                 {email.recipientContext && (
                   <span className="px-3 py-1.5 bg-slate-800/50 border border-dashed border-slate-700 text-slate-400 rounded-lg max-w-sm truncate">
                     Context: {email.recipientContext}
                   </span>
                 )}
               </div>
            </section>

          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
