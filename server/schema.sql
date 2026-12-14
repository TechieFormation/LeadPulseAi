-- ====================================================================
-- Production PostgreSQL DDL Schema for LeadPulse CRM
-- Lead Generation, Sales Outreach, Sequences, Inbox & Meeting Booking
-- ====================================================================

-- 1. Custom ENUM Types
CREATE TYPE lead_status_enum AS ENUM (
  'New',
  'Contacted',
  'Replied',
  'Interested',
  'Meeting Scheduled',
  'Won',
  'Lost',
  'Unsubscribed'
);

CREATE TYPE activity_type_enum AS ENUM (
  'email_sent',
  'email_received',
  'status_change',
  'meeting_booked',
  'note_added',
  'ai_analysis',
  'follow_up_scheduled',
  'lead_created'
);

CREATE TYPE campaign_status_enum AS ENUM (
  'draft',
  'running',
  'paused',
  'completed'
);

CREATE TYPE reply_classification_enum AS ENUM (
  'Interested',
  'Not Interested',
  'Question',
  'Pricing',
  'Meeting Request',
  'Out of Office',
  'Unsubscribe',
  'General'
);

-- 2. Email Accounts Table
CREATE TABLE IF NOT EXISTS email_accounts (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  provider VARCHAR(64) DEFAULT 'gmail',
  daily_limit INT DEFAULT 50,
  sent_today INT DEFAULT 0,
  is_connected BOOLEAN DEFAULT true,
  signature TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Leads Table (Core CRM)
CREATE TABLE IF NOT EXISTS leads (
  id VARCHAR(64) PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  contact_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(100),
  website VARCHAR(512),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) DEFAULT 'United States',
  category VARCHAR(150),
  rating NUMERIC(3, 2),
  review_count INT DEFAULT 0,
  profile_url TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  source VARCHAR(100) DEFAULT 'Google Maps Search',
  status lead_status_enum DEFAULT 'New',
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  notes TEXT,
  owner VARCHAR(255) DEFAULT 'Alex Rivers',
  last_contacted_at TIMESTAMPTZ,
  next_follow_up_at TIMESTAMPTZ,
  research_summary TEXT,
  icebreakers TEXT[] DEFAULT ARRAY[]::TEXT[],
  pain_points TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indices for fast searching and deduplication
CREATE INDEX IF NOT EXISTS idx_leads_company ON leads(LOWER(company_name));
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_category ON leads(category);
CREATE INDEX IF NOT EXISTS idx_leads_city ON leads(city);
CREATE INDEX IF NOT EXISTS idx_leads_next_follow_up ON leads(next_follow_up_at);

-- 4. Lead Activities History
CREATE TABLE IF NOT EXISTS lead_activities (
  id VARCHAR(64) PRIMARY KEY,
  lead_id VARCHAR(64) NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  type activity_type_enum NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activities_lead_id ON lead_activities(lead_id);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON lead_activities(created_at DESC);

-- 5. Email Templates
CREATE TABLE IF NOT EXISTS email_templates (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) DEFAULT 'Cold Outreach',
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  variables TEXT[] DEFAULT ARRAY['business_name', 'contact_name', 'city', 'category']::TEXT[],
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Follow-Up Sequences
CREATE TABLE IF NOT EXISTS follow_up_sequences (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  auto_stop_on_reply BOOLEAN DEFAULT true,
  auto_stop_on_meeting BOOLEAN DEFAULT true,
  auto_stop_on_unsubscribe BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  status campaign_status_enum DEFAULT 'draft',
  sender_account_id VARCHAR(64) REFERENCES email_accounts(id) ON DELETE SET NULL,
  template_id VARCHAR(64) REFERENCES email_templates(id) ON DELETE SET NULL,
  target_tag VARCHAR(100),
  lead_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  personalization_tone VARCHAR(50) DEFAULT 'professional',
  sequence_id VARCHAR(64) REFERENCES follow_up_sequences(id) ON DELETE SET NULL,
  stats JSONB DEFAULT '{"totalLeads": 0, "sent": 0, "opened": 0, "replied": 0, "interested": 0, "meetings": 0}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 8. Scheduled Follow-ups Queue
CREATE TABLE IF NOT EXISTS scheduled_follow_ups (
  id VARCHAR(64) PRIMARY KEY,
  campaign_id VARCHAR(64) REFERENCES campaigns(id) ON DELETE CASCADE,
  lead_id VARCHAR(64) REFERENCES leads(id) ON DELETE CASCADE,
  step_number INT NOT NULL DEFAULT 1,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_scheduled_followups_time ON scheduled_follow_ups(scheduled_at, status);

-- 9. Inbox Messages & Classification
CREATE TABLE IF NOT EXISTS inbox_messages (
  id VARCHAR(64) PRIMARY KEY,
  lead_id VARCHAR(64) REFERENCES leads(id) ON DELETE CASCADE,
  sender_email VARCHAR(255) NOT NULL,
  recipient_email VARCHAR(255) NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  received_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  direction VARCHAR(20) DEFAULT 'inbound',
  classification reply_classification_enum DEFAULT 'General',
  sentiment VARCHAR(20) DEFAULT 'neutral',
  ai_suggested_reply TEXT,
  confidence_score NUMERIC(3, 2) DEFAULT 0.85,
  status VARCHAR(50) DEFAULT 'pending_review',
  is_read BOOLEAN DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_inbox_lead_id ON inbox_messages(lead_id);
CREATE INDEX IF NOT EXISTS idx_inbox_classification ON inbox_messages(classification);

-- 10. Meetings & Calendar Sync
CREATE TABLE IF NOT EXISTS meetings (
  id VARCHAR(64) PRIMARY KEY,
  lead_id VARCHAR(64) REFERENCES leads(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  scheduled_time TIMESTAMPTZ NOT NULL,
  duration_minutes INT DEFAULT 30,
  meet_url VARCHAR(512),
  status VARCHAR(50) DEFAULT 'confirmed',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_meetings_scheduled_time ON meetings(scheduled_time);
