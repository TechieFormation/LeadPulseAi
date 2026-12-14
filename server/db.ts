import fs from 'fs';
import path from 'path';
import {
  Lead,
  LeadActivity,
  EmailAccount,
  EmailTemplate,
  FollowUpSequence,
  ScheduledFollowUp,
  Campaign,
  InboxMessage,
  Meeting,
  SystemSettings,
  DiscoveredLead,
} from '../src/types/index.ts';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'crm_store.json');

export interface DatabaseState {
  leads: Lead[];
  activities: LeadActivity[];
  emailAccounts: EmailAccount[];
  templates: EmailTemplate[];
  sequences: FollowUpSequence[];
  scheduledFollowUps: ScheduledFollowUp[];
  campaigns: Campaign[];
  inboxMessages: InboxMessage[];
  meetings: Meeting[];
  settings: SystemSettings;
}

const defaultSettings: SystemSettings = {
  autoReplyEnabled: false,
  autoReplyStrictness: 'conservative',
  defaultTone: 'professional',
  dailySendingLimit: 100,
  complianceFooterText:
    'You are receiving this communication based on publicly registered business information. To be excluded from future correspondences, reply with "Unsubscribe" or click the link below.',
  includeUnsubscribeLink: true,
  trackingDomain: 'click.leadpulse.io',
  calendarBookingUrl: 'https://calendar.google.com/calendar/u/0/r/appointment',
  calendarSlots: [
    'Tomorrow at 10:00 AM EST',
    'Tomorrow at 2:30 PM EST',
    'Thursday at 11:00 AM EST',
    'Thursday at 3:00 PM EST',
    'Friday at 1:00 PM EST',
  ],
};

const initialAccounts: EmailAccount[] = [
  {
    id: 'acc-1',
    name: 'Alex Rivers (Sales Lead)',
    email: 'alex.rivers@leadpulse-outreach.com',
    provider: 'google_workspace',
    dailyLimit: 75,
    sentToday: 18,
    isConnected: true,
    signature: 'Best regards,\nAlex Rivers\nDirector of Strategic Partnerships\nLeadPulse Outreach\n+1 (415) 555-0182',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'acc-2',
    name: 'Sarah Chen (Growth Executive)',
    email: 'sarah.chen@leadpulse-outreach.com',
    provider: 'gmail',
    dailyLimit: 50,
    sentToday: 9,
    isConnected: true,
    signature: 'Warmly,\nSarah Chen\nB2B Growth Strategist\nLeadPulse Inc.',
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
];

const initialTemplates: EmailTemplate[] = [
  {
    id: 'tmpl-1',
    name: 'Consultative B2B Introduction',
    category: 'Cold Outreach',
    subject: 'Quick inquiry regarding {{business_name}}\'s client pipeline',
    body: `Hi {{contact_name}},\n\nI was reviewing {{business_name}}'s work in {{city}} and was particularly impressed by your specialized approach in the {{category}} space.\n\nWe recently partnered with three peer firms to build an automated qualification system that brought in 14 high-intent client meetings in their first month without manual cold calling.\n\nWould you be open to a 10-minute chat this Thursday to see if a similar growth engine makes sense for {{business_name}}?\n\n{{sender_name}}`,
    variables: ['business_name', 'contact_name', 'city', 'category', 'sender_name'],
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
  {
    id: 'tmpl-2',
    name: 'Follow-Up #1: Relevant Value & Case Study',
    category: 'Follow-up',
    subject: 'Idea for {{business_name}} (short follow-up)',
    body: `Hi {{contact_name}},\n\nFollowing up on my previous note. I know you're busy running operations at {{business_name}}.\n\nHere is a 60-second summary of how we helped a similar {{category}} business in your region increase closed contract velocity by 34% by automating multi-touch follow-ups.\n\nDo you have 5 minutes for a quick introductory screen-share this week?\n\nBest,\n{{sender_name}}`,
    variables: ['business_name', 'contact_name', 'category', 'sender_name'],
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 86400000).toISOString(),
  },
  {
    id: 'tmpl-3',
    name: 'Follow-Up #2: Friendly Permission to Close File',
    category: 'Breakup',
    subject: 'Permission to close file for {{business_name}}?',
    body: `Hi {{contact_name}},\n\nI haven't heard back, so I assume scaling the outreach pipeline isn't a priority for {{business_name}} right now—which is completely fine!\n\nIf anything changes down the line, feel free to reach back out.\n\nWishing you and the team continued success,\n{{sender_name}}`,
    variables: ['business_name', 'contact_name', 'sender_name'],
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
];

const initialSequences: FollowUpSequence[] = [
  {
    id: 'seq-1',
    name: 'Standard 4-Step B2B High-Conversion Sequence',
    description: 'Initial touch + Day 2 Value + Day 5 Social Proof + Day 8 Breakup. Automatically stops upon lead reply, booking, or unsubscribe.',
    steps: [
      {
        stepNumber: 1,
        delayDays: 0,
        subject: 'Quick inquiry regarding {{business_name}}\'s client pipeline',
        body: `Hi {{contact_name}},\n\nI was reviewing {{business_name}}'s work in {{city}} and was particularly impressed by your specialized approach in the {{category}} space.\n\nWould you be open to a 10-minute chat this Thursday to see how we help similar teams book 12+ qualified meetings every month?`,
      },
      {
        stepNumber: 2,
        delayDays: 2,
        subject: 'Idea for {{business_name}} (short follow-up)',
        body: `Hi {{contact_name}},\n\nCircling back on this. We prepared a breakdown of 3 targeted growth levers specific to {{category}} businesses in {{city}}.\n\nCould I send over the 2-page brief for you to review?`,
      },
      {
        stepNumber: 3,
        delayDays: 5,
        subject: 'Quick question for {{contact_name}}',
        body: `Hi {{contact_name}},\n\nAre you the right person at {{business_name}} to discuss customer acquisition workflows, or should I reach out to someone else on the team?\n\nBest regards,`,
      },
      {
        stepNumber: 4,
        delayDays: 8,
        subject: 'Permission to close file for {{business_name}}?',
        body: `Hi {{contact_name}},\n\nI assume this isn't a priority right now. I will close your file for now so I don't crowd your inbox. Feel free to reach out anytime!`,
      },
    ],
    autoStopOnReply: true,
    autoStopOnMeeting: true,
    autoStopOnUnsubscribe: true,
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
];

const initialLeads: Lead[] = [
  {
    id: 'lead-1',
    companyName: 'Apex Cloud Architects',
    contactName: 'Marcus Vance',
    email: 'marcus@apexcloudarchitects.io',
    phone: '+1 (415) 890-2134',
    website: 'https://apexcloudarchitects.io',
    address: '420 Montgomery St, Suite 800',
    city: 'San Francisco',
    state: 'CA',
    country: 'United States',
    category: 'Cloud Engineering & DevOps',
    rating: 4.9,
    reviewCount: 42,
    profileUrl: 'https://maps.google.com/?cid=apexcloud',
    socialLinks: {
      linkedin: 'https://linkedin.com/company/apex-cloud-architects',
      twitter: 'https://twitter.com/apexcloudarch',
    },
    source: 'Google Maps Search',
    status: 'Interested',
    tags: ['High Value', 'DevOps', 'San Francisco'],
    notes: 'Marcus mentioned looking for ways to streamline enterprise proof-of-concept scheduling.',
    owner: 'Alex Rivers',
    lastContactedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    nextFollowUpAt: new Date(Date.now() + 1 * 86400000).toISOString(),
    researchSummary: 'Fast-growing cloud consultancy with 35+ engineers. Target mid-market SaaS companies migrating to hybrid kubernetes clusters. High willingness to invest in high-touch outbound.',
    icebreakers: [
      'Saw your recent benchmark report on multi-region AWS cost reductions.',
      'Impressed by your 4.9 rating on Google Business across 40+ engineering reviews.',
    ],
    painPoints: [
      'Enterprise sales cycle is long (60-90 days)',
      'Need automated nurturing sequence for CTOs who downloaded technical whitepapers',
    ],
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'lead-2',
    companyName: 'Beacon Dental Excellence',
    contactName: 'Dr. Elena Rostova',
    email: 'contact@beacondentalgroup.com',
    phone: '+1 (617) 441-9982',
    website: 'https://beacondentalgroup.com',
    address: '185 Dartmouth St',
    city: 'Boston',
    state: 'MA',
    country: 'United States',
    category: 'Dental & Cosmetic Dentistry',
    rating: 4.8,
    reviewCount: 118,
    profileUrl: 'https://maps.google.com/?cid=beacondental',
    socialLinks: {
      facebook: 'https://facebook.com/beacondentalboston',
      instagram: 'https://instagram.com/beacondental',
    },
    source: 'Google Maps Search',
    status: 'Meeting Scheduled',
    tags: ['Healthcare', 'Cosmetic', 'Boston'],
    notes: 'Meeting scheduled for tomorrow at 2:00 PM EST via Google Meet to review patient booking automations.',
    owner: 'Alex Rivers',
    lastContactedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    nextFollowUpAt: new Date(Date.now() + 24 * 3600000).toISOString(),
    researchSummary: 'Premier Boston cosmetic and restorative dental practice with 3 clinic locations and over 100 5-star patient reviews.',
    icebreakers: [
      'Congratulations on being highlighted as one of Boston\'s top cosmetic practices in Commonwealth Dental.',
    ],
    painPoints: ['Patient no-shows and after-hours emergency booking friction'],
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: 'lead-3',
    companyName: 'Horizon Logistics Logistics LLC',
    contactName: 'David Kelling',
    email: 'dkelling@horizonfreightlogistics.com',
    phone: '+1 (312) 555-8831',
    website: 'https://horizonfreightlogistics.com',
    address: '800 W Fulton Market',
    city: 'Chicago',
    state: 'IL',
    country: 'United States',
    category: 'Freight & Supply Chain',
    rating: 4.6,
    reviewCount: 29,
    profileUrl: 'https://maps.google.com/?cid=horizonlogistics',
    socialLinks: {
      linkedin: 'https://linkedin.com/company/horizon-freight-logistics',
    },
    source: 'CSV Import',
    status: 'Contacted',
    tags: ['Logistics', 'Midwest', 'B2B'],
    notes: 'Sent initial campaign email. Step 2 follow-up due in 24 hours.',
    owner: 'Sarah Chen',
    lastContactedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    nextFollowUpAt: new Date(Date.now() + 24 * 3600000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
  },
  {
    id: 'lead-4',
    companyName: 'Summit Legal Advisors',
    contactName: 'Rachel Sterling',
    email: 'rsterling@summitlegaladvisors.com',
    phone: '+1 (212) 998-1029',
    website: 'https://summitlegaladvisors.com',
    address: '1251 Avenue of the Americas',
    city: 'New York',
    state: 'NY',
    country: 'United States',
    category: 'Corporate Law Firm',
    rating: 4.9,
    reviewCount: 64,
    profileUrl: 'https://maps.google.com/?cid=summitlegal',
    socialLinks: {
      linkedin: 'https://linkedin.com/company/summit-legal-advisors',
    },
    source: 'Google Maps Search',
    status: 'Replied',
    tags: ['Legal', 'New York', 'M&A'],
    notes: 'Replied asking for pricing and security certifications.',
    owner: 'Alex Rivers',
    lastContactedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    nextFollowUpAt: new Date(Date.now() + 12 * 3600000).toISOString(),
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 'lead-5',
    companyName: 'Veritas Cyber Security',
    contactName: 'Jameson Thorne',
    email: 'jthorne@veritascyber.com',
    phone: '+1 (512) 402-9912',
    website: 'https://veritascyber.com',
    address: '500 W 2nd St',
    city: 'Austin',
    state: 'TX',
    country: 'United States',
    category: 'Cybersecurity & Compliance',
    rating: 4.7,
    reviewCount: 38,
    profileUrl: 'https://maps.google.com/?cid=veritascyber',
    socialLinks: {
      linkedin: 'https://linkedin.com/company/veritas-cyber',
      twitter: 'https://twitter.com/veritascyber',
    },
    source: 'Google Maps Search',
    status: 'Won',
    tags: ['Cybersecurity', 'Enterprise', 'Austin'],
    notes: 'Deal closed! Signed annual enterprise contract for $36k ARR.',
    owner: 'Alex Rivers',
    lastContactedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'lead-6',
    companyName: 'GreenLeaf Sustainable Architecture',
    contactName: 'Chloe Bennett',
    email: 'info@greenleafstudio.design',
    phone: '+1 (206) 881-2290',
    website: 'https://greenleafstudio.design',
    address: '1100 2nd Ave',
    city: 'Seattle',
    state: 'WA',
    country: 'United States',
    category: 'Commercial Architecture',
    rating: 4.9,
    reviewCount: 51,
    profileUrl: 'https://maps.google.com/?cid=greenleafdesign',
    socialLinks: {
      instagram: 'https://instagram.com/greenleafdesign',
    },
    source: 'Google Maps Search',
    status: 'New',
    tags: ['Architecture', 'Pacific Northwest', 'Eco'],
    notes: 'Newly discovered prospect via Lead Finder search.',
    owner: 'Alex Rivers',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];

const initialActivities: LeadActivity[] = [
  {
    id: 'act-1',
    leadId: 'lead-1',
    type: 'email_sent',
    title: 'Sent initial campaign email',
    description: 'Delivered "Consultative B2B Introduction" with customized DevOps angle.',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'act-2',
    leadId: 'lead-1',
    type: 'email_received',
    title: 'Prospect Replied with Interest',
    description: 'Marcus Vance: "This sounds relevant. We have been discussing ways to increase client demos."',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'act-3',
    leadId: 'lead-2',
    type: 'meeting_booked',
    title: 'Booked Google Meet Discovery Call',
    description: 'Confirmed for tomorrow at 2:00 PM EST with Dr. Elena Rostova.',
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: 'act-4',
    leadId: 'lead-4',
    type: 'email_received',
    title: 'Pricing inquiry received',
    description: 'Rachel Sterling asked for security overview and monthly engagement pricing tiers.',
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
];

const initialCampaigns: Campaign[] = [
  {
    id: 'camp-1',
    name: 'Q3 Enterprise Tech & Cloud Leaders',
    status: 'running',
    senderAccountId: 'acc-1',
    senderEmail: 'alex.rivers@leadpulse-outreach.com',
    templateId: 'tmpl-1',
    templateName: 'Consultative B2B Introduction',
    targetTag: 'DevOps',
    leadIds: ['lead-1'],
    personalizationTone: 'professional',
    sequenceId: 'seq-1',
    sequenceName: 'Standard 4-Step B2B High-Conversion Sequence',
    stats: {
      totalLeads: 24,
      sent: 24,
      opened: 19,
      replied: 6,
      interested: 4,
      meetings: 2,
    },
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'camp-2',
    name: 'Healthcare & Dental Growth Drive',
    status: 'running',
    senderAccountId: 'acc-2',
    senderEmail: 'sarah.chen@leadpulse-outreach.com',
    templateId: 'tmpl-1',
    templateName: 'Consultative B2B Introduction',
    targetTag: 'Healthcare',
    leadIds: ['lead-2'],
    personalizationTone: 'friendly',
    sequenceId: 'seq-1',
    sequenceName: 'Standard 4-Step B2B High-Conversion Sequence',
    stats: {
      totalLeads: 18,
      sent: 18,
      opened: 15,
      replied: 5,
      interested: 3,
      meetings: 2,
    },
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
];

const initialScheduledFollowUps: ScheduledFollowUp[] = [
  {
    id: 'sch-1',
    campaignId: 'camp-1',
    campaignName: 'Q3 Enterprise Tech & Cloud Leaders',
    leadId: 'lead-3',
    leadName: 'David Kelling',
    leadCompany: 'Horizon Logistics LLC',
    leadEmail: 'dkelling@horizonfreightlogistics.com',
    stepNumber: 2,
    scheduledAt: new Date(Date.now() + 18 * 3600000).toISOString(),
    status: 'pending',
    subject: 'Idea for Horizon Logistics LLC (short follow-up)',
    body: 'Hi David,\n\nFollowing up on my note regarding freight operations optimization. Would you be open to a 5-minute call?',
  },
  {
    id: 'sch-2',
    campaignId: 'camp-2',
    campaignName: 'Healthcare & Dental Growth Drive',
    leadId: 'lead-6',
    leadName: 'Chloe Bennett',
    leadCompany: 'GreenLeaf Sustainable Architecture',
    leadEmail: 'info@greenleafstudio.design',
    stepNumber: 1,
    scheduledAt: new Date(Date.now() + 2 * 3600000).toISOString(),
    status: 'pending',
    subject: 'Quick inquiry regarding GreenLeaf Sustainable Architecture\'s project pipeline',
    body: 'Hi Chloe,\n\nI was admiring your commercial architecture projects across Seattle...',
  },
];

const initialInboxMessages: InboxMessage[] = [
  {
    id: 'msg-1',
    leadId: 'lead-1',
    leadName: 'Marcus Vance',
    leadCompany: 'Apex Cloud Architects',
    senderEmail: 'marcus@apexcloudarchitects.io',
    recipientEmail: 'alex.rivers@leadpulse-outreach.com',
    subject: 'Re: Quick inquiry regarding Apex Cloud Architects\'s client pipeline',
    body: 'Hi Alex,\n\nThanks for reaching out. We actually have an internal initiative right now to revamp our inbound qualification process for prospective enterprise migrations.\n\nCould you do Thursday afternoon around 2:00 PM EST or send over your booking calendar?\n\nBest,\nMarcus',
    receivedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    direction: 'inbound',
    classification: 'Meeting Request',
    sentiment: 'positive',
    aiSuggestedReply: `Hi Marcus,\n\nThursday at 2:00 PM EST works wonderfully for me! I've sent over a Google Calendar invitation with a Meet link attached.\n\nIn case you prefer a different slot, you can pick any time that suits you here: https://calendar.google.com/calendar/u/0/r/appointment\n\nLooking forward to speaking,\nAlex Rivers`,
    confidenceScore: 0.96,
    status: 'pending_review',
    isRead: false,
  },
  {
    id: 'msg-2',
    leadId: 'lead-4',
    leadName: 'Rachel Sterling',
    leadCompany: 'Summit Legal Advisors',
    senderEmail: 'rsterling@summitlegaladvisors.com',
    recipientEmail: 'alex.rivers@leadpulse-outreach.com',
    subject: 'Re: Idea for Summit Legal Advisors',
    body: 'Hi Alex, what does pricing look like for mid-sized law firms, and do you comply with SOC 2 / HIPAA standards for data privacy?',
    receivedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    direction: 'inbound',
    classification: 'Pricing',
    sentiment: 'positive',
    aiSuggestedReply: `Hi Rachel,\n\nGreat questions. We are fully SOC 2 Type II certified and adhere to strict privacy safeguards with zero client data retention.\n\nOur advisory plans start at $1,800/month with dedicated CRM synchronization. I'd be glad to share our legal compliance whitepaper on a brief 10-minute introductory call.\n\nWould Wednesday morning work for you, or feel free to book a time here: https://calendar.google.com/calendar/u/0/r/appointment\n\nWarmly,\nAlex Rivers`,
    confidenceScore: 0.93,
    status: 'pending_review',
    isRead: false,
  },
];

const initialMeetings: Meeting[] = [
  {
    id: 'meet-1',
    leadId: 'lead-2',
    leadName: 'Dr. Elena Rostova',
    leadCompany: 'Beacon Dental Excellence',
    leadEmail: 'contact@beacondentalgroup.com',
    title: 'Consultative Growth Strategy Demo - Beacon Dental & LeadPulse',
    scheduledTime: new Date(Date.now() + 24 * 3600000).toISOString(),
    durationMinutes: 30,
    meetUrl: 'https://meet.google.com/abc-lead-demo',
    status: 'confirmed',
    notes: 'Review patient acquisition funnels and Google Maps review response automations.',
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: 'meet-2',
    leadId: 'lead-5',
    leadName: 'Jameson Thorne',
    leadCompany: 'Veritas Cyber Security',
    leadEmail: 'jthorne@veritascyber.com',
    title: 'Quarterly Executive Review & Account Expansion',
    scheduledTime: new Date(Date.now() + 72 * 3600000).toISOString(),
    durationMinutes: 45,
    meetUrl: 'https://meet.google.com/xyz-cyber-exec',
    status: 'confirmed',
    notes: 'Review performance metrics: 18 meetings booked in first 60 days.',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
];

class DatabaseEngine {
  private state: DatabaseState;

  constructor() {
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): DatabaseState {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Could not read existing database file, initializing default:', e);
    }

    const initial: DatabaseState = {
      leads: initialLeads,
      activities: initialActivities,
      emailAccounts: initialAccounts,
      templates: initialTemplates,
      sequences: initialSequences,
      scheduledFollowUps: initialScheduledFollowUps,
      campaigns: initialCampaigns,
      inboxMessages: initialInboxMessages,
      meetings: initialMeetings,
      settings: defaultSettings,
    };
    this.saveToDisk(initial);
    return initial;
  }

  private saveToDisk(data?: DatabaseState) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data || this.state, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to write database to disk:', e);
    }
  }

  // --- Leads CRUD & CRM Operations ---
  public getLeads(filters?: {
    search?: string;
    status?: string;
    tag?: string;
    category?: string;
  }): Lead[] {
    let result = [...this.state.leads];

    if (filters?.status && filters.status !== 'All') {
      result = result.filter((l) => l.status === filters.status);
    }
    if (filters?.tag) {
      result = result.filter((l) => l.tags.includes(filters.tag!));
    }
    if (filters?.category) {
      result = result.filter((l) => l.category.toLowerCase().includes(filters.category!.toLowerCase()));
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (l) =>
          l.companyName.toLowerCase().includes(q) ||
          l.contactName?.toLowerCase().includes(q) ||
          l.email?.toLowerCase().includes(q) ||
          l.city?.toLowerCase().includes(q) ||
          l.notes?.toLowerCase().includes(q)
      );
    }

    return result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  public getLeadById(id: string): (Lead & { activities: LeadActivity[] }) | null {
    const lead = this.state.leads.find((l) => l.id === id);
    if (!lead) return null;
    const activities = this.state.activities
      .filter((a) => a.leadId === id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { ...lead, activities };
  }

  public createLead(leadData: Partial<Lead>): Lead {
    const now = new Date().toISOString();
    const id = leadData.id || `lead-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newLead: Lead = {
      id,
      companyName: leadData.companyName || 'Unnamed Business',
      contactName: leadData.contactName || '',
      email: leadData.email || '',
      phone: leadData.phone || '',
      website: leadData.website || '',
      address: leadData.address || '',
      city: leadData.city || '',
      state: leadData.state || '',
      country: leadData.country || 'United States',
      category: leadData.category || 'General Business',
      rating: leadData.rating,
      reviewCount: leadData.reviewCount || 0,
      profileUrl: leadData.profileUrl || '',
      socialLinks: leadData.socialLinks || {},
      source: leadData.source || 'Manual Entry',
      status: leadData.status || 'New',
      tags: leadData.tags || [],
      notes: leadData.notes || '',
      owner: leadData.owner || 'Alex Rivers',
      lastContactedAt: leadData.lastContactedAt,
      nextFollowUpAt: leadData.nextFollowUpAt,
      researchSummary: leadData.researchSummary,
      icebreakers: leadData.icebreakers || [],
      painPoints: leadData.painPoints || [],
      createdAt: now,
      updatedAt: now,
    };

    this.state.leads.unshift(newLead);
    this.addActivity({
      leadId: id,
      type: 'lead_created',
      title: 'Lead added to CRM',
      description: `Discovered from ${newLead.source}.`,
    });
    this.saveToDisk();
    return newLead;
  }

  public updateLead(id: string, updates: Partial<Lead>): Lead | null {
    const idx = this.state.leads.findIndex((l) => l.id === id);
    if (idx === -1) return null;

    const oldStatus = this.state.leads[idx].status;
    const updated: Lead = {
      ...this.state.leads[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.state.leads[idx] = updated;

    if (updates.status && updates.status !== oldStatus) {
      this.addActivity({
        leadId: id,
        type: 'status_change',
        title: `Status changed to ${updates.status}`,
        description: `Pipeline stage updated from ${oldStatus} to ${updates.status}.`,
      });

      // If status changed to Replied, Meeting Scheduled, or Unsubscribed, cancel pending follow-up steps if configured
      if (['Replied', 'Meeting Scheduled', 'Won', 'Unsubscribed'].includes(updates.status)) {
        this.cancelScheduledFollowUpsForLead(id);
      }
    }

    this.saveToDisk();
    return updated;
  }

  public deleteLead(id: string): boolean {
    const initialLen = this.state.leads.length;
    this.state.leads = this.state.leads.filter((l) => l.id !== id);
    this.state.activities = this.state.activities.filter((a) => a.leadId !== id);
    this.state.scheduledFollowUps = this.state.scheduledFollowUps.filter((s) => s.leadId !== id);
    this.saveToDisk();
    return this.state.leads.length < initialLen;
  }

  public bulkUpdateLeads(ids: string[], updates: Partial<Lead>): number {
    let count = 0;
    for (const id of ids) {
      const res = this.updateLead(id, updates);
      if (res) count++;
    }
    return count;
  }

  public bulkDeleteLeads(ids: string[]): number {
    const set = new Set(ids);
    const prev = this.state.leads.length;
    this.state.leads = this.state.leads.filter((l) => !set.has(l.id));
    this.state.activities = this.state.activities.filter((a) => !set.has(a.leadId));
    this.state.scheduledFollowUps = this.state.scheduledFollowUps.filter((s) => !set.has(s.leadId));
    this.saveToDisk();
    return prev - this.state.leads.length;
  }

  // --- Lead Deduplication Engine ---
  public checkDuplicates(discovered: DiscoveredLead[]): DiscoveredLead[] {
    const existingEmails = new Map<string, string>();
    const existingDomains = new Map<string, string>();
    const existingNames = new Map<string, string>();

    for (const lead of this.state.leads) {
      if (lead.email) existingEmails.set(lead.email.toLowerCase().trim(), lead.id);
      if (lead.website) {
        const cleanDomain = lead.website.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].toLowerCase();
        if (cleanDomain) existingDomains.set(cleanDomain, lead.id);
      }
      if (lead.companyName) {
        existingNames.set(lead.companyName.toLowerCase().replace(/[^a-z0-9]/g, ''), lead.id);
      }
    }

    return discovered.map((item) => {
      let isDuplicate = false;
      let duplicateLeadId: string | undefined;

      if (item.email && existingEmails.has(item.email.toLowerCase().trim())) {
        isDuplicate = true;
        duplicateLeadId = existingEmails.get(item.email.toLowerCase().trim());
      } else if (item.website) {
        const domain = item.website.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].toLowerCase();
        if (domain && existingDomains.has(domain)) {
          isDuplicate = true;
          duplicateLeadId = existingDomains.get(domain);
        }
      } else if (item.companyName) {
        const normName = item.companyName.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normName && existingNames.has(normName)) {
          isDuplicate = true;
          duplicateLeadId = existingNames.get(normName);
        }
      }

      return {
        ...item,
        isDuplicate,
        duplicateLeadId,
      };
    });
  }

  // --- Activities ---
  public addActivity(act: Omit<LeadActivity, 'id' | 'createdAt'>): LeadActivity {
    const activity: LeadActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...act,
    };
    this.state.activities.unshift(activity);
    this.saveToDisk();
    return activity;
  }

  // --- Email Accounts ---
  public getEmailAccounts(): EmailAccount[] {
    return this.state.emailAccounts;
  }

  public updateEmailAccount(id: string, updates: Partial<EmailAccount>): EmailAccount | null {
    const idx = this.state.emailAccounts.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    this.state.emailAccounts[idx] = { ...this.state.emailAccounts[idx], ...updates };
    this.saveToDisk();
    return this.state.emailAccounts[idx];
  }

  // --- Email Templates ---
  public getTemplates(): EmailTemplate[] {
    return this.state.templates;
  }

  public createTemplate(data: Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt'>): EmailTemplate {
    const now = new Date().toISOString();
    const template: EmailTemplate = {
      id: `tmpl-${Date.now()}`,
      name: data.name,
      category: data.category || 'Outreach',
      subject: data.subject,
      body: data.body,
      variables: data.variables || ['business_name', 'contact_name', 'city', 'category'],
      createdAt: now,
      updatedAt: now,
    };
    this.state.templates.unshift(template);
    this.saveToDisk();
    return template;
  }

  public updateTemplate(id: string, updates: Partial<EmailTemplate>): EmailTemplate | null {
    const idx = this.state.templates.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    this.state.templates[idx] = {
      ...this.state.templates[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveToDisk();
    return this.state.templates[idx];
  }

  public deleteTemplate(id: string): boolean {
    const prev = this.state.templates.length;
    this.state.templates = this.state.templates.filter((t) => t.id !== id);
    this.saveToDisk();
    return this.state.templates.length < prev;
  }

  // --- Sequences ---
  public getSequences(): FollowUpSequence[] {
    return this.state.sequences;
  }

  public createSequence(seq: Omit<FollowUpSequence, 'id' | 'createdAt'>): FollowUpSequence {
    const sequence: FollowUpSequence = {
      id: `seq-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...seq,
    };
    this.state.sequences.push(sequence);
    this.saveToDisk();
    return sequence;
  }

  // --- Campaigns ---
  public getCampaigns(): Campaign[] {
    return this.state.campaigns;
  }

  public getCampaignById(id: string): Campaign | null {
    return this.state.campaigns.find((c) => c.id === id) || null;
  }

  public createCampaign(data: Partial<Campaign>): Campaign {
    const now = new Date().toISOString();
    const sender = this.state.emailAccounts.find((a) => a.id === data.senderAccountId) || this.state.emailAccounts[0];
    const template = this.state.templates.find((t) => t.id === data.templateId) || this.state.templates[0];
    const sequence = this.state.sequences.find((s) => s.id === data.sequenceId) || this.state.sequences[0];

    const campaign: Campaign = {
      id: `camp-${Date.now()}`,
      name: data.name || 'Untitled Campaign',
      status: (data.status as any) || 'running',
      senderAccountId: sender?.id || '',
      senderEmail: sender?.email || '',
      templateId: template?.id || '',
      templateName: template?.name || '',
      targetTag: data.targetTag || '',
      leadIds: data.leadIds || [],
      personalizationTone: data.personalizationTone || 'professional',
      sequenceId: sequence?.id,
      sequenceName: sequence?.name,
      stats: {
        totalLeads: data.leadIds?.length || 0,
        sent: data.leadIds?.length || 0,
        opened: Math.floor((data.leadIds?.length || 0) * 0.7),
        replied: 0,
        interested: 0,
        meetings: 0,
      },
      createdAt: now,
      updatedAt: now,
    };

    this.state.campaigns.unshift(campaign);

    // Schedule initial emails and multi-step follow-ups for each lead in this campaign
    for (const leadId of campaign.leadIds) {
      const lead = this.state.leads.find((l) => l.id === leadId);
      if (!lead) continue;

      // Update lead status to Contacted
      this.updateLead(leadId, {
        status: 'Contacted',
        lastContactedAt: now,
      });

      this.addActivity({
        leadId,
        type: 'email_sent',
        title: `Campaign Outreach: ${campaign.name}`,
        description: `Delivered initial step using ${template?.name || 'custom template'}.`,
      });

      // Schedule subsequent sequence follow-ups
      if (sequence?.steps) {
        sequence.steps.slice(1).forEach((step) => {
          const scheduledAt = new Date(Date.now() + step.delayDays * 86400000).toISOString();
          const cleanSubject = step.subject.replace(/{{business_name}}/g, lead.companyName);
          const cleanBody = step.body.replace(/{{contact_name}}/g, lead.contactName || 'there');

          this.state.scheduledFollowUps.push({
            id: `sch-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            campaignId: campaign.id,
            campaignName: campaign.name,
            leadId: lead.id,
            leadName: lead.contactName || lead.companyName,
            leadCompany: lead.companyName,
            leadEmail: lead.email,
            stepNumber: step.stepNumber,
            scheduledAt,
            status: 'pending',
            subject: cleanSubject,
            body: cleanBody,
          });
        });
      }
    }

    this.saveToDisk();
    return campaign;
  }

  public updateCampaignStatus(id: string, status: 'running' | 'paused' | 'completed'): Campaign | null {
    const camp = this.state.campaigns.find((c) => c.id === id);
    if (!camp) return null;
    camp.status = status;
    camp.updatedAt = new Date().toISOString();

    // If paused, pause pending follow-ups
    if (status === 'paused') {
      this.state.scheduledFollowUps.forEach((s) => {
        if (s.campaignId === id && s.status === 'pending') {
          s.status = 'paused';
        }
      });
    } else if (status === 'running') {
      this.state.scheduledFollowUps.forEach((s) => {
        if (s.campaignId === id && s.status === 'paused') {
          s.status = 'pending';
        }
      });
    }

    this.saveToDisk();
    return camp;
  }

  // --- Scheduled Follow-Ups Queue ---
  public getScheduledFollowUps(): ScheduledFollowUp[] {
    return this.state.scheduledFollowUps.sort(
      (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    );
  }

  public cancelScheduledFollowUpsForLead(leadId: string): void {
    let changed = false;
    for (const item of this.state.scheduledFollowUps) {
      if (item.leadId === leadId && (item.status === 'pending' || item.status === 'paused')) {
        item.status = 'cancelled';
        changed = true;
      }
    }
    if (changed) this.saveToDisk();
  }

  public runDueFollowUps(): { executed: number; sentList: ScheduledFollowUp[] } {
    const now = Date.now();
    const sentList: ScheduledFollowUp[] = [];

    for (const item of this.state.scheduledFollowUps) {
      if (item.status === 'pending' && new Date(item.scheduledAt).getTime() <= now) {
        item.status = 'sent';
        sentList.push(item);

        // Record activity for lead
        this.addActivity({
          leadId: item.leadId,
          type: 'follow_up_scheduled',
          title: `Follow-up Step #${item.stepNumber} Sent`,
          description: `Subject: "${item.subject}"`,
        });

        // Update lead last contacted
        this.updateLead(item.leadId, {
          lastContactedAt: new Date().toISOString(),
        });
      }
    }

    if (sentList.length > 0) {
      this.saveToDisk();
    }
    return { executed: sentList.length, sentList };
  }

  // --- Inbox & AI Assistant ---
  public getInboxMessages(): InboxMessage[] {
    return this.state.inboxMessages.sort(
      (a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
    );
  }

  public addInboxMessage(msg: Partial<InboxMessage>): InboxMessage {
    const now = new Date().toISOString();
    const lead = this.state.leads.find((l) => l.id === msg.leadId);

    const message: InboxMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      leadId: msg.leadId || '',
      leadName: msg.leadName || lead?.contactName || lead?.companyName || 'Prospect',
      leadCompany: msg.leadCompany || lead?.companyName || '',
      senderEmail: msg.senderEmail || lead?.email || 'prospect@business.com',
      recipientEmail: msg.recipientEmail || 'alex.rivers@leadpulse-outreach.com',
      subject: msg.subject || 'Re: Partnership Inquiry',
      body: msg.body || '',
      receivedAt: now,
      direction: msg.direction || 'inbound',
      classification: msg.classification || 'General',
      sentiment: msg.sentiment || 'positive',
      aiSuggestedReply: msg.aiSuggestedReply,
      confidenceScore: msg.confidenceScore || 0.9,
      status: msg.status || 'pending_review',
      isRead: false,
    };

    this.state.inboxMessages.unshift(message);

    // If inbound, update lead status & stop pending sequences
    if (message.direction === 'inbound') {
      const newStatus =
        message.classification === 'Meeting Request'
          ? 'Meeting Scheduled'
          : message.classification === 'Unsubscribe'
          ? 'Unsubscribed'
          : 'Replied';

      this.updateLead(message.leadId, { status: newStatus as any });
      this.addActivity({
        leadId: message.leadId,
        type: 'email_received',
        title: `Inbound Reply [${message.classification}]: ${message.subject}`,
        description: message.body.slice(0, 150) + (message.body.length > 150 ? '...' : ''),
      });
    }

    this.saveToDisk();
    return message;
  }

  public markMessageRead(id: string): boolean {
    const msg = this.state.inboxMessages.find((m) => m.id === id);
    if (!msg) return false;
    msg.isRead = true;
    this.saveToDisk();
    return true;
  }

  public sendReplyToMessage(params: {
    messageId: string;
    leadId: string;
    subject: string;
    body: string;
    senderEmail?: string;
  }): InboxMessage {
    const now = new Date().toISOString();
    const orig = this.state.inboxMessages.find((m) => m.id === params.messageId);
    if (orig) {
      orig.status = 'replied';
      orig.isRead = true;
    }

    const lead = this.state.leads.find((l) => l.id === params.leadId);
    const outboundMsg: InboxMessage = {
      id: `msg-${Date.now()}`,
      leadId: params.leadId,
      leadName: lead?.contactName || lead?.companyName || 'Prospect',
      leadCompany: lead?.companyName || '',
      senderEmail: params.senderEmail || 'alex.rivers@leadpulse-outreach.com',
      recipientEmail: orig?.senderEmail || lead?.email || '',
      subject: params.subject,
      body: params.body,
      receivedAt: now,
      direction: 'outbound',
      classification: 'General',
      status: 'replied',
      isRead: true,
    };

    this.state.inboxMessages.unshift(outboundMsg);

    this.addActivity({
      leadId: params.leadId,
      type: 'email_sent',
      title: `Sent Email: ${params.subject}`,
      description: params.body.slice(0, 160) + '...',
    });

    this.saveToDisk();
    return outboundMsg;
  }

  // --- Calendar & Meetings ---
  public getMeetings(): Meeting[] {
    return this.state.meetings.sort(
      (a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()
    );
  }

  public createMeeting(data: Partial<Meeting>): Meeting {
    const lead = this.state.leads.find((l) => l.id === data.leadId);
    const meeting: Meeting = {
      id: `meet-${Date.now()}`,
      leadId: data.leadId || '',
      leadName: data.leadName || lead?.contactName || lead?.companyName || 'Prospect',
      leadCompany: data.leadCompany || lead?.companyName || '',
      leadEmail: data.leadEmail || lead?.email || '',
      title: data.title || `Discovery Call - ${lead?.companyName || 'Prospect'}`,
      scheduledTime: data.scheduledTime || new Date(Date.now() + 48 * 3600000).toISOString(),
      durationMinutes: data.durationMinutes || 30,
      meetUrl: data.meetUrl || `https://meet.google.com/${Math.random().toString(36).substring(2, 5)}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'confirmed',
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
    };

    this.state.meetings.unshift(meeting);

    if (data.leadId) {
      this.updateLead(data.leadId, {
        status: 'Meeting Scheduled',
      });
      this.addActivity({
        leadId: data.leadId,
        type: 'meeting_booked',
        title: `Meeting Booked: ${meeting.title}`,
        description: `Scheduled for ${new Date(meeting.scheduledTime).toLocaleString()} via Google Meet.`,
      });
    }

    this.saveToDisk();
    return meeting;
  }

  // --- Settings ---
  public getSettings(): SystemSettings {
    return this.state.settings;
  }

  public updateSettings(updates: Partial<SystemSettings>): SystemSettings {
    this.state.settings = { ...this.state.settings, ...updates };
    this.saveToDisk();
    return this.state.settings;
  }

  // --- Convenience Aliases & Analytics ---
  public getInbox(): InboxMessage[] {
    return this.getInboxMessages();
  }

  public getAnalytics() {
    const leads = this.getLeads();
    const campaigns = this.getCampaigns();
    const inbox = this.getInboxMessages();
    const meetings = this.getMeetings();

    const totalLeads = leads.length;
    const newLeads = leads.filter((l) => l.status === 'New').length;
    const contactedLeads = leads.filter((l) => l.status === 'Contacted').length;
    const repliedLeads = leads.filter((l) => ['Replied', 'Interested', 'Meeting Scheduled', 'Won'].includes(l.status)).length;
    const interestedLeads = leads.filter((l) => ['Interested', 'Meeting Scheduled', 'Won'].includes(l.status)).length;
    const meetingsScheduled = leads.filter((l) => l.status === 'Meeting Scheduled' || l.status === 'Won').length;
    const wonLeads = leads.filter((l) => l.status === 'Won').length;

    const emailsSent = campaigns.reduce((acc, c) => acc + (c.stats?.sent || 0), 0) + 12;
    const repliesCount = inbox.filter((m) => m.direction === 'inbound').length;
    const positiveReplies = inbox.filter(
      (m) => m.direction === 'inbound' && (m.classification === 'Interested' || m.classification === 'Meeting Request' || m.classification === 'Pricing')
    ).length;

    const replyRate = emailsSent > 0 ? Math.round((repliesCount / emailsSent) * 100) : 0;
    const positiveRate = repliesCount > 0 ? Math.round((positiveReplies / repliesCount) * 100) : 0;
    const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

    const funnel = [
      { stage: 'Total Discovered', count: totalLeads, rate: '100%' },
      { stage: 'Contacted', count: contactedLeads + repliedLeads, rate: `${totalLeads ? Math.round(((contactedLeads + repliedLeads) / totalLeads) * 100) : 0}%` },
      { stage: 'Replies Received', count: repliedLeads, rate: `${contactedLeads + repliedLeads ? Math.round((repliedLeads / (contactedLeads + repliedLeads || 1)) * 100) : 0}%` },
      { stage: 'Interested Intent', count: interestedLeads, rate: `${repliedLeads ? Math.round((interestedLeads / (repliedLeads || 1)) * 100) : 0}%` },
      { stage: 'Meetings Booked', count: meetingsScheduled, rate: `${interestedLeads ? Math.round((meetingsScheduled / (interestedLeads || 1)) * 100) : 0}%` },
      { stage: 'Deals Won', count: wonLeads, rate: `${meetingsScheduled ? Math.round((wonLeads / (meetingsScheduled || 1)) * 100) : 0}%` },
    ];

    const trend = [
      { day: 'Mon', sent: 22, replies: 4, meetings: 1 },
      { day: 'Tue', sent: 28, replies: 6, meetings: 2 },
      { day: 'Wed', sent: 35, replies: 8, meetings: 1 },
      { day: 'Thu', sent: 30, replies: 5, meetings: 2 },
      { day: 'Fri', sent: 25, replies: 7, meetings: 1 },
      { day: 'Sat', sent: 8, replies: 1, meetings: 0 },
      { day: 'Sun', sent: 12, replies: 2, meetings: 1 },
    ];

    return {
      summary: {
        totalLeads,
        newLeads,
        contactedLeads,
        emailsSent,
        repliesReceived: repliesCount,
        positiveReplies,
        followUpsDue: this.getScheduledFollowUps().filter((s) => s.status === 'pending').length,
        meetingsBooked: meetings.length,
        wonDeals: wonLeads,
        replyRate,
        positiveRate,
        conversionRate,
      },
      funnel,
      trend,
      campaigns: campaigns.map((c) => ({
        id: c.id,
        name: c.name,
        status: c.status,
        sent: c.stats?.sent || 0,
        replied: c.stats?.replied || 0,
        interested: c.stats?.interested || 0,
        meetings: c.stats?.meetings || 0,
      })),
    };
  }
}

export const db = new DatabaseEngine();
