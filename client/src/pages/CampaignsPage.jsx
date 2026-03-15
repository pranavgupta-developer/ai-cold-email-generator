import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axiosInstance from '../lib/axios.js';
import LoadingState from '../components/common/LoadingState.jsx';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Rocket, Plus, Users, Mail, BarChart3, ArrowRight } from 'lucide-react';

export default function CampaignsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const res = await axiosInstance.get('/campaigns');
      return res.data.data;
    },
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'processing': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'draft': return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
      default: return 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
            <Rocket className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Outreach Campaigns</h1>
            <p className="text-slate-400 text-sm md:text-base mt-0.5">Automate your personalized outreach at scale.</p>
          </div>
        </div>

        <Link 
          to="/outreach/new" 
          className="btn-primary py-3 px-6 flex items-center justify-center gap-2 group"
        >
          <Plus className="w-5 h-5 transition-transform group-hover:scale-110" />
          Create Campaign
        </Link>
      </div>

      {isLoading && <LoadingState message="Loading your campaigns..." />}

      {isError && (
        <div className="glass-card p-12 text-center border-red-500/30">
          <p className="text-red-400">Failed to load campaigns. Please try again later.</p>
        </div>
      )}

      {!isLoading && !isError && data?.length === 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-16 text-center max-w-2xl mx-auto border-dashed border-2 border-slate-700/50"
        >
          <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Rocket className="w-10 h-10 text-indigo-400/50" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">No Campaigns Yet</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Ready to scale your outreach? Upload a lead list and let our AI engine write personalized emails and LinkedIn messages for you.
          </p>
          <Link to="/outreach/new" className="btn-primary py-3.5 px-8 inline-flex">
            Start Your First Campaign
          </Link>
        </motion.div>
      )}

      {!isLoading && !isError && data?.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((campaign, idx) => (
            <motion.div
              key={campaign._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass-card p-6 border-white/5 hover:border-indigo-500/30 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(campaign.status)}`}>
                  {campaign.status}
                </span>
              </div>

              <h3 className="text-xl font-bold text-white mb-4 pr-16 truncate group-hover:text-indigo-400 transition-colors">
                {campaign.name}
              </h3>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Leads
                  </span>
                  <span className="text-white font-medium">{campaign.stats.totalLeads}</span>
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 text-[10px] uppercase font-bold">Progress</span>
                    <span className="text-indigo-400 font-bold">{Math.round((campaign.stats.processedLeads / campaign.stats.totalLeads) * 100 || 0)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-1000" 
                      style={{ width: `${(campaign.stats.processedLeads / campaign.stats.totalLeads) * 100 || 0}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Emails Sent</div>
                    <div className="text-white font-bold flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-indigo-400" />
                      {campaign.stats.emailsSent}
                    </div>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Replies</div>
                    <div className="text-white font-bold flex items-center gap-2">
                      <BarChart3 className="w-3.5 h-3.5 text-green-400" />
                      {campaign.stats.replied}
                    </div>
                  </div>
                </div>
              </div>

              <Link 
                to={`/outreach/${campaign._id}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold hover:bg-slate-700 hover:text-white transition-all"
              >
                View Campaign <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
