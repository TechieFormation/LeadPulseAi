import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Download,
  CheckCircle2,
  Mail,
  Users,
  Calendar,
  Award,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { DashboardStats, Campaign } from '../types/index.ts';

interface AnalyticsViewProps {
  stats: DashboardStats;
  funnelData: Array<{ stage: string; count: number; rate: string }>;
  trendData: Array<{ day: string; sent: number; replies: number; meetings: number }>;
  campaigns: Campaign[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  stats,
  funnelData,
  trendData,
  campaigns,
}) => {
  const handleExportAnalyticsReport = () => {
    const reportText = `LeadPulse AI Sales Outreach Report
Generated: ${new Date().toLocaleString()}

CONVERSION FUNNEL:
${funnelData.map((f) => `${f.stage}: ${f.count} (${f.rate})`).join('\n')}

PERFORMANCE METRICS:
Total Leads: ${stats.totalLeads}
Emails Sent: ${stats.emailsSent}
Replies Received: ${stats.repliesReceived} (${stats.replyRate}%)
Positive Replies: ${stats.positiveReplies} (${stats.positiveRate}%)
Meetings Booked: ${stats.meetingsBooked}
Deals Won: ${stats.wonDeals} (${stats.conversionRate}%)
`;
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `leadpulse_analytics_${Date.now()}.txt`;
    link.click();
  };

  return (
    <div id="view-analytics" className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Outreach Analytics & Conversion Funnel
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete attribution from public discovery to closed deals and revenue metrics.
          </p>
        </div>

        <button
          id="btn-export-analytics"
          onClick={handleExportAnalyticsReport}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          Export Report
        </button>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Outbound Velocity</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.emailsSent}</div>
          <span className="text-[11px] text-slate-400">Total personalized emails</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Prospect Reply Rate</span>
          <div className="text-2xl font-bold text-indigo-600 mt-1">{stats.replyRate}%</div>
          <span className="text-[11px] text-emerald-600 font-semibold">Above 18% benchmark</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Positive Sentiment</span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.positiveRate}%</div>
          <span className="text-[11px] text-slate-400">Qualified buying intent</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Discovery &rarr; Won Ratio</span>
          <div className="text-2xl font-bold text-purple-600 mt-1">{stats.conversionRate}%</div>
          <span className="text-[11px] text-purple-600 font-semibold">{stats.wonDeals} deals closed</span>
        </div>
      </div>

      {/* Conversion Funnel Visualization Card */}
      <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            End-to-End Sales Conversion Funnel
          </h3>
          <p className="text-xs text-slate-400">
            Conversion efficiency through each milestone of the sales pipeline
          </p>
        </div>

        <div className="space-y-3 pt-2">
          {funnelData.map((stage, idx) => {
            const max = funnelData[0]?.count || 1;
            const pct = Math.max(8, Math.round((stage.count / max) * 100));
            return (
              <div key={stage.stage} className="text-xs space-y-1">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    {stage.stage}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-900 font-bold">{stage.count} leads</span>
                    <span className="text-slate-400 text-[11px] w-12 text-right">
                      {stage.rate}
                    </span>
                  </div>
                </div>

                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      idx === 0
                        ? 'bg-slate-400'
                        : idx === 1
                        ? 'bg-blue-500'
                        : idx === 2
                        ? 'bg-indigo-500'
                        : idx === 3
                        ? 'bg-emerald-500'
                        : idx === 4
                        ? 'bg-purple-500'
                        : 'bg-teal-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Outreach Volume by Day Chart */}
      <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Daily Activity & Response Velocity
          </h3>
          <p className="text-xs text-slate-400">
            Comparison of emails sent against prospect replies
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="sent" fill="#6366f1" radius={[4, 4, 0, 0]} name="Dispatched" />
              <Bar dataKey="replies" fill="#10b981" radius={[4, 4, 0, 0]} name="Replies" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Campaign Leaderboard */}
      <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Campaign Leaderboard</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[500px]">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Campaign Name</th>
                <th className="py-2.5 px-3">Sent</th>
                <th className="py-2.5 px-3">Reply Rate</th>
                <th className="py-2.5 px-3">Interested Rate</th>
                <th className="py-2.5 px-3">Meetings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaigns.map((c) => {
                const sent = c.stats?.sent || 1;
                const repRate = Math.round(((c.stats?.replied || 0) / sent) * 100);
                const intRate = Math.round(((c.stats?.interested || 0) / sent) * 100);
                return (
                  <tr key={c.id}>
                    <td className="py-3 px-3 font-bold text-slate-900">{c.name}</td>
                    <td className="py-3 px-3 font-mono text-slate-700">{c.stats?.sent || 0}</td>
                    <td className="py-3 px-3 font-semibold text-indigo-600">{repRate}%</td>
                    <td className="py-3 px-3 font-semibold text-emerald-600">{intRate}%</td>
                    <td className="py-3 px-3 font-semibold text-purple-600">{c.stats?.meetings || 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
