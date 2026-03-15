import { useState } from 'react';
import { useEmails } from '../hooks/useEmails.js';
import { useUser } from '../hooks/useUser.js';
import { EmailCard } from '../components/dashboard/EmailCard.jsx';
import { EmailModal } from '../components/dashboard/EmailModal.jsx';
import { EmailFilters } from '../components/dashboard/EmailFilters.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { History, LayoutGrid, SlidersHorizontal } from 'lucide-react';

export default function DashboardPage() {
  const [filters, setFilters] = useState({ page: 1, tone: '', goal: '' });
  const [selectedEmail, setSelectedEmail] = useState(null);
  
  const { data, isLoading, isError, error } = useEmails(filters);
  const { usageStats, isLoadingUsage } = useUser();

  // Pagination bounds
  const currentPage = data?.pagination?.page || 1;
  const totalPages = data?.pagination?.pages || 1;

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setFilters(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col font-sans animate-in fade-in duration-500">

      <main className="flex-1 max-w-[1400px] w-full mx-auto p-4 md:p-6 lg:p-8">
        
        {/* Usage Stats Banner */}
        {!isLoadingUsage && usageStats && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 glass-card border-indigo-500/20 flex flex-col md:flex-row items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <LayoutGrid className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Monthly Usage</h3>
                <p className="text-slate-400 text-sm">You've used {usageStats.usage} of your {usageStats.limit} free monthly generations.</p>
              </div>
            </div>
            
            <div className="flex-1 max-w-md w-full">
              <div className="flex justify-between mb-2 text-xs font-medium">
                <span className="text-slate-400">{Math.round((usageStats.usage / usageStats.limit) * 100)}% Used</span>
                <span className="text-indigo-400">{usageStats.remaining} remaining</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(usageStats.usage / usageStats.limit) * 100}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                />
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 mt-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/10 rounded-2xl">
              <History className="w-8 h-8 text-indigo-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-1 tracking-tight">History</h1>
              <p className="text-slate-400 text-sm md:text-base">
                Manage your previously generated sequences and cold emails.
              </p>
            </div>
          </div>
          
          <EmailFilters filters={filters} setFilters={setFilters} />
        </div>

        {/* State Handling: Loading */}
        {isLoading && <LoadingState message="Fetching your email history..." />}

        {/* State Handling: Error */}
        {isError && (
          <div className="glass-card p-8 text-center border-red-500/30">
            <h3 className="text-lg text-red-400 font-semibold mb-2">Failed to load history</h3>
            <p className="text-slate-400 text-sm">{error?.message || 'Please try again later.'}</p>
          </div>
        )}

        {/* State Handling: Empty (No Results) */}
        {!isLoading && !isError && data?.data?.length === 0 && (
          <EmptyState 
            title="No emails found"
            description="Looks like you haven't saved any emails matching these filters yet. Go brew some magic in the generator!"
            actionLabel="Generate New Email"
            actionLink="/generate"
          />
        )}

        {/* Data Grid */}
        {!isLoading && !isError && data?.data?.length > 0 && (
          <>
            <motion.div 
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {data.data.map((email) => (
                  <motion.div
                    key={email._id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    <EmailCard 
                      email={email} 
                      onClickExpand={setSelectedEmail} 
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-4">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6"/>
                  </svg>
                </button>
                <span className="text-sm font-medium text-slate-400">
                  Page <span className="text-white">{currentPage}</span> of {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6"/>
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Global Interactive Modal */}
      <EmailModal 
        isOpen={!!selectedEmail} 
        onClose={() => setSelectedEmail(null)} 
        email={selectedEmail} 
      />
    </div>
  );
}
