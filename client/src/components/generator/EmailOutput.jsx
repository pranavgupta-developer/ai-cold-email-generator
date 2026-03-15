import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { SubjectLinePicker } from './SubjectLinePicker.jsx';
import { FollowUpSequence } from './FollowUpSequence.jsx';
import { useSaveEmail } from '../../hooks/useEmailHistory.js';
import { useGenerateFollowUps } from '../../hooks/useGenerateFollowUps.js';

export function EmailOutput({ data, isGenerating, generatorInputs }) {
  const [activeSubject, setActiveSubject] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [followUps, setFollowUps] = useState([]);
  
  const { saveEmail, isSaving } = useSaveEmail();
  const { generateFollowUps, isGenerating: isGeneratingFollowUps } = useGenerateFollowUps();

  // Update local state when new AI data arrives
  useEffect(() => {
    if (data?.subject && data?.body) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveSubject(data.subject);
      setBodyText(data.body);
      setFollowUps(data.followUpSequence || []);
    }
  }, [data?.subject, data?.body, data?.followUpSequence]); // Primitive keys for stability

  const handleCopy = () => {
    if (!bodyText) return;
    const fullEmail = `Subject: ${activeSubject}\n\n${bodyText}`;
    navigator.clipboard.writeText(fullEmail);
    toast.success('Copied to clipboard!');
  };

  const handleSave = async () => {
    if (!generatorInputs || !activeSubject || !bodyText) return;

    try {
      await saveEmail({
        ...generatorInputs,
        goal: generatorInputs.emailGoal,
        subject: activeSubject,
        body: bodyText,
        subjectAlternatives: data.subjectAlternatives || [],
        followUpSequence: followUps,
      });
    } catch {
      // Error handled in hook
    }
  };

  const handleGenerateFollowUps = async () => {
    if (!generatorInputs || !activeSubject || !bodyText) {
      toast.error('You need to generate an email first.');
      return;
    }

    try {
      const result = await generateFollowUps({
        originalSubject: activeSubject,
        originalBody: bodyText,
        tone: generatorInputs.tone,
        emailGoal: generatorInputs.emailGoal,
      });
      setFollowUps(result);
    } catch {
      // Error handled in hook
    }
  };

  if (isGenerating) {
    return (
      <div className="glass-card p-6 md:p-8 h-full min-h-[500px] flex flex-col pointer-events-none">
        <div className="flex items-center gap-3 mb-8 animate-pulse">
          <div className="w-8 h-8 rounded-full bg-slate-700/50 flex-shrink-0" />
          <div className="h-4 bg-slate-700/50 rounded-full w-48" />
        </div>
        
        <div className="space-y-4 animate-pulse flex-1">
          <div className="h-4 bg-slate-700/50 rounded-full w-3/4" />
          <div className="h-4 bg-slate-700/50 rounded-full w-full" />
          <div className="h-4 bg-slate-700/50 rounded-full w-5/6" />
          <div className="h-4 bg-slate-700/50 rounded-full w-full" />
          <div className="h-4 bg-slate-700/50 rounded-full w-4/5" />
          <div className="pt-4">
            <div className="h-4 bg-slate-700/50 rounded-full w-1/3 mb-2" />
            <div className="h-4 bg-slate-700/50 rounded-full w-1/4" />
          </div>
        </div>

        <div className="mt-8 flex justify-center animate-pulse">
          <div className="h-5 w-5 border-2 border-indigo-500/50 border-t-transparent rounded-full animate-spin" />
          <span className="ml-3 text-sm text-indigo-400/70 font-medium">Crafting the perfect email...</span>
        </div>
      </div>
    );
  }

  if (!data || !activeSubject) {
    return (
      <div className="glass-card p-6 md:p-8 h-full min-h-[500px] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Fill the form to start</h3>
        <p className="text-slate-400 text-sm max-w-xs">
          Provide context about yourself and your recipient on the left, and watch the AI work its magic here.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 md:p-8 h-full flex flex-col relative">
      <SubjectLinePicker 
        subject={data.subject} 
        alternativesText={data.subjectAlternatives} 
        onSelect={setActiveSubject} 
      />

      <div className="flex-1 flex flex-col bg-slate-900/50 rounded-xl border border-slate-700/50 overflow-hidden mt-4">
        {/* Email Header bar */}
        <div className="bg-slate-800/80 border-b border-slate-700/80 px-4 py-3 flex items-center justify-between">
          <div className="text-sm font-medium text-slate-300 truncate pr-4">
            <span className="text-slate-500 mr-2">Subject:</span>
            {activeSubject}
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-colors text-xs font-medium shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
            </svg>
            Copy
          </button>
        </div>

        {/* Editable Body */}
        <textarea
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          className="flex-1 w-full p-4 bg-transparent text-slate-200 text-sm leading-relaxed resize-none focus:outline-none focus:ring-0"
          placeholder="Email body will appear here..."
        />
      </div>

      <div className="mt-6 flex gap-3">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex-1 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isSaving ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving...
            </>
          ) : (
            'Save to History'
          )}
        </button>
        <button 
          onClick={handleGenerateFollowUps}
          disabled={isGeneratingFollowUps || followUps.length > 0}
          className="px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-indigo-400 hover:border-indigo-500/50 transition-colors text-sm font-medium flex-shrink-0 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGeneratingFollowUps ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Thinking...
            </>
          ) : followUps.length > 0 ? (
            'Follow-ups Generated'
          ) : (
            <>
              Generate Follow-ups
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </>
          )}
        </button>
      </div>

      {followUps && followUps.length > 0 && (
        <FollowUpSequence followUps={followUps} originalSubject={activeSubject} />
      )}
    </div>
  );
}
