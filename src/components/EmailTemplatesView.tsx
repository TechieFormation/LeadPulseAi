import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  Eye,
  Check,
  Copy,
  X,
  Save,
} from 'lucide-react';
import { EmailTemplate, Lead } from '../types/index.ts';
import { api } from '../services/api.ts';

interface EmailTemplatesViewProps {
  templates: EmailTemplate[];
  leads: Lead[];
  onRefresh: () => void;
}

export const EmailTemplatesView: React.FC<EmailTemplatesViewProps> = ({
  templates,
  leads,
  onRefresh,
}) => {
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Outreach');
  const [formSubject, setFormSubject] = useState('');
  const [formBody, setFormBody] = useState('');

  // Live Preview Modal state
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);
  const [previewLeadId, setPreviewLeadId] = useState(leads[0]?.id || '');
  const [renderedPreview, setRenderedPreview] = useState<{ subject: string; body: string } | null>(null);

  const availableVariables = [
    '{{business_name}}',
    '{{contact_name}}',
    '{{city}}',
    '{{category}}',
    '{{website}}',
    '{{sender_name}}',
  ];

  const handleOpenCreate = () => {
    setIsCreating(true);
    setEditingTemplate(null);
    setFormName('New High-Converting Intro');
    setFormCategory('Cold Outreach');
    setFormSubject('Quick inquiry for {{business_name}}');
    setFormBody(`Hi {{contact_name}},\n\nI was looking into {{business_name}}'s work in {{city}} and wanted to connect.\n\nBest,\n{{sender_name}}`);
  };

  const handleOpenEdit = (t: EmailTemplate) => {
    setEditingTemplate(t);
    setIsCreating(false);
    setFormName(t.name);
    setFormCategory(t.category);
    setFormSubject(t.subject);
    setFormBody(t.body);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await api.updateTemplate(editingTemplate.id, {
          name: formName,
          category: formCategory,
          subject: formSubject,
          body: formBody,
        });
      } else {
        await api.createTemplate({
          name: formName,
          category: formCategory,
          subject: formSubject,
          body: formBody,
          variables: ['business_name', 'contact_name', 'city', 'category', 'sender_name'],
        });
      }
      setIsCreating(false);
      setEditingTemplate(null);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to save template');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Delete template "${name}"?`)) {
      try {
        await api.deleteTemplate(id);
        onRefresh();
      } catch (err: any) {
        alert(err.message || 'Delete failed');
      }
    }
  };

  const insertVariable = (varName: string) => {
    setFormBody((prev) => prev + ' ' + varName);
  };

  const handleOpenPreview = async (t: EmailTemplate) => {
    setPreviewTemplate(t);
    const targetLeadId = previewLeadId || leads[0]?.id;
    try {
      const res = await api.previewTemplate({
        templateId: t.id,
        leadId: targetLeadId,
      });
      setRenderedPreview(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePreviewLeadChange = async (leadId: string) => {
    setPreviewLeadId(leadId);
    if (!previewTemplate) return;
    try {
      const res = await api.previewTemplate({
        templateId: previewTemplate.id,
        leadId,
      });
      setRenderedPreview(res);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div id="view-email-templates" className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            Email Templates Library
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Standard and AI-personalized email templates with dynamic tokens and multi-touch sequences.
          </p>
        </div>

        <button
          id="btn-templates-create"
          onClick={handleOpenCreate}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Template
        </button>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((tmpl) => (
          <div
            key={tmpl.id}
            className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {tmpl.category}
                </span>
                <span className="text-[10px] text-slate-400">
                  {new Date(tmpl.updatedAt).toLocaleDateString()}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 leading-snug">
                {tmpl.name}
              </h3>
              <p className="text-xs font-semibold text-slate-700 mt-2 truncate">
                Subject: {tmpl.subject}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 line-clamp-3 leading-relaxed whitespace-pre-line bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                {tmpl.body}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                id={`btn-preview-tmpl-${tmpl.id}`}
                onClick={() => handleOpenPreview(tmpl)}
                className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>

              <div className="flex items-center gap-2">
                <button
                  id={`btn-edit-tmpl-${tmpl.id}`}
                  onClick={() => handleOpenEdit(tmpl)}
                  className="p-1 rounded text-slate-500 hover:text-slate-800"
                  title="Edit Template"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  id={`btn-delete-tmpl-${tmpl.id}`}
                  onClick={() => handleDelete(tmpl.id, tmpl.name)}
                  className="p-1 rounded text-rose-500 hover:text-rose-700"
                  title="Delete Template"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor Modal (Create or Edit) */}
      {(isCreating || editingTemplate) && (
        <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  {editingTemplate ? 'Edit Email Template' : 'Create Email Template'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsCreating(false);
                  setEditingTemplate(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="Cold Outreach">Cold Outreach</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Case Study">Case Study</option>
                    <option value="Breakup">Breakup</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Subject Line *
                </label>
                <input
                  type="text"
                  required
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700">
                    Email Body Content
                  </label>
                  <span className="text-[11px] text-slate-400">Click variable to insert</span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-2">
                  {availableVariables.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => insertVariable(v)}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-[10px] font-mono border border-slate-200 transition-colors"
                    >
                      {v}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={8}
                  required
                  value={formBody}
                  onChange={(e) => setFormBody(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 focus:outline-hidden font-sans text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingTemplate(null);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {previewTemplate && renderedPreview && (
        <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-2xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Live Token Replacement Preview: {previewTemplate.name}
                </h3>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Preview with CRM Lead:
                </label>
                <select
                  value={previewLeadId}
                  onChange={(e) => handlePreviewLeadChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.companyName} ({l.contactName || 'Decision Maker'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div>
                  <span className="text-[11px] text-slate-400 block font-semibold">Subject</span>
                  <span className="font-bold text-slate-900">{renderedPreview.subject}</span>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <span className="text-[11px] text-slate-400 block font-semibold mb-1">Body</span>
                  <div className="whitespace-pre-line text-slate-700 bg-white p-3 rounded-lg border border-slate-200 leading-relaxed">
                    {renderedPreview.body}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
              <button
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
