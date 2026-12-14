import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar, NavigationTab } from './components/Sidebar.tsx';
import { Navbar } from './components/Navbar.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { LeadFinderView } from './components/LeadFinderView.tsx';
import { LeadsCrmView } from './components/LeadsCrmView.tsx';
import { CampaignsView } from './components/CampaignsView.tsx';
import { FollowUpsView } from './components/FollowUpsView.tsx';
import { InboxView } from './components/InboxView.tsx';
import { CalendarView } from './components/CalendarView.tsx';
import { EmailTemplatesView } from './components/EmailTemplatesView.tsx';
import { AnalyticsView } from './components/AnalyticsView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { LeadDetailDrawer } from './components/LeadDetailDrawer.tsx';
import { CsvImportModal } from './components/CsvImportModal.tsx';
import { AddLeadModal } from './components/AddLeadModal.tsx';
import { CampaignWizardModal } from './components/CampaignWizardModal.tsx';
import { ScheduleMeetingModal } from './components/ScheduleMeetingModal.tsx';

import {
  Lead,
  Campaign,
  InboxMessage,
  Meeting,
  ScheduledFollowUp,
  EmailTemplate,
  FollowUpSequence,
  EmailAccount,
  SystemSettings,
  DashboardStats,
  LeadActivity,
} from './types/index.ts';
import { api } from './services/api.ts';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');

  // Application Data States
  const [leads, setLeads] = useState<Lead[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [followUps, setFollowUps] = useState<ScheduledFollowUp[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [sequences, setSequences] = useState<FollowUpSequence[]>([]);
  const [accounts, setAccounts] = useState<EmailAccount[]>([]);
  const [activities, setActivities] = useState<LeadActivity[]>([]);

  const [settings, setSettings] = useState<SystemSettings>({
    autoReplyEnabled: false,
    autoReplyStrictness: 'conservative',
    defaultTone: 'professional',
    dailySendingLimit: 100,
    complianceFooterText:
      '123 Market St, Suite 400, San Francisco CA • You received this business inquiry per public listing.',
    includeUnsubscribeLink: true,
    calendarBookingUrl: 'https://calendar.google.com/calendar/u/0/r/appointment',
    calendarSlots: ['09:00', '11:00', '14:00', '16:00'],
  });

  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    emailsSent: 0,
    repliesReceived: 0,
    positiveReplies: 0,
    followUpsDue: 0,
    meetingsBooked: 0,
    wonDeals: 0,
    replyRate: 0,
    positiveRate: 0,
    conversionRate: 0,
  });

  const [funnelData, setFunnelData] = useState<
    Array<{ stage: string; count: number; rate: string }>
  >([]);

  const [trendData, setTrendData] = useState<
    Array<{ day: string; sent: number; replies: number; meetings: number }>
  >([]);

  // Modals & Drawer State
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [isCsvImportOpen, setIsCsvImportOpen] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isCampaignWizardOpen, setIsCampaignWizardOpen] = useState(false);
  const [scheduleMeetingLead, setScheduleMeetingLead] = useState<Lead | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Fetch all core data in a single fast, resilient bootstrap call
  const loadData = useCallback(async () => {
    try {
      const data = await api.getBootstrapData();
      setLeads(data.leads || []);
      setCampaigns(data.campaigns || []);
      setInboxMessages(data.inbox || []);
      setMeetings(data.meetings || []);
      setFollowUps(data.followUps || []);
      setTemplates(data.templates || []);
      setSequences(data.sequences || []);
      setAccounts(data.accounts || []);
      if (data.settings) setSettings(data.settings);
      if (data.stats) setStats(data.stats);
      if (data.funnelData) setFunnelData(data.funnelData);
      if (data.trendData) setTrendData(data.trendData);
      if (data.recentActivities) setActivities(data.recentActivities);
    } catch (err: any) {
      console.warn('Background sync will retry automatically:', err?.message || err);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      loadData();
    }, 30000);
    return () => clearInterval(timer);
  }, [loadData]);

  const handleOpenScheduleForLead = (lead: Lead) => {
    setScheduleMeetingLead(lead);
    setIsScheduleModalOpen(true);
  };

  const handleRunDueFollowUps = async () => {
    try {
      const res = await api.runDueFollowUps();
      alert(`Executed ${res.executed} due follow-up step(s).`);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to run follow-ups');
    }
  };

  const unreadMessagesCount = inboxMessages.filter((m) => !m.isRead).length;
  const pendingFollowUpsCount = followUps.filter((f) => f.status === 'pending').length;

  const tabTitles: Record<NavigationTab, string> = {
    dashboard: 'Executive Sales Dashboard',
    finder: 'Lead Discovery & Business Scraper',
    crm: 'Lead Database & CRM Pipeline',
    campaigns: 'Multi-Step Outreach Campaigns',
    templates: 'Email Templates & Dynamic Tokens',
    followups: 'Automated Follow-Up Queue',
    inbox: 'Unified Inbox & AI Reply Assistant',
    calendar: 'Sales Calendar & Google Meet Bookings',
    analytics: 'Conversion Funnel & Analytics',
    settings: 'System Configuration & Deliverability',
  };

  return (
    <div
      id="leadpulse-crm-app"
      className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-800 antialiased"
    >
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        inboxUnreadCount={unreadMessagesCount}
        dueFollowUpsCount={pendingFollowUpsCount}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar
          currentTabTitle={tabTitles[activeTab]}
          onOpenNewLead={() => setIsAddLeadOpen(true)}
          onOpenNewCampaign={() => setIsCampaignWizardOpen(true)}
          onOpenCsvImport={() => setIsCsvImportOpen(true)}
          connectedAccount={accounts[0]}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
        />

        {/* Dynamic View Scrollable Area */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              trendData={trendData}
              campaigns={campaigns}
              accounts={accounts}
              recentActivities={activities}
              onNavigate={(tab: any) => setActiveTab(tab)}
              onOpenNewCampaign={() => setIsCampaignWizardOpen(true)}
              onRunDueFollowUps={handleRunDueFollowUps}
              onSelectLead={(id: string) => setSelectedLeadId(id)}
            />
          )}

          {activeTab === 'finder' && (
            <LeadFinderView
              onLeadsImported={loadData}
              onSelectLeadById={(id: string) => setSelectedLeadId(id)}
            />
          )}

          {activeTab === 'crm' && (
            <LeadsCrmView
              leads={leads}
              onRefresh={loadData}
              onSelectLead={(id: string) => setSelectedLeadId(id)}
              onOpenCsvImport={() => setIsCsvImportOpen(true)}
              onOpenNewLeadModal={() => setIsAddLeadOpen(true)}
              onOpenScheduleMeeting={handleOpenScheduleForLead}
            />
          )}

          {activeTab === 'campaigns' && (
            <CampaignsView
              campaigns={campaigns}
              onRefresh={loadData}
              onOpenNewCampaign={() => setIsCampaignWizardOpen(true)}
            />
          )}

          {activeTab === 'templates' && (
            <EmailTemplatesView
              templates={templates}
              leads={leads}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'followups' && (
            <FollowUpsView
              followUps={followUps}
              onRefresh={loadData}
              onSelectLead={(id: string) => setSelectedLeadId(id)}
            />
          )}

          {activeTab === 'inbox' && (
            <InboxView
              messages={inboxMessages}
              leads={leads}
              settings={settings}
              onRefresh={loadData}
              onOpenScheduleMeeting={handleOpenScheduleForLead}
              onSelectLead={(id: string) => setSelectedLeadId(id)}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              meetings={meetings}
              settings={settings}
              onOpenScheduleModal={() => {
                setScheduleMeetingLead(null);
                setIsScheduleModalOpen(true);
              }}
              onSelectLead={(id: string) => setSelectedLeadId(id)}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              stats={stats}
              funnelData={funnelData}
              trendData={trendData}
              campaigns={campaigns}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              accounts={accounts}
              onRefresh={loadData}
            />
          )}
        </main>
      </div>

      {/* Slide-Over Dossier Drawer */}
      <LeadDetailDrawer
        leadId={selectedLeadId}
        onClose={() => setSelectedLeadId(null)}
        onLeadUpdated={loadData}
        onLeadDeleted={() => {
          setSelectedLeadId(null);
          loadData();
        }}
        onOpenScheduleMeeting={handleOpenScheduleForLead}
      />

      {/* CSV Import Modal */}
      <CsvImportModal
        isOpen={isCsvImportOpen}
        onClose={() => setIsCsvImportOpen(false)}
        onImportComplete={loadData}
      />

      {/* Add Manual Lead Modal */}
      <AddLeadModal
        isOpen={isAddLeadOpen}
        onClose={() => setIsAddLeadOpen(false)}
        onLeadAdded={loadData}
      />

      {/* Campaign Wizard Modal */}
      <CampaignWizardModal
        isOpen={isCampaignWizardOpen}
        onClose={() => setIsCampaignWizardOpen(false)}
        onCampaignCreated={loadData}
        leads={leads}
        accounts={accounts}
        templates={templates}
        sequences={sequences}
      />

      {/* Schedule Meeting Modal */}
      <ScheduleMeetingModal
        isOpen={isScheduleModalOpen}
        onClose={() => {
          setIsScheduleModalOpen(false);
          setScheduleMeetingLead(null);
        }}
        onMeetingScheduled={loadData}
        initialLead={scheduleMeetingLead}
        leads={leads}
      />
    </div>
  );
}
