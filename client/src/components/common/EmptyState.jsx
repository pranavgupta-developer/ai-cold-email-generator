import { Ghost, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmptyState({ 
  title, 
  description, 
  actionLabel, 
  actionLink 
}) {
  return (
    <div className="glass-card p-12 flex flex-col items-center justify-center text-center space-y-6 border-dashed border-2 border-slate-700/50 bg-slate-900/20">
      <div className="p-5 bg-slate-800/50 rounded-2xl ring-1 ring-slate-700/50">
        <Ghost className="w-12 h-12 text-slate-500" />
      </div>
      <div className="max-w-xs space-y-2">
        <h3 className="text-xl font-bold text-slate-200">{title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
      </div>
      {actionLabel && actionLink && (
        <Link to={actionLink} className="btn-primary flex items-center gap-2 group">
          <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
