import React, { useState } from 'react';
import {
  Inbox,
  Sparkles,
  Send,
  Calendar,
  CheckCircle2,
  Clock,
  Building2,
  Mail,
  User,
  AlertCircle,
  HelpCircle,
  DollarSign,
  UserX,
  Plane,
  ChevronRight,
  Plus,
  ArrowLeft,
} from 'lucide-react';
import { InboxMessage, Lead, SystemSettings } from '../types/index.ts';
import { api } from '../services/api.ts';

interface InboxViewProps {
  messages: InboxMessage[];
  leads: Lead[];
  settings: SystemSettings;
  onRefresh: () => void;
  onOpenScheduleMeeting: (lead: Lead) => void;
  onSelectLead: (leadId: string) => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  messages,
  leads,
  settings,
  onRefresh,
  onOpenScheduleMeeting,
  onSelectLead,
}) => {
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
    messages[0]?.id || null
  );
  const [mobileActivePane, setMobileActivePane] = useState<'list' | 'detail'>('list');

  const [replyBody, setReplyBody] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);

  // Simulation modal
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simLeadId, setSimLeadId] = useState(leads[0]?.id || '');
  const [simSubject, setSimSubject] = useState('Re: Quick inquiry regarding your client pipeline');
  const [simBody, setSimBody] = useState(
    'Hi Alex, thanks for reaching out. Yes, we would be interested in learning more about your system. Could we chat tomorrow around 2pm or send your booking calendar?'
  );
  const [simClassification, setSimClassification] = useState('Meeting Request');
  const [simulating, setSimulating] = useState(false);

  const activeMessage =
    messages.find((m) => m.id === selectedMessageId) || messages[0] || null;

  // Find associated CRM lead
  const currentLead = activeMessage
    ? leads.find((l) => l.id === activeMessage.leadId) || null
    : null;

  const handleSelectMessage = async (msg: InboxMessage) => {
    setSelectedMessageId(msg.id);
    setReplySubject(msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`);
    setReplyBody(msg.aiSuggestedReply || '');
    setMobileActivePane('detail');

    if (!msg.isRead) {
      await api.markMessageRead(msg.id);
      onRefresh();
    }
  };

  const handleGenerateAiReply = async () => {
    if (!activeMessage) return;
    setIsDrafting(true);
    try {
      const res = await api.aiDraftReply({
        leadId: activeMessage.leadId,
        inboundMessage: activeMessage.body,
        classification: activeMessage.classification || 'Interested',
      });
      setReplySubject(res.subject);
      setReplyBody(res.body);
    } catch (err: any) {
      alert(err.message || 'AI Reply generation failed');
    } finally {
      setIsDrafting(false);
    }
  };

  const handleSendReply = async () => {
    if (!activeMessage || !replyBody.trim()) return;
    setIsSending(true);
    try {
      await api.sendReply({
        messageId: activeMessage.id,
        leadId: activeMessage.leadId,
        subject: replySubject,
        body: replyBody,
      });
      alert('Reply sent successfully!');
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to send reply');
    } finally {
      setIsSending(false);
    }
  };

  const handleSimulateInbound = async (e: React.FormEvent) => {
    e.preventDefault();
    setSimulating(true);
    try {
      const newMsg = await api.simulateInbound({
        leadId: simLeadId,
        subject: simSubject,
        body: simBody,
        classification: simClassification,
      });
      setShowSimulateModal(false);
      onRefresh();
      setSelectedMessageId(newMsg.id);
      setReplySubject(`Re: ${newMsg.subject}`);
      setReplyBody(newMsg.aiSuggestedReply || '');
    } catch (err: any) {
      alert(err.message || 'Simulation failed');
    } finally {
      setSimulating(false);
    }
  };

  const getClassificationBadge = (cat?: string) => {
    switch (cat) {
      case 'Meeting Request':
        return {
          bg: 'bg-purple-100 text-purple-800 border-purple-200',
          icon: Calendar,
        };
      case 'Interested':
        return {
          bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          icon: CheckCircle2,
        };
      case 'Pricing':
        return {
          bg: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: DollarSign,
        };
      case 'Question':
        return {
          bg: 'bg-amber-100 text-amber-800 border-amber-200',
          icon: HelpCircle,
        };
      case 'Unsubscribe':
        return {
          bg: 'bg-rose-100 text-rose-800 border-rose-200',
          icon: UserX,
        };
      case 'Out of Office':
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: Plane,
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: Mail,
        };
    }
  };

  return (
    <div id="view-inbox" className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Inbox className="w-5 h-5 text-indigo-600" />
            Inbox & AI Reply Assistant
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time prospect replies classified with Gemini 3.8 Flash. Approve AI-suggested responses or book Google Calendar meetings.
          </p>
        </div>

        <button
          id="btn-inbox-simulate"
          onClick={() => setShowSimulateModal(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          Simulate Prospect Reply (Test AI)
        </button>
      </div>

      {/* Main Split-View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
        {/* Left Thread List: 5 Cols */}
        <div
          className={`${
            mobileActivePane === 'detail' ? 'hidden lg:flex' : 'flex'
          } lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex-col overflow-hidden`}
        >
          <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Conversations ({messages.length})
            </span>
            <span className="text-[11px] text-slate-400 font-medium">Auto-sorted by intent</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {messages.length > 0 ? (
              messages.map((msg) => {
                const isSelected = msg.id === selectedMessageId;
                const badge = getClassificationBadge(msg.classification);
                const BadgeIcon = badge.icon;
                return (
                  <div
                    key={msg.id}
                    onClick={() => handleSelectMessage(msg)}
                    className={`p-4 transition-colors cursor-pointer space-y-1.5 min-h-[48px] ${
                      isSelected
                        ? 'bg-indigo-50/40 border-l-4 border-l-indigo-600'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900 truncate">
                        {msg.leadName} ({msg.leadCompany})
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {new Date(msg.receivedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${badge.bg}`}
                      >
                        <BadgeIcon className="w-3 h-3" />
                        {msg.classification}
                      </span>
                      {msg.sentiment === 'positive' && (
                        <span className="text-[10px] font-bold text-emerald-600">★ High Intent</span>
                      )}
                    </div>

                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {msg.subject}
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {msg.body}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                No replies received yet. Launch a campaign or click "Simulate Prospect Reply".
              </div>
            )}
          </div>
        </div>

        {/* Right Active Message & AI Reply Composer: 7 Cols */}
        <div
          className={`${
            mobileActivePane === 'list' ? 'hidden lg:flex' : 'flex'
          } lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex-col overflow-hidden`}
        >
          {/* Mobile Back Button Bar */}
          <div className="lg:hidden p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <button
              onClick={() => setMobileActivePane('list')}
              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 p-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to all conversations
            </button>
            <span className="text-[11px] text-slate-500 font-medium truncate max-w-[140px]">
              {activeMessage ? activeMessage.leadCompany : ''}
            </span>
          </div>

          {activeMessage ? (
            <div className="flex-1 flex flex-col overflow-y-auto">
              {/* Message Header */}
              <div className="p-5 border-b border-slate-200 bg-slate-50/40 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {activeMessage.subject}
                    </h3>
                    <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                      <span>From: <strong>{activeMessage.senderEmail}</strong></span>
                      <span>•</span>
                      <span>To: <strong>{activeMessage.recipientEmail}</strong></span>
                    </div>
                  </div>

                  {currentLead && (
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        onClick={() => onSelectLead(currentLead.id)}
                        className="px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      >
                        CRM Dossier
                      </button>
                      <button
                        onClick={() => onOpenScheduleMeeting(currentLead)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-2xs"
                      >
                        <Calendar className="w-3.5 h-3.5" /> Book Call
                      </button>
                    </div>
                  )}
                </div>

                {/* AI Intent Card */}
                <div className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <span className="font-bold text-indigo-950">AI Intent Classification: </span>
                      <span className="font-semibold text-indigo-700">
                        {activeMessage.classification}
                      </span>
                      <span className="text-[11px] text-slate-500 ml-1">
                        ({Math.round((activeMessage.confidenceScore || 0.9) * 100)}% confidence)
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    {activeMessage.sentiment} sentiment
                  </span>
                </div>
              </div>

              {/* Message Body */}
              <div className="p-5 flex-1 space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-800 whitespace-pre-line leading-relaxed">
                  {activeMessage.body}
                </div>

                {/* AI Suggestion & Composer */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      AI Suggested Response (Google Meet Link Included)
                    </span>
                    <button
                      id="btn-inbox-regenerate-ai"
                      onClick={handleGenerateAiReply}
                      disabled={isDrafting}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                    >
                      {isDrafting ? 'Drafting...' : 'Regenerate with AI'}
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Reply Message (Edit or Approve)
                    </label>
                    <textarea
                      id="textarea-reply-body"
                      rows={7}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Type your response or edit the AI draft..."
                      className="w-full p-3 rounded-lg border border-slate-200 text-xs font-sans text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="text-[11px] text-slate-400">
                      Sending from: <strong>{activeMessage.recipientEmail}</strong>
                    </div>

                    <button
                      id="btn-inbox-send-reply"
                      onClick={handleSendReply}
                      disabled={isSending || !replyBody.trim()}
                      className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs disabled:opacity-40"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isSending ? 'Sending...' : 'Approve & Send Reply'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-xs p-6">
              Select an email thread from the inbox to review prospect replies and AI suggestions.
            </div>
          )}
        </div>
      </div>

      {/* Simulate Inbound Reply Modal */}
      {showSimulateModal && (
        <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Simulate Prospect Reply (AI Intent Classification Demo)
                </h3>
              </div>
              <button
                onClick={() => setShowSimulateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSimulateInbound} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Select CRM Lead
                </label>
                <select
                  value={simLeadId}
                  onChange={(e) => setSimLeadId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.companyName} ({l.contactName || 'Decision Maker'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Simulation Scenario / Classification
                </label>
                <select
                  value={simClassification}
                  onChange={(e) => {
                    setSimClassification(e.target.value);
                    if (e.target.value === 'Meeting Request') {
                      setSimBody('Hi Alex, could we schedule a 15-minute Google Meet call this Thursday at 2:00 PM EST? Or send over your booking calendar link.');
                    } else if (e.target.value === 'Pricing') {
                      setSimBody('Hi, what are your pricing packages for enterprise rollouts, and is onboarding included?');
                    } else if (e.target.value === 'Unsubscribe') {
                      setSimBody('Please remove our company from your contact list and unsubscribe.');
                    } else {
                      setSimBody('This sounds very interesting. How does your automated follow-up integrate with our existing CRM?');
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Meeting Request">Meeting Request ("Let's book a call Thursday")</option>
                  <option value="Interested">Interested ("Sounds very interesting, tell me more")</option>
                  <option value="Pricing">Pricing Inquiry ("What does this cost?")</option>
                  <option value="Question">Technical Question ("How do you integrate?")</option>
                  <option value="Unsubscribe">Unsubscribe ("Remove me from your list")</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Inbound Email Subject
                </label>
                <input
                  type="text"
                  value={simSubject}
                  onChange={(e) => setSimSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Prospect Inbound Message Body
                </label>
                <textarea
                  rows={4}
                  value={simBody}
                  onChange={(e) => setSimBody(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSimulateModal(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={simulating}
                  className="px-4 py-1.5 rounded-lg font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {simulating ? 'Simulating...' : 'Inject Inbound Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
