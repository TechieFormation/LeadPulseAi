export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Replied'
  | 'Interested'
  | 'Meeting Scheduled'
  | 'Won'
  | 'Lost'
  | 'Unsubscribed';

export type ActivityType =
  | 'email_sent'
  | 'email_received'
  | 'status_change'
  | 'meeting_booked'
  | 'note_added'
  | 'ai_analysis'
  | 'follow_up_scheduled'
  | 'lead_created';

export interface LeadActivity {
  id: string;
  leadId: string;
  type: ActivityType;
  title: string;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface LeadSocialLinks {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
}

export interface Lead {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  category: string;
  rating?: number;
  reviewCount?: number;
  profileUrl?: string;
  socialLinks?: LeadSocialLinks;
  source: string;
  status: LeadStatus;
  tags: string[];
  notes: string;
  owner: string;
  lastContactedAt?: string;
  nextFollowUpAt?: string;
  researchSummary?: string;
  icebreakers?: string[];
  painPoints?: string[];
  createdAt: string;
  updatedAt: string;
  activities?: LeadActivity[];
}

export interface DiscoveredLead {
  id: string;
  companyName: string;
  contactName?: string;
  category: string;
  address: string;
  city: string;
  state: string;
  country: string;
  website: string;
  phone: string;
  email?: string;
  rating: number;
  reviewCount: number;
  profileUrl: string;
  socialLinks?: LeadSocialLinks;
  isDuplicate?: boolean;
  duplicateLeadId?: string;
}

export interface EmailAccount {
  id: string;
  name: string;
  email: string;
  provider: 'gmail' | 'google_workspace' | 'outlook' | 'custom_smtp';
  dailyLimit: number;
  sentToday: number;
  isConnected: boolean;
  signature: string;
  createdAt: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  category: string;
  subject: string;
  body: string;
  variables: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FollowUpStep {
  stepNumber: number;
  delayDays: number;
  subject: string;
  body: string;
}

export interface FollowUpSequence {
  id: string;
  name: string;
  description: string;
  steps: FollowUpStep[];
  autoStopOnReply: boolean;
  autoStopOnMeeting: boolean;
  autoStopOnUnsubscribe: boolean;
  createdAt: string;
}

export interface ScheduledFollowUp {
  id: string;
  campaignId: string;
  campaignName: string;
  leadId: string;
  leadName: string;
  leadCompany: string;
  leadEmail: string;
  stepNumber: number;
  scheduledAt: string;
  status: 'pending' | 'sent' | 'cancelled' | 'paused';
  subject: string;
  body: string;
}

export interface CampaignStats {
  totalLeads: number;
  sent: number;
  opened: number;
  replied: number;
  interested: number;
  meetings: number;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'draft' | 'running' | 'paused' | 'completed';
  senderAccountId: string;
  senderEmail?: string;
  templateId: string;
  templateName?: string;
  targetTag?: string;
  leadIds: string[];
  personalizationTone: 'professional' | 'friendly' | 'concise' | 'sales';
  sequenceId?: string;
  sequenceName?: string;
  stats: CampaignStats;
  createdAt: string;
  updatedAt: string;
}

export type ReplyClassification =
  | 'Interested'
  | 'Not Interested'
  | 'Question'
  | 'Pricing'
  | 'Meeting Request'
  | 'Out of Office'
  | 'Unsubscribe'
  | 'General';

export interface InboxMessage {
  id: string;
  leadId: string;
  leadName: string;
  leadCompany: string;
  senderEmail: string;
  recipientEmail: string;
  subject: string;
  body: string;
  receivedAt: string;
  direction: 'inbound' | 'outbound';
  classification?: ReplyClassification;
  sentiment?: 'positive' | 'neutral' | 'negative';
  aiSuggestedReply?: string;
  confidenceScore?: number;
  status: 'pending_review' | 'replied' | 'auto_replied' | 'ignored';
  isRead: boolean;
}

export interface Meeting {
  id: string;
  leadId: string;
  leadName: string;
  leadCompany: string;
  leadEmail: string;
  title: string;
  scheduledTime: string;
  durationMinutes: number;
  meetUrl: string;
  status: 'confirmed' | 'rescheduled' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  emailsSent: number;
  repliesReceived: number;
  positiveReplies: number;
  followUpsDue: number;
  meetingsBooked: number;
  wonDeals: number;
  replyRate: number;
  positiveRate: number;
  conversionRate: number;
}

export interface SystemSettings {
  autoReplyEnabled: boolean;
  autoReplyStrictness: 'conservative' | 'balanced' | 'aggressive';
  defaultTone: 'professional' | 'friendly' | 'concise' | 'sales';
  dailySendingLimit: number;
  complianceFooterText: string;
  includeUnsubscribeLink: boolean;
  trackingDomain?: string;
  calendarBookingUrl: string;
  calendarSlots: string[];
}
