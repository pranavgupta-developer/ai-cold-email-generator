import { useState } from 'react';

export function FollowUpSequence({ followUps, originalSubject }) {
  const [activeTab, setActiveTab] = useState(0);

  if (!followUps || followUps.length === 0) return null;

  const handleDownload = () => {
    // Generate text blob for download
    let textContent = `Drip Sequence for: "${originalSubject}"\n`;
    textContent += `Generated: ${new Date().toLocaleDateString()}\n`;
    textContent += `====================================================\n\n`;

    followUps.forEach((email) => {
      textContent += `STEP ${email.step} -- Send after ${email.sendAfterDays} days\n`;
      textContent += `Subject: ${email.subject}\n\n`;
      textContent += `${email.body}\n\n`;
      textContent += `----------------------------------------------------\n\n`;
    });

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'FollowUp_Sequence.txt';
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeEmail = followUps[activeTab];

  return (
    <div className="mt-8 pt-8 border-t border-slate-700/50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Automated Drip Sequence
        </h3>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-colors text-sm font-medium"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export as .txt
        </button>
      </div>

      <div className="bg-slate-900/50 rounded-xl border border-slate-700/50 overflow-hidden">
        {/* Tabs Navigation */}
        <div className="flex border-b border-slate-700/50 bg-slate-800/30 overflow-x-auto">
          {followUps.map((email, idx) => (
            <button
              key={idx}
              onClick={() => setActiveTab(idx)}
              className={`flex-1 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative ${activeTab === idx ? 'text-indigo-400 bg-slate-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
            >
              Step {email.step}
              <span className="ml-2 text-xs font-normal opacity-60">+{email.sendAfterDays} Days</span>
              {activeTab === idx && (
                <div className="absolute top-0 left-0 w-full h-0.5 bg-indigo-500" />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-4 bg-transparent border-b border-slate-700/50">
          <div className="text-sm font-medium text-slate-300 truncate mb-1">
            <span className="text-slate-500 mr-2">Subject:</span>
            {activeEmail.subject}
          </div>
        </div>
        <div className="p-4 h-64 overflow-y-auto">
          <p className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed font-sans">
            {activeEmail.body}
          </p>
        </div>
      </div>
    </div>
  );
}
