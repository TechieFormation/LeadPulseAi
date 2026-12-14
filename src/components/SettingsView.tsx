import React, { useState } from 'react';
import {
  Settings,
  Mail,
  Calendar,
  Sparkles,
  ShieldCheck,
  Database,
  Save,
  CheckCircle2,
  ExternalLink,
  Plus,
} from 'lucide-react';
import { SystemSettings, EmailAccount } from '../types/index.ts';
import { api } from '../services/api.ts';

interface SettingsViewProps {
  settings: SystemSettings;
  accounts: EmailAccount[];
  onRefresh: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  accounts,
  onRefresh,
}) => {
  const [formSettings, setFormSettings] = useState<SystemSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);
    try {
      await api.updateSettings(formSettings);
      setSavedSuccess(true);
      onRefresh();
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div id="view-settings" className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-600" />
            System Settings & Integrations
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure Google Workspace accounts, Gemini 3.8 Flash intelligence, and anti-spam deliverability rules.
          </p>
        </div>

        {savedSuccess && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Settings Saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Connected Email Accounts */}
        <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Connected Sending Accounts (Google Workspace & Gmail)
              </h3>
            </div>
          </div>

          <div className="space-y-3">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    {acc.name}
                    <span className="px-2 py-0.2 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                      OAuth Connected
                    </span>
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    {acc.email} • Provider: {acc.provider}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-slate-600 text-xs">
                  <div>
                    Quota: <strong>{acc.sentToday}/{acc.dailyLimit}</strong> daily
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" title="Connected"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gemini AI Engine Configuration */}
        <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              AI Outreach & Intelligence (Gemini 3.8 Flash)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Active Gemini Model
              </label>
              <input
                type="text"
                disabled
                value="gemini-3.8-flash (High speed, structured JSON mode)"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 text-slate-600 font-mono text-[11px]"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                API calls executed strictly server-side with zero browser credential exposure.
              </p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Personalization Tone
              </label>
              <select
                value={formSettings.defaultTone}
                onChange={(e: any) =>
                  setFormSettings({ ...formSettings, defaultTone: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
              >
                <option value="professional">Professional & Consultative</option>
                <option value="friendly">Warm & Relationship-Oriented</option>
                <option value="concise">Concise & Direct (Under 75 words)</option>
                <option value="sales_focused">Pain Point & ROI Focused</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span className="font-semibold text-slate-800 block">
                Human-in-the-Loop Safeguard
              </span>
              <span className="text-[11px] text-slate-500">
                Require human review and approval before sending AI-drafted replies
              </span>
            </div>
            <input
              type="checkbox"
              checked={!formSettings.autoReplyEnabled}
              onChange={(e) =>
                setFormSettings({
                  ...formSettings,
                  autoReplyEnabled: !e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
          </div>
        </div>

        {/* Google Calendar & Booking URL */}
        <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Google Calendar & Booking Integration
            </h3>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Public Booking Page URL
            </label>
            <input
              type="text"
              value={formSettings.calendarBookingUrl}
              onChange={(e) =>
                setFormSettings({
                  ...formSettings,
                  calendarBookingUrl: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-[11px]"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              This link is automatically inserted by Gemini when high-intent prospects request demo slots.
            </p>
          </div>
        </div>

        {/* Anti-Spam & Deliverability Compliance */}
        <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              CAN-SPAM & GDPR Deliverability Compliance
            </h3>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Standard Compliance Footer
            </label>
            <textarea
              rows={2}
              value={formSettings.complianceFooterText}
              onChange={(e) =>
                setFormSettings({
                  ...formSettings,
                  complianceFooterText: e.target.value,
                })
              }
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="check-unsub"
              checked={formSettings.includeUnsubscribeLink}
              onChange={(e) =>
                setFormSettings({
                  ...formSettings,
                  includeUnsubscribeLink: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <label htmlFor="check-unsub" className="text-slate-700 font-medium">
              Include 1-click Unsubscribe header and email footer on all outbound sequences
            </label>
          </div>
        </div>

        {/* PostgreSQL Database DDL Spec */}
        <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              PostgreSQL Schema & Persistence Engine
            </h3>
          </div>
          <p className="text-slate-500 text-[11px]">
            The application is pre-configured with a relational schema defined in <code>server/schema.sql</code> featuring automated indexation for deduplication (by domain and email) and foreign-key constraints.
          </p>
          <div className="p-3 bg-slate-900 text-slate-200 rounded-lg font-mono text-[10px] overflow-x-auto">
            {`CREATE TABLE leads (id VARCHAR(64) PRIMARY KEY, company_name VARCHAR(255) NOT NULL, email VARCHAR(255), website VARCHAR(255), status VARCHAR(50) DEFAULT 'New');`}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end">
          <button
            id="btn-settings-save"
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
