import React, { useState } from 'react';
import {
  Clock,
  Play,
  CheckCircle2,
  PauseCircle,
  AlertCircle,
  Calendar,
  Send,
  Building2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { ScheduledFollowUp } from '../types/index.ts';
import { api } from '../services/api.ts';

interface FollowUpsViewProps {
  followUps: ScheduledFollowUp[];
  onRefresh: () => void;
  onSelectLead: (leadId: string) => void;
}

export const FollowUpsView: React.FC<FollowUpsViewProps> = ({
  followUps,
  onRefresh,
  onSelectLead,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [runMessage, setRunMessage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const handleRunDue = async () => {
    setIsRunning(true);
    setRunMessage(null);
    try {
      const res = await api.runDueFollowUps();
      setRunMessage(`Executed ${res.executed} due follow-up step(s) immediately.`);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to trigger follow-up runner');
    } finally {
      setIsRunning(false);
    }
  };

  const filtered = followUps.filter((item) => {
    if (statusFilter === 'all') return true;
    return item.status === statusFilter;
  });

  const pendingCount = followUps.filter((f) => f.status === 'pending').length;
  const sentCount = followUps.filter((f) => f.status === 'sent').length;

  return (
    <div id="view-followups" className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            Automated Follow-Up Queue & Sequences
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Background workers check every 60 seconds to dispatch scheduled sequence steps. Automatically halts if the prospect replies or books a meeting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onRefresh}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            title="Refresh queue"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            id="btn-followups-run-due"
            onClick={handleRunDue}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white transition-colors shadow-2xs disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            {isRunning ? 'Dispatching...' : 'Dispatch Due Steps Now'}
          </button>
        </div>
      </div>

      {/* Execution Alert */}
      {runMessage && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{runMessage}</span>
          </div>
          <button
            onClick={() => setRunMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sequence Logic Overview Card */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
            Cadence Pipeline Architecture
          </span>
          <span className="text-[11px] text-slate-400">
            {pendingCount} Pending in Queue • {sentCount} Completed
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <div className="font-bold text-indigo-300 mb-1">Step 1 (Day 0)</div>
            <div className="text-slate-200 text-[11px]">Personalized Initial Pitch</div>
            <div className="text-[10px] text-slate-400 mt-1">Dispatched immediately</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <div className="font-bold text-indigo-300 mb-1">Step 2 (+2 Days)</div>
            <div className="text-slate-200 text-[11px]">Case Study & Value Lever</div>
            <div className="text-[10px] text-slate-400 mt-1">If no response received</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <div className="font-bold text-indigo-300 mb-1">Step 3 (+5 Days)</div>
            <div className="text-slate-200 text-[11px]">Decision Maker Clarification</div>
            <div className="text-[10px] text-slate-400 mt-1">Quick routing question</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <div className="font-bold text-indigo-300 mb-1">Step 4 (+8 Days)</div>
            <div className="text-slate-200 text-[11px]">Polite File Closure</div>
            <div className="text-[10px] text-slate-400 mt-1">Breakup & opt-out release</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1 scrollbar-none">
        {['all', 'pending', 'sent', 'paused', 'cancelled'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg font-medium capitalize whitespace-nowrap transition-colors min-h-[36px] ${
              statusFilter === st
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Follow-up Queue Table */}
      <div className="rounded-xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[650px]">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Step</th>
                <th className="py-3 px-3">Lead & Company</th>
                <th className="py-3 px-3">Subject</th>
                <th className="py-3 px-3">Scheduled For</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-xs">
                        #{item.stepNumber}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <div
                        onClick={() => onSelectLead(item.leadId)}
                        className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer"
                      >
                        {item.leadCompany}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.leadName} • {item.leadEmail}
                      </div>
                    </td>

                    <td className="py-3 px-3 font-medium text-slate-700 max-w-xs truncate">
                      {item.subject}
                    </td>

                    <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                      {new Date(item.scheduledAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          item.status === 'sent'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : item.status === 'paused'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectLead(item.leadId)}
                        className="text-xs text-indigo-600 hover:underline font-semibold"
                      >
                        View Lead
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No follow-ups matching current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
