import {
  Lead,
  LeadActivity,
  DiscoveredLead,
  EmailTemplate,
  EmailAccount,
  FollowUpSequence,
  ScheduledFollowUp,
  Campaign,
  InboxMessage,
  Meeting,
  DashboardStats,
  SystemSettings,
} from '../types/index.ts';

export interface BootstrapData {
  leads: Lead[];
  campaigns: Campaign[];
  inbox: InboxMessage[];
  meetings: Meeting[];
  followUps: ScheduledFollowUp[];
  templates: EmailTemplate[];
  sequences: FollowUpSequence[];
  accounts: EmailAccount[];
  settings: SystemSettings;
  stats: DashboardStats;
  funnelData: Array<{ stage: string; count: number; rate: string }>;
  trendData: Array<{ day: string; sent: number; replies: number; meetings: number }>;
  recentActivities: LeadActivity[];
}

const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit, retries = 2): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const errorBody = await res.json().catch(() => ({}));
      throw new Error(errorBody.error || `Request failed with status ${res.status}`);
    }
    return await res.json();
  } catch (err: any) {
    // If it's a GET request and we have retries left, wait briefly and retry (handles dev server boot or proxy hiccup)
    if (retries > 0 && (!options?.method || options.method === 'GET')) {
      await new Promise((r) => setTimeout(r, 450));
      return fetchJson<T>(url, options, retries - 1);
    }
    throw err;
  }
}

export const api = {
  // Bootstrap
  getBootstrapData: () => fetchJson<BootstrapData>('/bootstrap'),

  // Leads
  getLeads: (params?: { search?: string; status?: string; tag?: string; category?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set('search', params.search);
    if (params?.status) searchParams.set('status', params.status);
    if (params?.tag) searchParams.set('tag', params.tag);
    if (params?.category) searchParams.set('category', params.category);
    return fetchJson<Lead[]>(`/leads?${searchParams.toString()}`);
  },

  getLeadById: (id: string) => fetchJson<Lead & { activities: LeadActivity[] }>(`/leads/${id}`),

  createLead: (data: Partial<Lead>) =>
    fetchJson<Lead>('/leads', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateLead: (id: string, updates: Partial<Lead>) =>
    fetchJson<Lead>(`/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  deleteLead: (id: string) =>
    fetchJson<{ success: boolean }>(`/leads/${id}`, {
      method: 'DELETE',
    }),

  bulkUpdateLeads: (ids: string[], updates: Partial<Lead>) =>
    fetchJson<{ updated: number }>('/leads/bulk-update', {
      method: 'POST',
      body: JSON.stringify({ ids, updates }),
    }),

  bulkDeleteLeads: (ids: string[]) =>
    fetchJson<{ deleted: number }>('/leads/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    }),

  importCsv: (data: { csvText: string; defaultTags?: string[]; defaultOwner?: string }) =>
    fetchJson<{ totalProcessed: number; imported: number; duplicates: number }>('/leads/import/csv', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Lead Finder
  searchFinderBusinesses: (params: {
    keyword?: string;
    category?: string;
    city?: string;
    state?: string;
    country?: string;
    radius?: number;
  }) =>
    fetchJson<DiscoveredLead[]>('/finder/search', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  importFinderLeads: (leads: DiscoveredLead[], tags?: string[]) =>
    fetchJson<{ importedCount: number; skippedDuplicates: number; leads: Lead[] }>('/finder/import', {
      method: 'POST',
      body: JSON.stringify({ leads, tags }),
    }),

  // Templates
  getTemplates: () => fetchJson<EmailTemplate[]>('/templates'),
  createTemplate: (template: Partial<EmailTemplate>) =>
    fetchJson<EmailTemplate>('/templates', {
      method: 'POST',
      body: JSON.stringify(template),
    }),
  updateTemplate: (id: string, template: Partial<EmailTemplate>) =>
    fetchJson<EmailTemplate>(`/templates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(template),
    }),
  deleteTemplate: (id: string) =>
    fetchJson<{ success: boolean }>(`/templates/${id}`, {
      method: 'DELETE',
    }),
  previewTemplate: (params: {
    templateId?: string;
    leadId?: string;
    customSubject?: string;
    customBody?: string;
  }) =>
    fetchJson<{ subject: string; body: string; leadUsed: any }>('/templates/preview', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  // Sequences
  getSequences: () => fetchJson<FollowUpSequence[]>('/sequences'),
  createSequence: (seq: Partial<FollowUpSequence>) =>
    fetchJson<FollowUpSequence>('/sequences', {
      method: 'POST',
      body: JSON.stringify(seq),
    }),

  // Campaigns
  getCampaigns: () => fetchJson<Campaign[]>('/campaigns'),
  createCampaign: (camp: Partial<Campaign>) =>
    fetchJson<Campaign>('/campaigns', {
      method: 'POST',
      body: JSON.stringify(camp),
    }),
  updateCampaignStatus: (id: string, status: 'running' | 'paused' | 'completed') =>
    fetchJson<Campaign>(`/campaigns/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  // Follow-ups
  getFollowUps: () => fetchJson<ScheduledFollowUp[]>('/followups'),
  runDueFollowUps: () =>
    fetchJson<{ executed: number; sentList: ScheduledFollowUp[] }>('/followups/run-due', {
      method: 'POST',
    }),

  // Inbox
  getInbox: () => fetchJson<InboxMessage[]>('/inbox'),
  sendReply: (params: {
    messageId: string;
    leadId: string;
    subject: string;
    body: string;
    senderEmail?: string;
  }) =>
    fetchJson<InboxMessage>('/inbox/reply', {
      method: 'POST',
      body: JSON.stringify(params),
    }),
  markMessageRead: (id: string) =>
    fetchJson<{ success: boolean }>(`/inbox/mark-read/${id}`, {
      method: 'POST',
    }),
  simulateInbound: (params: {
    leadId: string;
    subject: string;
    body: string;
    classification?: string;
  }) =>
    fetchJson<InboxMessage>('/inbox/simulate-inbound', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  // Calendar
  getMeetings: () => fetchJson<Meeting[]>('/calendar/meetings'),
  createMeeting: (data: Partial<Meeting>) =>
    fetchJson<Meeting>('/calendar/meetings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Analytics
  getAnalytics: () =>
    fetchJson<{
      summary: DashboardStats;
      funnel: Array<{ stage: string; count: number; rate: string }>;
      trend: Array<{ day: string; sent: number; replies: number; meetings: number }>;
      campaigns: Array<{
        id: string;
        name: string;
        status: string;
        sent: number;
        replied: number;
        interested: number;
        meetings: number;
      }>;
    }>('/analytics'),

  // Settings & Accounts
  getSettings: () => fetchJson<SystemSettings>('/settings'),
  updateSettings: (settings: Partial<SystemSettings>) =>
    fetchJson<SystemSettings>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
  getEmailAccounts: () => fetchJson<EmailAccount[]>('/accounts'),
  getAccounts: () => fetchJson<EmailAccount[]>('/accounts'),
  getDashboardStats: async () => {
    const data = await fetchJson<{
      summary: DashboardStats;
      funnel: Array<{ stage: string; count: number; rate: string }>;
      trend: Array<{ day: string; sent: number; replies: number; meetings: number }>;
    }>('/analytics');
    return {
      stats: data.summary,
      funnelData: data.funnel,
      trendData: data.trend,
    };
  },
  updateEmailAccount: (id: string, updates: Partial<EmailAccount>) =>
    fetchJson<EmailAccount>(`/accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  // Gemini AI
  aiResearchLead: (params: {
    leadId?: string;
    companyName?: string;
    category?: string;
    website?: string;
    city?: string;
  }) =>
    fetchJson<{
      summary: string;
      painPoints: string[];
      icebreakers: string[];
      recommendedAngle: string;
    }>('/ai/research-lead', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  aiPersonalizeEmail: (params: {
    leadId: string;
    templateSubject?: string;
    templateBody?: string;
    tone?: string;
  }) =>
    fetchJson<{
      subject: string;
      body: string;
      reasoning: string;
    }>('/ai/personalize-email', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  aiClassifyReply: (params: {
    inboundText: string;
    leadId?: string;
    previousOutbound?: string;
  }) =>
    fetchJson<{
      classification: string;
      sentiment: string;
      confidenceScore: number;
      summary: string;
      suggestedAction: string;
    }>('/ai/classify-reply', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  aiDraftReply: (params: {
    leadId?: string;
    inboundMessage: string;
    classification: string;
    tone?: string;
  }) =>
    fetchJson<{
      subject: string;
      body: string;
      meetingSlotsOffered: string[];
    }>('/ai/draft-reply', {
      method: 'POST',
      body: JSON.stringify(params),
    }),
};
