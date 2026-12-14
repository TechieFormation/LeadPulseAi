import React, { useState, useEffect } from 'react';
import {
  X,
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Calendar,
  Sparkles,
  Send,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Edit2,
  Save,
  Tag,
  MessageSquare,
} from 'lucide-react';
import { Lead, LeadActivity, LeadStatus } from '../types/index.ts';
import { api } from '../services/api.ts';

interface LeadDetailDrawerProps {
  leadId: string | null;
  onClose: () => void;
  onLeadUpdated: () => void;
  onLeadDeleted: () => void;
  onOpenScheduleMeeting: (lead: Lead) => void;
}

export const LeadDetailDrawer: React.FC<LeadDetailDrawerProps> = ({
  leadId,
  onClose,
  onLeadUpdated,
  onLeadDeleted,
  onOpenScheduleMeeting,
}) => {
  const [lead, setLead] = useState<(Lead & { activities: LeadActivity[] }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Lead>>({});

  // AI Research State
  const [isResearching, setIsResearching] = useState(false);
  const [aiAngle, setAiAngle] = useState<string | null>(null);

  // AI Email Personalization State
  const [isPersonalizing, setIsPersonalizing] = useState(false);
  const [personalizedDraft, setPersonalizedDraft] = useState<{
    subject: string;
    body: string;
    reasoning: string;
  } | null>(null);
  const [selectedTone, setSelectedTone] = useState<'professional' | 'friendly' | 'concise' | 'sales_focused'>('professional');

  useEffect(() => {
    if (!leadId) {
      setLead(null);
      return;
    }
    loadLead(leadId);
  }, [leadId]);

  const loadLead = async (id: string) => {
    setLoading(true);
    try {
      const data = await api.getLeadById(id);
      setLead(data);
      setEditForm(data);
    } catch (err: any) {
      alert(err.message || 'Failed to load lead details');
    } finally {
      setLoading(false);
    }
  };

  if (!leadId) return null;

  const handleStatusChange = async (newStatus: LeadStatus) => {
    if (!lead) return;
    try {
      const updated = await api.updateLead(lead.id, { status: newStatus });
      setLead((prev) => (prev ? { ...prev, status: newStatus } : null));
      onLeadUpdated();
    } catch (err: any) {
      alert(err.message || 'Status update failed');
    }
  };

  const handleSaveEdits = async () => {
    if (!lead) return;
    try {
      const updated = await api.updateLead(lead.id, editForm);
      setLead((prev) => (prev ? { ...prev, ...editForm } : null));
      setIsEditing(false);
      onLeadUpdated();
    } catch (err: any) {
      alert(err.message || 'Save failed');
    }
  };

  const handleDelete = async () => {
    if (!lead) return;
    if (confirm(`Are you sure you want to delete ${lead.companyName} from the CRM?`)) {
      try {
        await api.deleteLead(lead.id);
        onLeadDeleted();
        onClose();
      } catch (err: any) {
        alert(err.message || 'Delete failed');
      }
    }
  };

  const handleRunAiResearch = async () => {
    if (!lead) return;
    setIsResearching(true);
    try {
      const res = await api.aiResearchLead({
        leadId: lead.id,
        companyName: lead.companyName,
        category: lead.category,
        website: lead.website,
        city: lead.city,
      });
      setLead((prev) =>
        prev
          ? {
              ...prev,
              researchSummary: res.summary,
              icebreakers: res.icebreakers,
              painPoints: res.painPoints,
            }
          : null
      );
      setAiAngle(res.recommendedAngle);
      onLeadUpdated();
    } catch (err: any) {
      alert(err.message || 'AI Research failed');
    } finally {
      setIsResearching(false);
    }
  };

  const handleGeneratePersonalizedEmail = async () => {
    if (!lead) return;
    setIsPersonalizing(true);
    try {
      const res = await api.aiPersonalizeEmail({
        leadId: lead.id,
        tone: selectedTone,
      });
      setPersonalizedDraft(res);
    } catch (err: any) {
      alert(err.message || 'AI Email Personalization failed');
    } finally {
      setIsPersonalizing(false);
    }
  };

  const statusOptions: LeadStatus[] = [
    'New',
    'Contacted',
    'Replied',
    'Interested',
    'Meeting Scheduled',
    'Won',
    'Lost',
    'Unsubscribed',
  ];

  return (
    <div
      id="lead-detail-drawer-overlay"
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/40 z-50 flex justify-end transition-opacity backdrop-blur-2xs"
    >
      <div
        id="lead-detail-drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl md:max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200"
      >
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 leading-tight truncate">
                {lead?.companyName || 'Loading Lead...'}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {lead?.category} • {lead?.city}, {lead?.state}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-drawer-close"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Scroll Container */}
        {loading || !lead ? (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
            Loading lead profile...
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* Quick Status Bar & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Stage:</span>
                <select
                  id="select-lead-stage"
                  value={lead.status}
                  onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                  className="text-xs font-bold rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-lead-schedule-meeting"
                  onClick={() => onOpenScheduleMeeting(lead)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white transition-colors shadow-2xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Book Meeting
                </button>
                <button
                  id="btn-lead-edit-toggle"
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  {isEditing ? 'Cancel Edit' : 'Edit'}
                </button>
              </div>
            </div>

            {/* Editable Info / Profile Card */}
            {isEditing ? (
              <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/20 space-y-3 text-xs">
                <h4 className="font-bold text-slate-800">Edit Lead Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Company Name</label>
                    <input
                      type="text"
                      value={editForm.companyName || ''}
                      onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Contact Name</label>
                    <input
                      type="text"
                      value={editForm.contactName || ''}
                      onChange={(e) => setEditForm({ ...editForm, contactName: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Email Address</label>
                    <input
                      type="email"
                      value={editForm.email || ''}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Phone</label>
                    <input
                      type="text"
                      value={editForm.phone || ''}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Website</label>
                    <input
                      type="text"
                      value={editForm.website || ''}
                      onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">City & State</label>
                    <input
                      type="text"
                      value={editForm.city || ''}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Notes & Context</label>
                  <textarea
                    rows={2}
                    value={editForm.notes || ''}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    className="w-full mt-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                </div>
                <button
                  id="btn-lead-save-edits"
                  onClick={handleSaveEdits}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
                >
                  <Save className="w-3.5 h-3.5" /> Save Changes
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl border border-slate-200/80 bg-white text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block">Decision Maker</span>
                  <span className="font-semibold text-slate-800">
                    {lead.contactName || 'Not specified'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Verified Business Email</span>
                  <span className="font-semibold text-indigo-600 truncate block">
                    {lead.email || 'None on file'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Phone</span>
                  <span className="text-slate-700">{lead.phone || 'Switchboard pending'}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Website</span>
                  {lead.website ? (
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:underline flex items-center gap-1 truncate"
                    >
                      {lead.website} <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                  {lead.tags?.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600"
                    >
                      #{t}
                    </span>
                  ))}
                  {lead.notes && (
                    <p className="w-full text-slate-600 text-[11px] mt-1 bg-amber-50/60 p-2 rounded border border-amber-200/50">
                      <strong>Notes:</strong> {lead.notes}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* AI Lead Intelligence Section */}
            <div className="p-4 rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/40 via-white to-indigo-50/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    AI Lead Research & Dossier (Gemini 3.8 Flash)
                  </h4>
                </div>
                <button
                  id="btn-run-ai-research"
                  onClick={handleRunAiResearch}
                  disabled={isResearching}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-50 shadow-2xs"
                >
                  <Sparkles className="w-3 h-3" />
                  {isResearching ? 'Analyzing...' : 'Run AI Research'}
                </button>
              </div>

              {lead.researchSummary ? (
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase">
                      Company Synthesis
                    </span>
                    <p className="text-slate-700 mt-0.5 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                      {lead.researchSummary}
                    </p>
                  </div>

                  {lead.icebreakers && lead.icebreakers.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 uppercase">
                        AI Recommended Icebreakers
                      </span>
                      <ul className="mt-1 space-y-1">
                        {lead.icebreakers.map((ice, i) => (
                          <li
                            key={i}
                            className="bg-white p-2 rounded border border-slate-200 text-slate-700 flex items-start gap-2"
                          >
                            <span className="text-indigo-600 font-bold">•</span>
                            <span>{ice}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {lead.painPoints && lead.painPoints.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 uppercase">
                        Predicted Strategic Pain Points
                      </span>
                      <ul className="mt-1 space-y-1">
                        {lead.painPoints.map((p, i) => (
                          <li
                            key={i}
                            className="bg-white p-2 rounded border border-slate-200 text-slate-700 flex items-start gap-2"
                          >
                            <span className="text-amber-500 font-bold">•</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 text-center rounded-lg bg-white/70 border border-slate-200/80 text-xs text-slate-500">
                  Click <strong>Run AI Research</strong> to generate real-time market positioning, buyer pain points, and cold outreach icebreakers for this company.
                </div>
              )}
            </div>

            {/* AI Email Personalization Playground */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-bold text-slate-900">
                    Draft Personalized Email for {lead.contactName || lead.companyName}
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedTone}
                    onChange={(e: any) => setSelectedTone(e.target.value)}
                    className="text-[11px] px-2 py-1 rounded border border-slate-200 bg-white text-slate-700"
                  >
                    <option value="professional">Tone: Professional</option>
                    <option value="friendly">Tone: Friendly</option>
                    <option value="concise">Tone: Concise</option>
                    <option value="sales_focused">Tone: Sales-Focused</option>
                  </select>

                  <button
                    id="btn-lead-personalize-email"
                    onClick={handleGeneratePersonalizedEmail}
                    disabled={isPersonalizing}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    {isPersonalizing ? 'Drafting...' : 'Personalize with AI'}
                  </button>
                </div>
              </div>

              {personalizedDraft && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="font-semibold text-slate-800">
                    Subject: {personalizedDraft.subject}
                  </div>
                  <div className="whitespace-pre-line text-slate-700 bg-white p-3 rounded border border-slate-200 font-sans text-xs">
                    {personalizedDraft.body}
                  </div>
                  <div className="text-[10px] text-slate-400 italic">
                    AI Personalization Strategy: {personalizedDraft.reasoning}
                  </div>
                </div>
              )}
            </div>

            {/* Activity History Timeline */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                CRM Activity History
              </h4>

              <div className="space-y-2.5">
                {lead.activities && lead.activities.length > 0 ? (
                  lead.activities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">{act.title}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(act.createdAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        {act.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-lg">
                    No recorded activity yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Drawer Footer with Delete Action */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <button
            id="btn-lead-delete"
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-800 font-semibold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Lead from CRM
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
