import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.ts';
import {
  researchLeadAI,
  personalizeEmailAI,
  classifyReplyAI,
  draftReplyAI,
} from './server/gemini.ts';
import { DiscoveredLead, Lead } from './src/types/index.ts';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Request logger and CORS for API calls
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // 1. Health check & Bootstrap
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/api/bootstrap', (req, res) => {
    try {
      const leads = db.getLeads();
      const campaigns = db.getCampaigns();
      const inbox = db.getInbox();
      const meetings = db.getMeetings();
      const followUps = db.getScheduledFollowUps();
      const templates = db.getTemplates();
      const sequences = db.getSequences();
      const accounts = db.getEmailAccounts();
      const settings = db.getSettings();
      const analytics = db.getAnalytics();

      const allActivities: any[] = [];
      leads.forEach((l) => {
        if (l.activities) allActivities.push(...l.activities);
      });
      allActivities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      res.json({
        leads,
        campaigns,
        inbox,
        meetings,
        followUps,
        templates,
        sequences,
        accounts,
        settings,
        stats: analytics.summary,
        funnelData: analytics.funnel,
        trendData: analytics.trend,
        recentActivities: allActivities.slice(0, 15),
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Bootstrap failed' });
    }
  });

  // 2. Leads CRM Endpoints
  app.get('/api/leads', (req, res) => {
    const { search, status, tag, category } = req.query;
    const leads = db.getLeads({
      search: search as string,
      status: status as string,
      tag: tag as string,
      category: category as string,
    });
    res.json(leads);
  });

  app.get('/api/leads/:id', (req, res) => {
    const lead = db.getLeadById(req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    res.json(lead);
  });

  app.post('/api/leads', (req, res) => {
    try {
      const newLead = db.createLead(req.body);
      res.status(201).json(newLead);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create lead' });
    }
  });

  app.put('/api/leads/:id', (req, res) => {
    const updated = db.updateLead(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Lead not found' });
    res.json(updated);
  });

  app.delete('/api/leads/:id', (req, res) => {
    const ok = db.deleteLead(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Lead not found' });
    res.json({ success: true });
  });

  app.post('/api/leads/bulk-update', (req, res) => {
    const { ids, updates } = req.body;
    if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be an array' });
    const count = db.bulkUpdateLeads(ids, updates);
    res.json({ updated: count });
  });

  app.post('/api/leads/bulk-delete', (req, res) => {
    const { ids } = req.body;
    if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be an array' });
    const count = db.bulkDeleteLeads(ids);
    res.json({ deleted: count });
  });

  app.get('/api/leads/export/csv', (req, res) => {
    const leads = db.getLeads();
    const headers = [
      'Company Name',
      'Contact Name',
      'Email',
      'Phone',
      'Website',
      'Address',
      'City',
      'State',
      'Category',
      'Status',
      'Source',
      'Tags',
      'Rating',
      'Notes',
    ];

    const rows = leads.map((l) => [
      `"${(l.companyName || '').replace(/"/g, '""')}"`,
      `"${(l.contactName || '').replace(/"/g, '""')}"`,
      `"${(l.email || '').replace(/"/g, '""')}"`,
      `"${(l.phone || '').replace(/"/g, '""')}"`,
      `"${(l.website || '').replace(/"/g, '""')}"`,
      `"${(l.address || '').replace(/"/g, '""')}"`,
      `"${(l.city || '').replace(/"/g, '""')}"`,
      `"${(l.state || '').replace(/"/g, '""')}"`,
      `"${(l.category || '').replace(/"/g, '""')}"`,
      `"${l.status}"`,
      `"${(l.source || '').replace(/"/g, '""')}"`,
      `"${(l.tags || []).join('; ')}"`,
      l.rating || '',
      `"${(l.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leadpulse_leads.csv"');
    res.send(csvContent);
  });

  app.post('/api/leads/import/csv', (req, res) => {
    try {
      const { csvText, defaultTags, defaultOwner } = req.body;
      if (!csvText || typeof csvText !== 'string') {
        return res.status(400).json({ error: 'csvText is required' });
      }

      const lines = csvText.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
      if (lines.length < 2) {
        return res.status(400).json({ error: 'CSV file contains no records' });
      }

      // Simple CSV row parser handling quotes
      const parseCsvLine = (line: string): string[] => {
        const result: string[] = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
              cur += '"';
              i++;
            } else {
              inQuotes = !inQuotes;
            }
          } else if (char === ',' && !inQuotes) {
            result.push(cur.trim());
            cur = '';
          } else {
            cur += char;
          }
        }
        result.push(cur.trim());
        return result;
      };

      const headerRow = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const getIndex = (names: string[]) => headerRow.findIndex((h) => names.some((n) => h.includes(n)));

      const colCompany = getIndex(['company', 'business', 'name', 'organization']);
      const colContact = getIndex(['contact', 'person', 'first name', 'owner']);
      const colEmail = getIndex(['email', 'mail']);
      const colPhone = getIndex(['phone', 'mobile', 'tel']);
      const colWebsite = getIndex(['web', 'url', 'site']);
      const colCity = getIndex(['city']);
      const colCategory = getIndex(['category', 'industry', 'type']);

      let imported = 0;
      let duplicates = 0;

      const rawItems: DiscoveredLead[] = [];

      for (let i = 1; i < lines.length; i++) {
        const parts = parseCsvLine(lines[i]);
        const companyName = colCompany >= 0 && parts[colCompany] ? parts[colCompany] : `Imported Lead #${i}`;
        const email = colEmail >= 0 && parts[colEmail] ? parts[colEmail] : '';
        const website = colWebsite >= 0 && parts[colWebsite] ? parts[colWebsite] : '';

        rawItems.push({
          id: `imp-${i}`,
          companyName,
          contactName: colContact >= 0 ? parts[colContact] : '',
          email,
          phone: colPhone >= 0 ? parts[colPhone] : '',
          website,
          category: colCategory >= 0 && parts[colCategory] ? parts[colCategory] : 'General',
          address: '',
          city: colCity >= 0 && parts[colCity] ? parts[colCity] : '',
          state: '',
          country: 'United States',
          rating: 4.8,
          reviewCount: 15,
          profileUrl: '',
        });
      }

      // Check duplicates
      const checked = db.checkDuplicates(rawItems);

      for (const item of checked) {
        if (item.isDuplicate) {
          duplicates++;
          continue;
        }

        db.createLead({
          companyName: item.companyName,
          contactName: item.contactName || '',
          email: item.email || '',
          phone: item.phone || '',
          website: item.website || '',
          city: item.city || '',
          category: item.category || 'General',
          source: 'CSV Import',
          status: 'New',
          tags: defaultTags || ['CSV Import'],
          owner: defaultOwner || 'Alex Rivers',
          rating: 4.8,
          reviewCount: 10,
        });
        imported++;
      }

      res.json({
        totalProcessed: lines.length - 1,
        imported,
        duplicates,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'CSV import failed' });
    }
  });

  // 3. Lead Finder: Public Business Discovery & Google Maps Search Simulation
  app.post('/api/finder/search', (req, res) => {
    try {
      const { keyword, category, city, state, country, radius } = req.body;
      const term = (keyword || category || 'B2B').trim();
      const loc = (city || state || 'United States').trim();

      // Diverse permitted public business catalogue based on search intent
      const sampleBusinesses: DiscoveredLead[] = [
        {
          id: `disc-1-${Date.now()}`,
          companyName: `${loc} Digital Growth Agency`,
          contactName: 'Daniel Vance',
          category: category || 'Digital Marketing & Growth',
          address: `100 Central Plaza, ${loc}`,
          city: city || 'Austin',
          state: state || 'TX',
          country: country || 'United States',
          website: `https://${term.toLowerCase().replace(/[^a-z]/g, '')}-growth.com`,
          phone: '+1 (512) 880-9921',
          email: `contact@${term.toLowerCase().replace(/[^a-z]/g, '')}-growth.com`,
          rating: 4.9,
          reviewCount: 68,
          profileUrl: `https://maps.google.com/?q=${encodeURIComponent(term + ' ' + loc)}`,
          socialLinks: {
            linkedin: 'https://linkedin.com/company/growth-agency',
          },
        },
        {
          id: `disc-2-${Date.now()}`,
          companyName: `Precision ${term} Solutions`,
          contactName: 'Amanda Croft',
          category: category || 'Enterprise Software & IT',
          address: `450 Innovation Parkway, ${loc}`,
          city: city || 'San Francisco',
          state: state || 'CA',
          country: country || 'United States',
          website: `https://precision-${term.toLowerCase().replace(/[^a-z]/g, '')}.io`,
          phone: '+1 (415) 322-7719',
          email: `hello@precision-${term.toLowerCase().replace(/[^a-z]/g, '')}.io`,
          rating: 4.8,
          reviewCount: 42,
          profileUrl: `https://maps.google.com/?q=precision+${encodeURIComponent(term)}`,
          socialLinks: {
            linkedin: 'https://linkedin.com/company/precision-solutions',
          },
        },
        {
          id: `disc-3-${Date.now()}`,
          companyName: `${term} Partners Global`,
          contactName: 'Arthur Hastings',
          category: category || 'Consulting & Advisory',
          address: `720 Commerce Way, ${loc}`,
          city: city || 'Chicago',
          state: state || 'IL',
          country: country || 'United States',
          website: `https://${term.toLowerCase().replace(/[^a-z]/g, '')}partners.com`,
          phone: '+1 (312) 604-5512',
          email: `advisory@${term.toLowerCase().replace(/[^a-z]/g, '')}partners.com`,
          rating: 4.7,
          reviewCount: 31,
          profileUrl: `https://maps.google.com/?q=${encodeURIComponent(term + ' partners')}`,
        },
        {
          id: `disc-4-${Date.now()}`,
          companyName: `BluePeak ${category || 'Services'} LLC`,
          contactName: 'Jessica Morales',
          category: category || 'Commercial Services',
          address: `880 Harbor Blvd, ${loc}`,
          city: city || 'Seattle',
          state: state || 'WA',
          country: country || 'United States',
          website: `https://bluepeak-${term.toLowerCase().replace(/[^a-z]/g, '')}.com`,
          phone: '+1 (206) 714-8833',
          email: `info@bluepeak-${term.toLowerCase().replace(/[^a-z]/g, '')}.com`,
          rating: 4.9,
          reviewCount: 94,
          profileUrl: `https://maps.google.com/?q=bluepeak+${encodeURIComponent(term)}`,
        },
        {
          id: `disc-5-${Date.now()}`,
          companyName: `OmniCore ${term} Systems`,
          contactName: 'Brett Sterling',
          category: category || 'B2B Logistics & Tech',
          address: `310 Industrial Way, ${loc}`,
          city: city || 'Denver',
          state: state || 'CO',
          country: country || 'United States',
          website: `https://omnicore-${term.toLowerCase().replace(/[^a-z]/g, '')}.net`,
          phone: '+1 (303) 441-2900',
          email: `sales@omnicore-${term.toLowerCase().replace(/[^a-z]/g, '')}.net`,
          rating: 4.6,
          reviewCount: 27,
          profileUrl: `https://maps.google.com/?q=omnicore+${encodeURIComponent(term)}`,
        },
      ];

      // Automatically cross-reference CRM database for duplicate detection
      const deduplicated = db.checkDuplicates(sampleBusinesses);
      res.json(deduplicated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Finder search failed' });
    }
  });

  app.post('/api/finder/import', (req, res) => {
    try {
      const { leads, tags } = req.body;
      if (!Array.isArray(leads) || leads.length === 0) {
        return res.status(400).json({ error: 'leads array is required' });
      }

      const checked = db.checkDuplicates(leads);
      const imported: Lead[] = [];
      let skippedDuplicates = 0;

      for (const item of checked) {
        if (item.isDuplicate) {
          skippedDuplicates++;
          continue;
        }

        const newLead = db.createLead({
          companyName: item.companyName,
          contactName: item.contactName || '',
          email: item.email || '',
          phone: item.phone || '',
          website: item.website || '',
          address: item.address || '',
          city: item.city || '',
          state: item.state || '',
          country: item.country || 'United States',
          category: item.category || 'General',
          rating: item.rating,
          reviewCount: item.reviewCount,
          profileUrl: item.profileUrl,
          socialLinks: item.socialLinks,
          source: 'Lead Finder (Google Maps)',
          status: 'New',
          tags: tags || ['Lead Finder'],
          notes: `Discovered through automated public directory search.`,
        });
        imported.push(newLead);
      }

      res.json({
        importedCount: imported.length,
        skippedDuplicates,
        leads: imported,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Import failed' });
    }
  });

  // 4. Email Templates Endpoints
  app.get('/api/templates', (req, res) => {
    res.json(db.getTemplates());
  });

  app.post('/api/templates', (req, res) => {
    const tmpl = db.createTemplate(req.body);
    res.status(201).json(tmpl);
  });

  app.put('/api/templates/:id', (req, res) => {
    const updated = db.updateTemplate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Template not found' });
    res.json(updated);
  });

  app.delete('/api/templates/:id', (req, res) => {
    const ok = db.deleteTemplate(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Template not found' });
    res.json({ success: true });
  });

  app.post('/api/templates/preview', (req, res) => {
    const { templateId, leadId, customSubject, customBody } = req.body;
    const template = db.getTemplates().find((t) => t.id === templateId);
    const lead = db.getLeadById(leadId) || db.getLeads()[0];

    const subjectRaw = customSubject || template?.subject || 'Meeting Request';
    const bodyRaw = customBody || template?.body || 'Hello {{contact_name}}';

    const cleanSubject = subjectRaw
      .replace(/{{business_name}}/g, lead?.companyName || '[Business Name]')
      .replace(/{{contact_name}}/g, lead?.contactName || 'there')
      .replace(/{{city}}/g, lead?.city || 'your area')
      .replace(/{{category}}/g, lead?.category || 'your sector')
      .replace(/{{sender_name}}/g, 'Alex Rivers');

    const cleanBody = bodyRaw
      .replace(/{{business_name}}/g, lead?.companyName || '[Business Name]')
      .replace(/{{contact_name}}/g, lead?.contactName || 'there')
      .replace(/{{city}}/g, lead?.city || 'your area')
      .replace(/{{category}}/g, lead?.category || 'your sector')
      .replace(/{{website}}/g, lead?.website || '[Website]')
      .replace(/{{sender_name}}/g, 'Alex Rivers');

    res.json({
      subject: cleanSubject,
      body: cleanBody,
      leadUsed: lead ? { id: lead.id, companyName: lead.companyName } : null,
    });
  });

  // 5. Follow-Up Sequences
  app.get('/api/sequences', (req, res) => {
    res.json(db.getSequences());
  });

  app.post('/api/sequences', (req, res) => {
    const seq = db.createSequence(req.body);
    res.status(201).json(seq);
  });

  // 6. Campaigns Endpoints
  app.get('/api/campaigns', (req, res) => {
    res.json(db.getCampaigns());
  });

  app.post('/api/campaigns', (req, res) => {
    try {
      const camp = db.createCampaign(req.body);
      res.status(201).json(camp);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Campaign creation failed' });
    }
  });

  app.put('/api/campaigns/:id/status', (req, res) => {
    const { status } = req.body;
    const updated = db.updateCampaignStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ error: 'Campaign not found' });
    res.json(updated);
  });

  // 7. Scheduled Follow-Ups Queue
  app.get('/api/followups', (req, res) => {
    res.json(db.getScheduledFollowUps());
  });

  app.post('/api/followups/run-due', (req, res) => {
    const result = db.runDueFollowUps();
    res.json(result);
  });

  // 8. Inbox & AI Reply Assistant
  app.get('/api/inbox', (req, res) => {
    res.json(db.getInboxMessages());
  });

  app.post('/api/inbox/reply', (req, res) => {
    try {
      const { messageId, leadId, subject, body, senderEmail } = req.body;
      const sent = db.sendReplyToMessage({
        messageId,
        leadId,
        subject,
        body,
        senderEmail,
      });
      res.json(sent);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to send reply' });
    }
  });

  app.post('/api/inbox/mark-read/:id', (req, res) => {
    const ok = db.markMessageRead(req.params.id);
    res.json({ success: ok });
  });

  app.post('/api/inbox/simulate-inbound', (req, res) => {
    try {
      const { leadId, subject, body, classification } = req.body;
      const newMsg = db.addInboxMessage({
        leadId,
        subject,
        body,
        direction: 'inbound',
        classification: classification || 'Interested',
      });
      res.status(201).json(newMsg);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Simulation failed' });
    }
  });

  // 9. Calendar & Meetings
  app.get('/api/calendar/meetings', (req, res) => {
    res.json(db.getMeetings());
  });

  app.post('/api/calendar/meetings', (req, res) => {
    try {
      const meeting = db.createMeeting(req.body);
      res.status(201).json(meeting);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to schedule meeting' });
    }
  });

  // 10. Analytics & Performance
  app.get('/api/analytics', (req, res) => {
    res.json(db.getAnalytics());
  });

  // 11. System Settings & Accounts
  app.get('/api/settings', (req, res) => {
    res.json(db.getSettings());
  });

  app.put('/api/settings', (req, res) => {
    const updated = db.updateSettings(req.body);
    res.json(updated);
  });

  app.get('/api/accounts', (req, res) => {
    res.json(db.getEmailAccounts());
  });

  app.put('/api/accounts/:id', (req, res) => {
    const updated = db.updateEmailAccount(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Account not found' });
    res.json(updated);
  });

  // 12. Gemini AI Endpoints (Server-Side)
  app.post('/api/ai/research-lead', async (req, res) => {
    try {
      const { leadId, companyName, category, website, city } = req.body;
      const lead = leadId ? db.getLeadById(leadId) : null;

      const research = await researchLeadAI({
        companyName: companyName || lead?.companyName || 'Business',
        category: category || lead?.category || 'B2B Services',
        website: website || lead?.website,
        city: city || lead?.city,
        notes: lead?.notes,
      });

      if (leadId) {
        db.updateLead(leadId, {
          researchSummary: research.summary,
          icebreakers: research.icebreakers,
          painPoints: research.painPoints,
        });
      }

      res.json(research);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'AI Research failed' });
    }
  });

  app.post('/api/ai/personalize-email', async (req, res) => {
    try {
      const { leadId, templateSubject, templateBody, tone } = req.body;
      const lead = db.getLeadById(leadId) || db.getLeads()[0];

      if (!lead) return res.status(404).json({ error: 'Lead not found' });

      const personalized = await personalizeEmailAI({
        lead: {
          companyName: lead.companyName,
          contactName: lead.contactName,
          category: lead.category,
          city: lead.city,
          website: lead.website,
        },
        templateSubject: templateSubject || 'Inquiry for {{business_name}}',
        templateBody: templateBody || 'Hi {{contact_name}}, I noticed {{business_name}}...',
        tone: tone || 'professional',
        senderName: 'Alex Rivers',
      });

      res.json(personalized);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'AI Personalization failed' });
    }
  });

  app.post('/api/ai/classify-reply', async (req, res) => {
    try {
      const { inboundText, leadId, previousOutbound } = req.body;
      const lead = leadId ? db.getLeadById(leadId) : null;

      const classification = await classifyReplyAI({
        lead: {
          companyName: lead?.companyName || 'Prospect Company',
          contactName: lead?.contactName || 'Prospect',
        },
        inboundText: inboundText || '',
        previousOutbound,
      });

      res.json(classification);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'AI Classification failed' });
    }
  });

  app.post('/api/ai/draft-reply', async (req, res) => {
    try {
      const { leadId, inboundMessage, classification, tone } = req.body;
      const lead = leadId ? db.getLeadById(leadId) : null;
      const settings = db.getSettings();

      const draft = await draftReplyAI({
        lead: {
          companyName: lead?.companyName || 'Prospect Company',
          contactName: lead?.contactName || 'Prospect',
        },
        inboundMessage: inboundMessage || '',
        classification: classification || 'Interested',
        tone: tone || 'professional',
        senderName: 'Alex Rivers',
        bookingUrl: settings.calendarBookingUrl,
      });

      res.json(draft);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'AI Reply Drafting failed' });
    }
  });

  // Background Follow-Up Queue Worker: Check every 60 seconds
  setInterval(() => {
    try {
      db.runDueFollowUps();
    } catch (e) {
      // background runner silent catch
    }
  }, 60000);

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LeadPulse AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
