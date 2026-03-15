import { useState } from 'react';
import toast from 'react-hot-toast';

export function SubjectLinePicker({ subject, alternativesText, onSelect }) {
  // Try to parse alternatives if they are passed as a JSON array string
  let initialAlts = [];
  try {
    if (typeof alternativesText === 'string') {
      initialAlts = JSON.parse(alternativesText);
    } else if (Array.isArray(alternativesText)) {
      initialAlts = alternativesText;
    }
  } catch (e) {
    console.error('Failed to parse subject alternatives', e);
  }

  // Combine the main generated subject with the alternatives into one array
  const allSubjects = subject ? [subject, ...initialAlts] : initialAlts;

  const [selectedSubject, setSelectedSubject] = useState(subject || allSubjects[0] || '');

  const handleSelect = (subj) => {
    setSelectedSubject(subj);
    if (onSelect) onSelect(subj);
    toast.success('Subject line updated!');
  };

  if (!allSubjects || allSubjects.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/>
          <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/>
        </svg>
        AI Suggested Subject Lines
      </h3>
      <div className="flex flex-col gap-2">
        {allSubjects.map((subj, idx) => {
          const isSelected = selectedSubject === subj;
          return (
            <button
              key={idx}
              onClick={() => handleSelect(subj)}
              className={`
                text-left px-4 py-3 rounded-xl text-sm transition-all duration-200 border w-full flex items-center justify-between
                ${isSelected 
                  ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-200' 
                  : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-800 hover:border-slate-500'
                }
              `}
            >
              <span>{subj}</span>
              {isSelected && (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-indigo-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5"/>
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
