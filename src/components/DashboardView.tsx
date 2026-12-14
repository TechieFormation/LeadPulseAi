import React from 'react';
import {
  Users,
  Send,
  MailCheck,
  TrendingUp,
  Clock,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Search,
  Plus,
  Play,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DashboardStats, Campaign, EmailAccount, LeadActivity } from '../types/index.ts';

interface DashboardViewProps {
  stats: DashboardStats;
  trendData: Array<{ day: string; sent: number; replies: number; meetings: number }>;
  campaigns: Campaign[];
  accounts: EmailAccount[];
  recentActivities: LeadActivity[];
  onNavigate: (tab: any) => void;
  onOpenNewCampaign: () => void;
  onRunDueFollowUps: () => void;
  onSelectLead: (leadId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  trendData,
  campaigns,
  accounts,
  recentActivities,
  onNavigate,
  onOpenNewCampaign,
  onRunDueFollowUps,
  onSelectLead,
}) => {
  return (
    <div id="view-dashboard" className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Welcome Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-sm border border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              Autonomous Sales Pipeline
            </span>
            <span className="text-xs text-slate-400">Gemini 3.8 Flash Active</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Sales Outreach & Lead Intelligence Overview
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Discover B2B prospects, generate verified email sequences, classify replies with AI, and book Google Calendar meetings automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="btn-dash-find-leads"
            onClick={() => onNavigate('finder')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors shadow-2xs"
          >
            <Search className="w-3.5 h-3.5 text-indigo-400" />
            Find New Leads
          </button>
          <button
            id="btn-dash-new-campaign"
            onClick={onOpenNewCampaign}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Launch Campaign
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Leads */}
        <div
          id="kpi-total-leads"
          onClick={() => onNavigate('crm')}
          className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total CRM Leads</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {stats.totalLeads}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 flex items-center">
              +{stats.newLeads} new
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {stats.contactedLeads} contacted in campaigns
          </div>
        </div>

        {/* Emails Sent & Reply Rate */}
        <div
          id="kpi-emails-sent"
          onClick={() => onNavigate('campaigns')}
          className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Emails Sent</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Send className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {stats.emailsSent}
            </span>
            <span className="text-[11px] font-semibold text-indigo-600">
              {stats.replyRate}% reply rate
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {stats.repliesReceived} replies received
          </div>
        </div>

        {/* Positive Intent & Replies */}
        <div
          id="kpi-positive-replies"
          onClick={() => onNavigate('inbox')}
          className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Positive Replies</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <MailCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {stats.positiveReplies}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">
              {stats.positiveRate}% interest
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Classified via AI intent analyzer
          </div>
        </div>

        {/* Meetings Booked */}
        <div
          id="kpi-meetings-booked"
          onClick={() => onNavigate('calendar')}
          className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Meetings Booked</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Calendar className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {stats.meetingsBooked}
            </span>
            <span className="text-[11px] font-semibold text-purple-600">
              {stats.wonDeals} deals won
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Google Calendar synchronized
          </div>
        </div>
      </div>

      {/* Main Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Activity Trend Chart */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Weekly Outreach & Reply Performance
              </h3>
              <p className="text-xs text-slate-400">
                Outbound emails dispatched vs prospect replies and meetings booked
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                Sent
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                Replies
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                Meetings
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorReplies" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sent"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorSent)"
                  name="Emails Sent"
                />
                <Area
                  type="monotone"
                  dataKey="replies"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorReplies)"
                  name="Replies"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Follow-up Queue & Account Health */}
        <div className="space-y-6">
          {/* Follow-ups Due Card */}
          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Follow-up Automation</h3>
              </div>
              <span className="text-xs px-2 py-0.5 rounded font-bold bg-amber-100 text-amber-700">
                {stats.followUpsDue} Due
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sequences auto-dispatch scheduled step reminders every 60 seconds unless the lead responds or unsubscribes.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                id="btn-dash-run-followups"
                onClick={onRunDueFollowUps}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white transition-colors"
              >
                <Play className="w-3 h-3 fill-current" />
                Run Due Now
              </button>
              <button
                id="btn-dash-view-followups"
                onClick={() => onNavigate('followups')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View Queue <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Email Account Usage */}
          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Email Account Limits</h3>
            <div className="space-y-3">
              {accounts.map((acc) => {
                const percent = Math.min(100, Math.round((acc.sentToday / acc.dailyLimit) * 100));
                return (
                  <div key={acc.id} className="text-xs">
                    <div className="flex items-center justify-between mb-1 text-slate-700 font-medium">
                      <span className="truncate max-w-[170px]">{acc.email}</span>
                      <span className="text-slate-400 font-mono">
                        {acc.sentToday}/{acc.dailyLimit}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Active Campaigns & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Campaigns Table */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Campaign Performance</h3>
            <button
              onClick={() => onNavigate('campaigns')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              All Campaigns <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[480px]">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-y border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Campaign</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Sent</th>
                  <th className="py-2.5 px-3">Replies</th>
                  <th className="py-2.5 px-3">Interested</th>
                  <th className="py-2.5 px-3">Meetings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.slice(0, 4).map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {c.name}
                      <div className="text-[10px] text-slate-400 font-normal">
                        Tone: {c.personalizationTone} • {c.sequenceName || 'Multi-step'}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          c.status === 'running'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700">{c.stats?.sent || 0}</td>
                    <td className="py-3 px-3 font-mono text-slate-700">{c.stats?.replied || 0}</td>
                    <td className="py-3 px-3 font-mono text-emerald-600 font-semibold">
                      {c.stats?.interested || 0}
                    </td>
                    <td className="py-3 px-3 font-mono text-purple-600 font-semibold">
                      {c.stats?.meetings || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Recent CRM Activity</h3>
          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {recentActivities.slice(0, 6).map((act) => (
              <div
                key={act.id}
                onClick={() => onSelectLead(act.leadId)}
                className="p-2.5 rounded-lg border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {act.title}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(act.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {act.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
