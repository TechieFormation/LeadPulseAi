import React from 'react';
import {
  Plus,
  Send,
  Upload,
  User,
  Mail,
  Calendar,
  Sparkles,
  ExternalLink,
  Menu,
} from 'lucide-react';
import { EmailAccount } from '../types/index.ts';

interface NavbarProps {
  currentTabTitle: string;
  onOpenNewLead: () => void;
  onOpenNewCampaign: () => void;
  onOpenCsvImport: () => void;
  connectedAccount?: EmailAccount;
  onToggleMobileSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTabTitle,
  onOpenNewLead,
  onOpenNewCampaign,
  onOpenCsvImport,
  connectedAccount,
  onToggleMobileSidebar,
}) => {
  return (
    <header
      id="app-navbar"
      className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between shrink-0 z-10"
    >
      {/* Title, Mobile Hamburger, & Path */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          id="btn-toggle-mobile-sidebar"
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight truncate max-w-[160px] sm:max-w-none">
          {currentTabTitle}
        </h2>
        <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          CRM Live
        </span>
      </div>

      {/* Quick Actions & Account Badge */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Connected Gmail/Workspace Account Indicator */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <Mail className="w-3.5 h-3.5 text-indigo-600" />
          <span className="truncate max-w-[180px]">
            {connectedAccount?.email || 'alex.rivers@leadpulse-outreach.com'}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {connectedAccount?.sentToday || 0}/{connectedAccount?.dailyLimit || 75}
          </span>
        </div>

        {/* Action Buttons */}
        <button
          id="btn-nav-import-csv"
          onClick={onOpenCsvImport}
          className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs"
          title="Import leads from CSV file"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Import CSV</span>
          <span className="lg:hidden">CSV</span>
        </button>

        <button
          id="btn-nav-new-lead"
          onClick={onOpenNewLead}
          className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Add Lead</span>
          <span className="sm:hidden">Lead</span>
        </button>

        <button
          id="btn-nav-new-campaign"
          onClick={onOpenNewCampaign}
          className="flex items-center gap-1 sm:gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Campaign</span>
          <span className="sm:hidden">Campaign</span>
        </button>
      </div>
    </header>
  );
};
