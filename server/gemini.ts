import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export async function researchLeadAI(lead: {
  companyName: string;
  category: string;
  website?: string;
  address?: string;
  city?: string;
  notes?: string;
}) {
  const ai = getAiClient();
  const prompt = `You are an elite B2B sales intelligence researcher.
Analyze this business profile and generate a factual, actionable lead intelligence dossier for sales outreach.
Do not invent unverified facts; focus on their industry niche, value proposition, operational pain points, and conversation icebreakers.

Business Info:
- Company: ${lead.companyName}
- Industry/Category: ${lead.category}
- Website: ${lead.website || 'N/A'}
- Location: ${lead.city || lead.address || 'N/A'}
- Existing Notes: ${lead.notes || 'None'}

Return a JSON object strictly in this structure:
{
  "summary": "2-3 sentences summarizing their core business model, target clientele, and competitive position.",
  "painPoints": ["3 realistic operational or sales/growth bottlenecks this type of business typically faces"],
  "icebreakers": ["2 genuine, non-spammy conversation openers specifically mentioning their business domain or location"],
  "recommendedAngle": "Specific consultative sales angle (e.g., client acquisition, workflow automation, reputation marketing)"
}`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const text = response.text?.trim();
      if (text) {
        return JSON.parse(text);
      }
    } catch (err) {
      console.warn('Gemini research API call failed, falling back to heuristic engine:', err);
    }
  }

  // Fallback heuristic intelligence engine
  return {
    summary: `${lead.companyName} is an established ${lead.category.toLowerCase()} provider serving the ${lead.city || 'local'} market. They demonstrate strong local presence and focus on high-touch client delivery with opportunity to scale digital lead pipelines.`,
    painPoints: [
      `Inbound client acquisition predictability in competitive ${lead.category} sector`,
      'Manual follow-up lag causing high-intent prospects to explore alternative providers',
      'Need to streamline meeting scheduling and consultative discovery calls',
    ],
    icebreakers: [
      `I noticed your impressive work across ${lead.city || 'your area'} and wanted to connect with your team at ${lead.companyName}.`,
      `Given your focus as a top-tier ${lead.category.toLowerCase()} provider, I was curious how you currently handle new client inquiries during peak months.`,
    ],
    recommendedAngle: 'Automated high-touch sales pipeline & qualified meeting bookings',
  };
}

export async function personalizeEmailAI(params: {
  lead: {
    companyName: string;
    contactName: string;
    category: string;
    city?: string;
    website?: string;
  };
  templateSubject: string;
  templateBody: string;
  tone: 'professional' | 'friendly' | 'concise' | 'sales';
  senderName: string;
}) {
  const { lead, templateSubject, templateBody, tone, senderName } = params;
  const ai = getAiClient();

  const prompt = `You are a world-class sales copywriter.
Take the provided cold outreach email template and adapt it for this specific prospect.
CRITICAL SAFETY RULE: Never invent false awards, fake mutual connections, or non-existent facts about the business.
Tone: ${tone} (e.g. professional = respectful & consultative; friendly = conversational & warm; concise = under 75 words; sales = direct value proposition).

Lead Details:
- Contact Name: ${lead.contactName || 'there'}
- Company: ${lead.companyName}
- Category: ${lead.category}
- City: ${lead.city || 'your area'}
- Website: ${lead.website || 'your website'}
- Sender Name: ${senderName}

Original Subject Template:
${templateSubject}

Original Body Template:
${templateBody}

Return a JSON object strictly in this structure:
{
  "subject": "Personalized compelling subject line without spam words",
  "body": "Personalized email body text formatted cleanly with paragraphs",
  "reasoning": "Brief explanation of how the copy was tailored for this prospect"
}`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      });

      const text = response.text?.trim();
      if (text) {
        return JSON.parse(text);
      }
    } catch (err) {
      console.warn('Gemini personalize API call failed, using template replacement fallback:', err);
    }
  }

  // Fallback intelligent replacement
  const cleanSubject = templateSubject
    .replace(/{{business_name}}/g, lead.companyName)
    .replace(/{{contact_name}}/g, lead.contactName || 'there')
    .replace(/{{city}}/g, lead.city || 'your area')
    .replace(/{{category}}/g, lead.category);

  let cleanBody = templateBody
    .replace(/{{business_name}}/g, lead.companyName)
    .replace(/{{contact_name}}/g, lead.contactName || 'there')
    .replace(/{{city}}/g, lead.city || 'your area')
    .replace(/{{category}}/g, lead.category)
    .replace(/{{sender_name}}/g, senderName);

  if (tone === 'concise') {
    cleanBody = `Hi ${lead.contactName || 'there'},\n\nI noticed ${lead.companyName}'s work in ${lead.city || 'the market'}. We help ${lead.category} leaders generate predictable qualified meetings.\n\nWould you be open to a brief 10-minute chat this Thursday?\n\nBest,\n${senderName}`;
  }

  return {
    subject: cleanSubject,
    body: cleanBody,
    reasoning: `Applied dynamic variable interpolation tailored for ${lead.companyName} with ${tone} tone.`,
  };
}

export async function classifyReplyAI(params: {
  lead: { companyName: string; contactName: string };
  inboundText: string;
  previousOutbound?: string;
}) {
  const { lead, inboundText, previousOutbound } = params;
  const ai = getAiClient();

  const prompt = `You are an AI sales inbox assistant. Analyze this inbound prospect email reply.
Classify the intent into one of these strict categories:
- "Interested": Prospect shows genuine curiosity, wants to learn more, or is receptive.
- "Meeting Request": Prospect wants to schedule a call, provides times, or asks for a link.
- "Pricing": Prospect asks about cost, packages, or budget requirements.
- "Question": Prospect has specific technical or operational inquiries before proceeding.
- "Not Interested": Polite or direct decline ("not right now", "we have a vendor").
- "Out of Office": Automated out-of-office autoreply or leave notification.
- "Unsubscribe": Asks to be removed, opted out, or stop messaging.
- "General": Ambiguous or other general correspondence.

Context:
Prospect: ${lead.contactName} at ${lead.companyName}
Previous Message Sent: ${previousOutbound || 'N/A'}
Inbound Reply: "${inboundText}"

Return JSON strictly:
{
  "classification": "One of: Interested | Meeting Request | Pricing | Question | Not Interested | Out of Office | Unsubscribe | General",
  "sentiment": "positive | neutral | negative",
  "confidenceScore": 0.95,
  "summary": "1 sentence explanation of prospect intent",
  "suggestedAction": "e.g. Schedule meeting immediately / Send pricing sheet / Mark unsubscribed"
}`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const text = response.text?.trim();
      if (text) {
        return JSON.parse(text);
      }
    } catch (err) {
      console.warn('Gemini classify API failed, falling back:', err);
    }
  }

  // Heuristic classification
  const lower = inboundText.toLowerCase();
  if (lower.includes('unsubscribe') || lower.includes('remove me') || lower.includes('stop emailing')) {
    return {
      classification: 'Unsubscribe',
      sentiment: 'negative',
      confidenceScore: 0.98,
      summary: 'Prospect requested removal from mailing list.',
      suggestedAction: 'Immediately mark unsubscribed and cease sequences.',
    };
  }
  if (lower.includes('calendar') || lower.includes('schedule') || lower.includes('call') || lower.includes('zoom') || lower.includes('time') || lower.includes('meet')) {
    return {
      classification: 'Meeting Request',
      sentiment: 'positive',
      confidenceScore: 0.92,
      summary: 'Prospect is receptive to scheduling a live conversation.',
      suggestedAction: 'Provide Google Calendar slots or booking link.',
    };
  }
  if (lower.includes('price') || lower.includes('pricing') || lower.includes('cost') || lower.includes('how much')) {
    return {
      classification: 'Pricing',
      sentiment: 'positive',
      confidenceScore: 0.9,
      summary: 'Prospect is evaluating financial fit and pricing models.',
      suggestedAction: 'Provide transparent pricing overview and case study.',
    };
  }
  if (lower.includes('out of office') || lower.includes('automatic reply') || lower.includes('on leave')) {
    return {
      classification: 'Out of Office',
      sentiment: 'neutral',
      confidenceScore: 0.95,
      summary: 'Automated out of office notice.',
      suggestedAction: 'Pause sequence until return date.',
    };
  }
  if (lower.includes('not interested') || lower.includes('pass') || lower.includes('no thanks') || lower.includes('don\'t need')) {
    return {
      classification: 'Not Interested',
      sentiment: 'negative',
      confidenceScore: 0.88,
      summary: 'Prospect declined proposal.',
      suggestedAction: 'Acknowledge politely and close lead.',
    };
  }

  return {
    classification: 'Interested',
    sentiment: 'positive',
    confidenceScore: 0.85,
    summary: 'Prospect expressed positive interest in learning more.',
    suggestedAction: 'Send suggested times or booking link.',
  };
}

export async function draftReplyAI(params: {
  lead: { companyName: string; contactName: string };
  inboundMessage: string;
  classification: string;
  tone: string;
  senderName: string;
  bookingUrl: string;
}) {
  const { lead, inboundMessage, classification, tone, senderName, bookingUrl } = params;
  const ai = getAiClient();

  const prompt = `You are a consultative sales executive.
Draft an authentic, human, non-pushy email reply to this prospect's message.
Prospect: ${lead.contactName || 'Prospect'} at ${lead.companyName}
Their Message: "${inboundMessage}"
Classification: ${classification}
Tone: ${tone}
Sender Name: ${senderName}
Our Calendar Booking Link: ${bookingUrl}

Guidelines:
- If Meeting Request: provide 2 specific time options (e.g. Tomorrow at 2:00 PM or Thursday at 10:30 AM EST) and include the booking link: ${bookingUrl}.
- If Question/Pricing: answer transparently and suggest a 15-minute exploration.
- If Unsubscribe/Not Interested: respond graciously wishing them continued success.
- Never make unauthorized contractual commitments.

Return JSON:
{
  "subject": "Re: Subject line",
  "body": "Formatted email reply text with greetings and sign-off",
  "meetingSlotsOffered": ["Tuesday at 2:00 PM EST", "Wednesday at 11:00 AM EST"]
}`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const text = response.text?.trim();
      if (text) {
        return JSON.parse(text);
      }
    } catch (err) {
      console.warn('Gemini draft reply failed, falling back:', err);
    }
  }

  // Fallback reply drafting
  if (classification === 'Meeting Request' || classification === 'Interested') {
    return {
      subject: `Re: Conversation with ${lead.companyName}`,
      body: `Hi ${lead.contactName || 'there'},\n\nThanks for getting back to me! I'd love to walk you through how this works and share a few relevant examples for ${lead.companyName}.\n\nWould either of these times work for a quick 15-minute call?\n• Tomorrow at 2:00 PM EST\n• Thursday at 11:30 AM EST\n\nOr feel free to grab whatever slot suits your calendar here: ${bookingUrl}\n\nLooking forward to speaking,\n${senderName}`,
      meetingSlotsOffered: ['Tomorrow at 2:00 PM EST', 'Thursday at 11:30 AM EST'],
    };
  }

  if (classification === 'Pricing') {
    return {
      subject: `Re: Pricing details for ${lead.companyName}`,
      body: `Hi ${lead.contactName || 'there'},\n\nGreat question. Our client programs typically range from $1,500 - $3,500/mo depending on lead volume, outreach channels, and dedicated CRM automation. Everything is performance-backed with zero long-term lock-in.\n\nCould we jump on a brief 10-minute call so I can understand your current volume and quote you the exact tier?\n\nYou can pick a time that works here: ${bookingUrl}\n\nBest,\n${senderName}`,
      meetingSlotsOffered: ['Wednesday at 1:00 PM EST'],
    };
  }

  return {
    subject: `Re: Follow up with ${lead.companyName}`,
    body: `Hi ${lead.contactName || 'there'},\n\nThank you for following up! Happy to provide more details or address any questions you and the ${lead.companyName} team have.\n\nLet me know if you have 10 minutes later this week, or feel free to pick a time here: ${bookingUrl}\n\nBest regards,\n${senderName}`,
    meetingSlotsOffered: ['Thursday at 10:00 AM EST'],
  };
}
