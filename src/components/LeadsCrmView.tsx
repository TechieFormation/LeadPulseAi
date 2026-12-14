import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  Upload,
  Plus,
  Trash2,
  Tag,
  Star,
  Globe,
  Mail,
  Phone,
  Calendar,
  Sparkles,
  ExternalLink,
  ChevronRight,
  MoreHorizontal,
  CheckSquare,
  Square,
  LayoutGrid,
  LayoutList,
  MapPin,
} from 'lucide-react';
import { Lead, LeadStatus } from '../types/index.ts';
import { api } from '../services/api.ts';

interface LeadsCrmViewProps {
  leads: Lead[];
  onRefresh: () => void;
  onSelectLead: (leadId: string) => void;
  onOpenCsvImport: () => void;
  onOpenNewLeadModal: () => void;
  onOpenScheduleMeeting: (lead: Lead) => void;
}

export const LeadsCrmView: React.FC<LeadsCrmViewProps> = ({
  leads,
  onRefresh,
  onSelectLead,
  onOpenCsvImport,
  onOpenNewLeadModal,
  onOpenScheduleMeeting,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<LeadStatus>('Contacted');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const statusList: Array<LeadStatus | 'All'> = [
    'All',
    'New',
    'Contacted',
    'Replied',
    'Interested',
    'Meeting Scheduled',
    'Won',
    'Lost',
    'Unsubscribed',
  ];

  // Derive unique categories & tags
  const categories = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.category) set.add(l.category);
    });
    return Array.from(set);
  }, [leads]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      l.tags?.forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [leads]);

  // Filter leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (selectedStatus !== 'All' && lead.status !== selectedStatus) return false;
      if (selectedCategory !== 'All' && lead.category !== selectedCategory) return false;
      if (selectedTag !== 'All' && !lead.tags?.includes(selectedTag)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          lead.companyName.toLowerCase().includes(q) ||
          lead.contactName?.toLowerCase().includes(q) ||
          lead.email?.toLowerCase().includes(q) ||
          lead.city?.toLowerCase().includes(q) ||
          lead.notes?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [leads, selectedStatus, selectedCategory, selectedTag, searchQuery]);

  const handleSelectAll = () => {
    if (selectedLeadIds.length === filteredLeads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredLeads.map((l) => l.id));
    }
  };

  const handleToggleLead = (id: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatusChange = async () => {
    if (selectedLeadIds.length === 0) return;
    try {
      await api.bulkUpdateLeads(selectedLeadIds, { status: bulkStatus });
      setSelectedLeadIds([]);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Bulk status change failed');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedLeadIds.length === 0) return;
    if (confirm(`Delete ${selectedLeadIds.length} leads permanently?`)) {
      try {
        await api.bulkDeleteLeads(selectedLeadIds);
        setSelectedLeadIds([]);
        onRefresh();
      } catch (err: any) {
        alert(err.message || 'Bulk delete failed');
      }
    }
  };

  const handleExportCsv = () => {
    window.location.href = '/api/leads/export/csv';
  };

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'New':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Contacted':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Replied':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Interested':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Meeting Scheduled':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Won':
        return 'bg-teal-50 text-teal-800 border-teal-300 font-bold';
      case 'Lost':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Unsubscribed':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div id="view-leads-crm" className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header & Main Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            Lead Database & CRM Pipeline
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {leads.length} total business accounts • {filteredLeads.length} matching current filters
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
            <button
              id="btn-crm-view-table"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              id="btn-crm-view-cards"
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'cards'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
          </div>

          <button
            id="btn-crm-export-csv"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span> CSV
          </button>
          <button
            id="btn-crm-import-csv"
            onClick={onOpenCsvImport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import</span> CSV
          </button>
          <button
            id="btn-crm-add-lead"
            onClick={onOpenNewLeadModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-3.5">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          {statusList.map((st) => {
            const count =
              st === 'All' ? leads.length : leads.filter((l) => l.status === st).length;
            const isSelected = selectedStatus === st;
            return (
              <button
                key={st}
                id={`tab-status-${st.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 min-h-[36px] ${
                  isSelected
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{st}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-slate-800 text-slate-200' : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Secondary Filter Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="sm:col-span-2 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              id="input-crm-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search companies, decision makers, email, city, notes..."
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <select
              id="select-crm-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-700 focus:outline-hidden"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              id="select-crm-tag"
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-700 focus:outline-hidden"
            >
              <option value="All">All Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  #{tag}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Action Bar (Visible when leads are selected) */}
      {selectedLeadIds.length > 0 && (
        <div className="p-3.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <span className="font-bold">{selectedLeadIds.length}</span>
            <span>leads selected</span>
            <button
              onClick={() => setSelectedLeadIds([])}
              className="text-[11px] underline text-indigo-700 hover:text-indigo-900 ml-2"
            >
              Clear selection
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-600 font-medium">Change stage:</span>
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value as LeadStatus)}
              className="px-2 py-1.5 rounded border border-indigo-200 bg-white font-semibold text-xs"
            >
              <option value="Contacted">Contacted</option>
              <option value="Interested">Interested</option>
              <option value="Meeting Scheduled">Meeting Scheduled</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
              <option value="Unsubscribed">Unsubscribed</option>
            </select>
            <button
              id="btn-crm-apply-bulk-status"
              onClick={handleBulkStatusChange}
              className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
            >
              Apply
            </button>
            <button
              id="btn-crm-bulk-delete"
              onClick={handleBulkDelete}
              className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Delete
            </button>
          </div>
        </div>
      )}

      {/* View Content: Table or Cards */}
      {viewMode === 'table' ? (
        /* CRM Leads Table */
        <div className="rounded-xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
          {/* Tablet & Mobile swipe indicator */}
          <div className="lg:hidden px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>Scroll horizontally to view all columns</span>
            <button
              onClick={() => setViewMode('cards')}
              className="text-indigo-600 font-semibold flex items-center gap-1"
            >
              <LayoutGrid className="w-3 h-3" /> Switch to Cards
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[850px]">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3.5 w-10">
                    <input
                      type="checkbox"
                      checked={
                        filteredLeads.length > 0 && selectedLeadIds.length === filteredLeads.length
                      }
                      onChange={handleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-3">Company & Contact</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">Pipeline Status</th>
                  <th className="py-3 px-3">Rating</th>
                  <th className="py-3 px-3">Last Contact</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.length > 0 ? (
                  filteredLeads.map((lead) => {
                    const isChecked = selectedLeadIds.includes(lead.id);
                    return (
                      <tr
                        key={lead.id}
                        className={`hover:bg-slate-50/70 transition-colors ${
                          isChecked ? 'bg-indigo-50/30' : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-3 px-3.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleLead(lead.id)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                        </td>

                        {/* Company & Decision Maker */}
                        <td className="py-3 px-3">
                          <div
                            onClick={() => onSelectLead(lead.id)}
                            className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer leading-snug"
                          >
                            {lead.companyName}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{lead.contactName || 'No contact named'}</span>
                            <span>•</span>
                            <span className="text-slate-400 truncate max-w-[140px]">
                              {lead.email || 'No email'}
                            </span>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-3 text-slate-600">
                          <span className="truncate max-w-[120px] block">{lead.category}</span>
                        </td>

                        {/* Location */}
                        <td className="py-3 px-3 text-slate-600">
                          {lead.city ? `${lead.city}, ${lead.state || lead.country}` : '—'}
                        </td>

                        {/* Status Badge */}
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadge(
                              lead.status
                            )}`}
                          >
                            {lead.status}
                          </span>
                        </td>

                        {/* Rating */}
                        <td className="py-3 px-3">
                          {lead.rating ? (
                            <div className="flex items-center gap-1 text-slate-700 font-semibold text-[11px]">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span>{lead.rating}</span>
                            </div>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>

                        {/* Last Contact */}
                        <td className="py-3 px-3 text-slate-400 text-[11px]">
                          {lead.lastContactedAt
                            ? new Date(lead.lastContactedAt).toLocaleDateString([], {
                                month: 'short',
                                day: 'numeric',
                              })
                            : 'Never'}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              id={`btn-open-lead-${lead.id}`}
                              onClick={() => onSelectLead(lead.id)}
                              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors"
                            >
                              View Dossier
                            </button>
                            <button
                              id={`btn-book-meeting-${lead.id}`}
                              onClick={() => onOpenScheduleMeeting(lead)}
                              className="p-1 rounded text-purple-600 hover:bg-purple-50 transition-colors"
                              title="Schedule Google Meet"
                            >
                              <Calendar className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No leads found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CRM Leads Responsive Cards View */
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={
                  filteredLeads.length > 0 && selectedLeadIds.length === filteredLeads.length
                }
                onChange={handleSelectAll}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Select All ({filteredLeads.length})</span>
            </label>
            <span className="text-[11px]">Card view optimized for tablet & touch</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredLeads.length > 0 ? (
              filteredLeads.map((lead) => {
                const isChecked = selectedLeadIds.includes(lead.id);
                return (
                  <div
                    key={lead.id}
                    className={`p-4 rounded-xl bg-white border transition-all space-y-3 shadow-2xs ${
                      isChecked
                        ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/10'
                        : 'border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleLead(lead.id)}
                          className="h-4 w-4 mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <div>
                          <h4
                            onClick={() => onSelectLead(lead.id)}
                            className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer text-sm leading-tight"
                          >
                            {lead.companyName}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">{lead.category}</p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadge(
                            lead.status
                          )}`}
                        >
                          {lead.status}
                        </span>
                        {lead.rating && (
                          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <span>{lead.rating}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Metadata Items */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Contact</span>
                        <span className="font-semibold text-slate-800">
                          {lead.contactName || 'No contact named'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Location</span>
                        <span className="text-slate-700">
                          {lead.city ? `${lead.city}, ${lead.state || lead.country}` : '—'}
                        </span>
                      </div>
                      {lead.email && (
                        <div className="truncate">
                          <span className="text-[11px] text-slate-400 block font-medium">Email</span>
                          <span className="text-indigo-600 truncate block">{lead.email}</span>
                        </div>
                      )}
                      {lead.phone && (
                        <div>
                          <span className="text-[11px] text-slate-400 block font-medium">Phone</span>
                          <span className="text-slate-700">{lead.phone}</span>
                        </div>
                      )}
                    </div>

                    {/* Tags */}
                    {lead.tags && lead.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {lead.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Bottom Actions */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-[11px] text-slate-400">
                        {lead.lastContactedAt
                          ? `Contacted ${new Date(lead.lastContactedAt).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                            })}`
                          : 'Never contacted'}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onOpenScheduleMeeting(lead)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          Meet
                        </button>
                        <button
                          onClick={() => onSelectLead(lead.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
                        >
                          View Dossier
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full p-8 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
                No leads found matching your criteria.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
