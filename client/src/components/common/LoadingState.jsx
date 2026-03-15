import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading content...' }) {
  return (
    <div className="min-h-[40vh] flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-indigo-500/20 rounded-full" />
        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin absolute top-0 left-0" />
      </div>
      <p className="mt-6 text-slate-400 font-medium tracking-wide">{message}</p>
    </div>
  );
}
