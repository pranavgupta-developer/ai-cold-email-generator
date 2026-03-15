export function EmailFilters({ filters, setFilters }) {
  const TONES = [
    { value: '', label: 'All Tones' },
    { value: 'formal', label: 'Formal' },
    { value: 'conversational', label: 'Conversational' },
    { value: 'bold', label: 'Bold' },
    { value: 'empathetic', label: 'Empathetic' },
    { value: 'humorous', label: 'Humorous' },
  ];

  const GOALS = [
    { value: '', label: 'All Goals' },
    { value: 'book_a_call', label: 'Book Call' },
    { value: 'share_resource', label: 'Share Resource' },
    { value: 'ask_feedback', label: 'Ask Feedback' },
    { value: 'pitch_offer', label: 'Pitch Offer' },
    { value: 'recruit', label: 'Recruit' },
  ];

  const handleChange = (e) => {
    // Reset to page 1 when filter changes
    setFilters(prev => ({ 
      ...prev, 
      [e.target.name]: e.target.value,
      page: 1 
    }));
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
      <div className="relative">
        <select
          name="tone"
          aria-label="Filter by Email Tone"
          value={filters.tone || ''}
          onChange={handleChange}
          className="appearance-none w-full sm:w-40 bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors cursor-pointer"
        >
          {TONES.map(t => (
            <option key={t.label} value={t.value}>{t.label}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>

      <div className="relative">
        <select
          name="goal"
          aria-label="Filter by Email Goal"
          value={filters.goal || ''}
          onChange={handleChange}
          className="appearance-none w-full sm:w-44 bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors cursor-pointer"
        >
          {GOALS.map(g => (
             <option key={g.label} value={g.value}>{g.label}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
