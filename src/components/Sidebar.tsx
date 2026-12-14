import React from 'react';
import {
  LayoutDashboard,
  Search,
  Users,
  Send,
  FileText,
  Clock,
  Inbox,
  Calendar,
  BarChart3,
  Settings,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';

export type NavigationTab =
  | 'dashboard'
  | 'finder'
  | 'crm'
  | 'campaigns'
  | 'templates'
  | 'followups'
  | 'inbox'
  | 'calendar'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  inboxUnreadCount: number;
  dueFollowUpsCount: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  inboxUnreadCount,
  dueFollowUpsCount,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const navItems: Array<{
    id: NavigationTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
    badgeColor?: string;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'finder', label: 'Lead Finder', icon: Search },
    { id: 'crm', label: 'Leads / CRM', icon: Users },
    { id: 'campaigns', label: 'Campaigns', icon: Send },
    { id: 'templates', label: 'Email Templates', icon: FileText },
    {
      id: 'followups',
      label: 'Follow-ups',
      icon: Clock,
      badge: dueFollowUpsCount > 0 ? dueFollowUpsCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'inbox',
      label: 'Inbox & AI Assistant',
      icon: Inbox,
      badge: inboxUnreadCount > 0 ? inboxUnreadCount : undefined,
      badgeColor: 'bg-indigo-600 text-white',
    },
    { id: 'calendar', label: 'Calendar / Meetings', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleTabClick = (tab: NavigationTab) => {
    onSelectTab(tab);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-600/30">
            <Sparkles className="w-5 h-5 text-indigo-200" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-white tracking-tight flex items-center gap-1.5">
              LeadPulse <span className="text-xs px-1.5 py-0.5 rounded font-medium bg-indigo-900/60 text-indigo-300 border border-indigo-700/50">AI</span>
            </h1>
            <p className="text-[11px] text-slate-400">Outreach & Sales CRM</p>
          </div>
        </div>

        {/* Mobile/Tablet Close Button */}
        {onCloseMobile && (
          <button
            id="btn-close-mobile-sidebar"
            onClick={onCloseMobile}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Sales Engine
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-btn-${item.id}`}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 sm:py-2.5 rounded-lg text-sm font-medium transition-all min-h-[44px] ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Model & Compliance Status Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40 shrink-0">
        <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/40">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> CAN-SPAM Verified
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            Connected via <span className="text-slate-300 font-medium">Gemini 3.8 Flash</span> & Google Workspace.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        id="app-sidebar-desktop"
        className="hidden lg:flex w-64 shrink-0 border-r border-slate-800 flex-col select-none"
      >
        {sidebarContent}
      </aside>

      {/* Tablet & Mobile Slide-Over Drawer */}
      {isOpenMobile && (
        <div
          id="app-sidebar-mobile-backdrop"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          {/* Dimmed backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <aside
            id="app-sidebar-mobile"
            className="relative w-72 max-w-[85vw] h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
