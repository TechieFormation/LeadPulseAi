import React from 'react';
import {
  Send,
  Plus,
  Play,
  Pause,
  CheckCircle,
  Clock,
  Sparkles,
  BarChart,
  Users,
  Mail,
  Calendar,
} from 'lucide-react';
import { Campaign } from '../types/index.ts';
import { api } from '../services/api.ts';

interface CampaignsViewProps {
  campaigns: Campaign[];
  onRefresh: () => void;
  onOpenNewCampaign: () => void;
}

export const CampaignsView: React.FC<CampaignsViewProps> = ({
  campaigns,
  onRefresh,
  onOpenNewCampaign,
}) => {
  const handleToggleStatus = async (campaign: Campaign) => {
    const nextStatus = campaign.status === 'running' ? 'paused' : 'running';
    try {
      await api.updateCampaignStatus(campaign.id, nextStatus);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Status update failed');
    }
  };

  return (
    <div id="view-campaigns" className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Send className="w-5 h-5 text-indigo-600" />
            Outreach Campaigns & Sequences
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Automated multi-touch cold email sequences, AI personalizations, and reply tracking.
          </p>
        </div>

        <button
          id="btn-campaigns-new"
          onClick={onOpenNewCampaign}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Campaign
        </button>
      </div>

      {/* Campaigns List */}
      <div className="space-y-4">
        {campaigns.length > 0 ? (
          campaigns.map((camp) => {
            const sent = camp.stats?.sent || 0;
            const opened = camp.stats?.opened || 0;
            const replied = camp.stats?.replied || 0;
            const interested = camp.stats?.interested || 0;
            const meetings = camp.stats?.meetings || 0;

            const openRate = sent > 0 ? Math.round((opened / sent) * 100) : 0;
            const replyRate = sent > 0 ? Math.round((replied / sent) * 100) : 0;

            return (
              <div
                key={camp.id}
                className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {camp.name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          camp.status === 'running'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {camp.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                      <span>Sender: <strong className="text-slate-700">{camp.senderEmail}</strong></span>
                      <span>•</span>
                      <span>Sequence: <strong>{camp.sequenceName || 'Standard B2B'}</strong></span>
                      <span>•</span>
                      <span>Tone: <strong className="capitalize">{camp.personalizationTone}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id={`btn-toggle-camp-${camp.id}`}
                      onClick={() => handleToggleStatus(camp)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        camp.status === 'running'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      {camp.status === 'running' ? (
                        <>
                          <Pause className="w-3.5 h-3.5" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" /> Resume
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-400 block font-medium">Dispatched</span>
                    <span className="text-lg font-bold text-slate-900">{sent} emails</span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-400 block font-medium">Opened</span>
                    <span className="text-lg font-bold text-slate-900">{opened}</span>
                    <span className="text-[10px] text-slate-500 font-semibold ml-1">({openRate}%)</span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-400 block font-medium">Replies</span>
                    <span className="text-lg font-bold text-indigo-600">{replied}</span>
                    <span className="text-[10px] text-slate-500 font-semibold ml-1">({replyRate}%)</span>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100">
                    <span className="text-[11px] text-emerald-700 block font-medium">Interested</span>
                    <span className="text-lg font-bold text-emerald-700">{interested}</span>
                  </div>

                  <div className="p-3 rounded-lg bg-purple-50/50 border border-purple-100">
                    <span className="text-[11px] text-purple-700 block font-medium">Meetings Booked</span>
                    <span className="text-lg font-bold text-purple-700">{meetings}</span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 space-y-3">
            <Send className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No campaigns launched yet</h3>
            <p className="text-xs text-slate-400">
              Create your first multi-step cold outreach sequence to engage prospects.
            </p>
            <button
              onClick={onOpenNewCampaign}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Create Campaign
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
