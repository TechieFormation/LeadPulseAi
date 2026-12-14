import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  Users,
  FileText,
  Clock,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import {
  Lead,
  EmailAccount,
  EmailTemplate,
  FollowUpSequence,
  Campaign,
} from '../types/index.ts';
import { api } from '../services/api.ts';

interface CampaignWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCampaignCreated: () => void;
  leads: Lead[];
  accounts: EmailAccount[];
  templates: EmailTemplate[];
  sequences: FollowUpSequence[];
}

export const CampaignWizardModal: React.FC<CampaignWizardModalProps> = ({
  isOpen,
  onClose,
  onCampaignCreated,
  leads,
  accounts,
  templates,
  sequences,
}) => {
  const [step, setStep] = useState(1);
  const [campaignName, setCampaignName] = useState('New Q3 Outbound Growth Drive');
  const [senderAccountId, setSenderAccountId] = useState(accounts[0]?.id || '');
  const [targetTag, setTargetTag] = useState('');
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [templateId, setTemplateId] = useState(templates[0]?.id || '');
  const [sequenceId, setSequenceId] = useState(sequences[0]?.id || '');
  const [tone, setTone] = useState<'professional' | 'friendly' | 'concise' | 'sales'>('professional');

  // Preview state
  const [preview, setPreview] = useState<{ subject: string; body: string } | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);

  useEffect(() => {
    if (accounts.length > 0 && !senderAccountId) setSenderAccountId(accounts[0].id);
    if (templates.length > 0 && !templateId) setTemplateId(templates[0].id);
    if (sequences.length > 0 && !sequenceId) setSequenceId(sequences[0].id);
    if (leads.length > 0 && selectedLeadIds.length === 0) {
      // By default select leads with status New
      const initial = leads.filter((l) => l.status === 'New').map((l) => l.id);
      setSelectedLeadIds(initial.length > 0 ? initial : [leads[0].id]);
    }
  }, [accounts, templates, sequences, leads]);

  useEffect(() => {
    if (step === 4) {
      loadPreview();
    }
  }, [step, templateId, selectedLeadIds]);

  if (!isOpen) return null;

  const loadPreview = async () => {
    try {
      const res = await api.previewTemplate({
        templateId,
        leadId: selectedLeadIds[0],
      });
      setPreview(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLaunch = async () => {
    if (!campaignName.trim()) {
      alert('Campaign name is required');
      return;
    }
    if (selectedLeadIds.length === 0) {
      alert('Please select at least one recipient lead');
      return;
    }
    setIsLaunching(true);
    try {
      await api.createCampaign({
        name: campaignName,
        senderAccountId,
        templateId,
        sequenceId,
        targetTag,
        leadIds: selectedLeadIds,
        personalizationTone: tone,
        status: 'running',
      });
      onCampaignCreated();
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to launch campaign');
    } finally {
      setIsLaunching(false);
    }
  };

  const selectedTemplate = templates.find((t) => t.id === templateId) || templates[0];
  const selectedSeq = sequences.find((s) => s.id === sequenceId) || sequences[0];
  const selectedAcc = accounts.find((a) => a.id === senderAccountId) || accounts[0];

  return (
    <div
      id="campaign-wizard-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-2xs"
    >
      <div
        id="campaign-wizard-modal"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Create Multi-Step Outreach Campaign
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-100/60 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-600 overflow-x-auto whitespace-nowrap gap-2 scrollbar-none">
          <span className={step >= 1 ? 'text-indigo-600 font-bold shrink-0' : 'shrink-0'}>1. Sender & Info</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          <span className={step >= 2 ? 'text-indigo-600 font-bold shrink-0' : 'shrink-0'}>2. Audience ({selectedLeadIds.length})</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          <span className={step >= 3 ? 'text-indigo-600 font-bold shrink-0' : 'shrink-0'}>3. Sequence & Tone</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          <span className={step >= 4 ? 'text-indigo-600 font-bold shrink-0' : 'shrink-0'}>4. Review & Launch</span>
        </div>

        {/* Step Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Campaign Name *
                </label>
                <input
                  id="input-campaign-name"
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Sending Email Account (Google Workspace / Gmail)
                </label>
                <select
                  id="select-campaign-sender"
                  value={senderAccountId}
                  onChange={(e) => setSenderAccountId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} — {acc.email} ({acc.sentToday}/{acc.dailyLimit} sent today)
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Emails are throttled according to Google Workspace deliverability guidelines (max 75-100 emails/day per mailbox).
                </p>
              </div>

              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>CAN-SPAM / GDPR Safeguards Active:</strong> Automatic physical business address footer, 1-click unsubscribe headers, and domain warm-up spacing enabled.
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">
                  Select Target Leads for this Campaign ({selectedLeadIds.length} chosen)
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedLeadIds(leads.map((l) => l.id))}
                  className="text-indigo-600 hover:underline font-semibold"
                >
                  Select All CRM Leads
                </button>
              </div>

              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
                {leads.map((lead) => {
                  const isChecked = selectedLeadIds.includes(lead.id);
                  return (
                    <label
                      key={lead.id}
                      className="p-2.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedLeadIds([...selectedLeadIds, lead.id]);
                            } else {
                              setSelectedLeadIds(selectedLeadIds.filter((id) => id !== lead.id));
                            }
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{lead.companyName}</div>
                          <div className="text-[11px] text-slate-400">
                            {lead.contactName || 'Decision Maker'} • {lead.email || 'Verified domain'}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded font-semibold bg-slate-100 text-slate-600">
                        {lead.status}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email Template
                </label>
                <select
                  id="select-campaign-template"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  {templates.map((tmpl) => (
                    <option key={tmpl.id} value={tmpl.id}>
                      {tmpl.name} ({tmpl.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Multi-Touch Follow-Up Sequence
                </label>
                <select
                  id="select-campaign-sequence"
                  value={sequenceId}
                  onChange={(e) => setSequenceId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  {sequences.map((seq) => (
                    <option key={seq.id} value={seq.id}>
                      {seq.name} ({seq.steps.length} steps)
                    </option>
                  ))}
                </select>
                <div className="mt-2 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="font-semibold text-slate-700 block">Sequence Schedule:</span>
                  {selectedSeq?.steps.map((st) => (
                    <div key={st.stepNumber} className="text-[11px] text-slate-600 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                        {st.stepNumber}
                      </span>
                      <span>Day {st.delayDays}: <strong>{st.subject}</strong></span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  AI Personalization Tone (Gemini 3.8 Flash)
                </label>
                <select
                  id="select-campaign-tone"
                  value={tone}
                  onChange={(e: any) => setTone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="professional">Professional & Consultative</option>
                  <option value="friendly">Warm & Approachable</option>
                  <option value="concise">Direct & Concise (Under 75 words)</option>
                  <option value="sales">High-Impact Problem / ROI</option>
                </select>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 flex items-center justify-between">
                <div>
                  <div className="font-bold">Ready to Launch: {campaignName}</div>
                  <div className="text-[11px] text-indigo-700">
                    Sender: {selectedAcc?.email} • Recipients: {selectedLeadIds.length} Leads
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded bg-indigo-600 text-white font-bold text-xs">
                  Active
                </span>
              </div>

              {preview ? (
                <div className="space-y-2">
                  <span className="font-bold text-slate-800">
                    Sample Personalized Step 1 for Lead #{selectedLeadIds[0]}
                  </span>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <div className="font-semibold text-slate-800">
                      Subject: {preview.subject}
                    </div>
                    <div className="whitespace-pre-line text-slate-700 bg-white p-3 rounded border border-slate-200">
                      {preview.body}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 text-center text-slate-400">Loading sample preview...</div>
              )}
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Back
            </button>
          ) : (
            <div></div>
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-semibold text-white shadow-2xs"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              id="btn-campaign-launch"
              onClick={handleLaunch}
              disabled={isLaunching}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 font-bold text-white shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              {isLaunching ? 'Launching...' : 'Launch Campaign Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
