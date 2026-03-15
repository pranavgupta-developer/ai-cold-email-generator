import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../lib/axios.js';
import LoadingState from '../components/common/LoadingState.jsx';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Users, 
  Mail, 
  Linkedin, 
  BarChart3, 
  MoreVertical,
  ChevronRight,
  ExternalLink,
  MessageCircle
} from 'lucide-react';

export default function CampaignDetailsPage() {
  const { id } = useParams();

  const { data: campaign, isLoading: isLoadingCampaign } = useQuery({
    queryKey: ['campaign', id],
    queryFn: async () => {
      const res = await axiosInstance.get(`/campaigns/${id}`);
      return res.data.data;
    },
  });

  const { data: leads, isLoading: isLoadingLeads } = useQuery({
    queryKey: ['campaign-leads', id],
    queryFn: async () => {
      const res = await axiosInstance.get(`/campaigns/${id}/leads`);
      return res.data.data;
    },
  });

  if (isLoadingCampaign) return <LoadingState message="Loading campaign details..." />;

  const stats = [
    { label: 'Total Leads', value: campaign.stats.totalLeads, icon: <Users className="w-5 h-5 text-indigo-400" />, bg: 'bg-indigo-500/10' },
    { label: 'Processed', value: campaign.stats.processedLeads, icon: <BarChart3 className="w-5 h-5 text-amber-400" />, bg: 'bg-amber-500/10' },
    { label: 'Emails Sent', value: campaign.stats.emailsSent, icon: <Mail className="w-5 h-5 text-green-400" />, bg: 'bg-green-500/10' },
    { label: 'LinkedIn DMs', value: campaign.stats.linkedinSent, icon: <Linkedin className="w-5 h-5 text-blue-400" />, bg: 'bg-blue-500/10' },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      
      {/* Breadcrumbs & Actions */}
      <div className="flex items-center justify-between mb-8">
        <Link to="/outreach" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group">
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Campaigns
        </Link>
        <button className="p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800 border border-slate-700">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Campaign Header Card */}
      <div className="glass-card p-8 mb-8 border-indigo-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-500/5 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
             <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
               campaign.status === 'active' ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-amber-400 bg-amber-400/10 border-amber-400/20'
             }`}>
              {campaign.status}
            </span>
            <span className="text-slate-500 text-xs italic">Created on {new Date(campaign.createdAt).toLocaleDateString()}</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">{campaign.name}</h1>
          <p className="text-slate-400 max-w-3xl leading-relaxed italic border-l-2 border-indigo-500/30 pl-4 py-1">
            "{campaign.prompt}"
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-6 border-white/5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 ${stat.bg} rounded-xl`}>
                {stat.icon}
              </div>
            </div>
            <div className="text-slate-500 text-sm font-medium mb-1">{stat.label}</div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Leads Section */}
      <div className="glass-card border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-slate-900/40">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" /> Lead List
          </h2>
          <div className="flex items-center gap-4">
             <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search leads..." 
                  className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-xs text-white focus:border-indigo-500 outline-none w-64"
                />
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest pl-8">Lead</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Company & Role</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right pr-8">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingLeads ? (
                <tr><td colSpan="4" className="p-12 text-center text-slate-500 italic">Fetching leads...</td></tr>
              ) : leads?.length === 0 ? (
                <tr><td colSpan="4" className="p-12 text-center text-slate-500 italic">No leads found for this campaign.</td></tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead._id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 pl-8">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-white">{lead.name}</span>
                        <span className="text-xs text-slate-500">{lead.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-300">{lead.company}</span>
                        <span className="text-xs text-slate-500">{lead.jobTitle}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        lead.status === 'completed' ? 'text-green-400 bg-green-400/10' :
                        lead.status === 'processing' ? 'text-amber-400 bg-amber-400/10' : 'text-slate-400 bg-slate-400/10'
                      }`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-8">
                      <div className="flex items-center justify-end gap-3">
                        {lead.linkedinUrl && (
                          <a href={lead.linkedinUrl} target="_blank" rel="noreferrer" className="p-2 text-slate-500 hover:text-blue-400 transition-colors">
                            <Linkedin className="w-4 h-4" />
                          </a>
                        )}
                        <button className="p-2 text-slate-500 hover:text-indigo-400 transition-colors">
                          <MessageCircle className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all">
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
