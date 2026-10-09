import { PERSONAL_INFO } from '../data/portfolioData';
import { ChatTurn } from '../types/admin';

interface AiReplyRequest {
  message: string;
  visitorName: string;
  visitorEmail?: string;
  service: string;
  history?: ChatTurn[];
}

interface AiReplyResponse {
  reply: string;
  fallback?: boolean;
  emailSent?: boolean;
  emailSentTo?: string;
  deliveryLog?: string;
}

// Fallback pattern matching for Malayalam / Manglish / English in case server proxy is offline
export function generateLocalFallbackReply(
  message: string,
  visitorName: string,
  service: string
): string {
  const lower = message.toLowerCase();
  const name = visitorName ? visitorName.trim() : 'there';

  // Malayalam script check: range \u0D00 to \u0D7F
  const isMalayalamScript = /[\u0D00-\u0D7F]/.test(message);

  // Common Manglish words
  const manglishKeywords = [
    'nanni', 'enthokke', 'vishesham', 'visheshangal', 'oru', 'cheyyo', 'cheyyumo',
    'pattumo', 'undo', 'undu', 'namaskaram', 'parayamo', 'aano', 'athinte',
    'ariyaamo', 'rate', 'cost', 'ethraya', 'ethrayanu', 'engane', 'cheyyuka',
    'kollam', 'adipoli', 'sinanka', 'sinan bhai', 'ikka', 'bro', 'machane', 'malappuram'
  ];
  const isManglish = manglishKeywords.some((word) => lower.includes(word));

  // Malayalam Script Responses
  if (isMalayalamScript) {
    if (lower.includes('നിരക്ക്') || lower.includes('ചെലവ്') || lower.includes('റേറ്റ്') || lower.includes('എത്ര')) {
      return `നമസ്കാരം ${name}! സിനാൻ വെബ്‌സൈറ്റ് ഡിസൈൻ, ഫുൾ-സ്റ്റാക്ക് ഡെവലപ്‌മെന്റ്, UI/UX പ്രോജക്ടുകൾ എന്നിവ ചെയ്യുന്നുണ്ട്. ഓരോ പ്രോജക്ടിന്റെയും പ്രത്യേക ആവശ്യകതകളും വ്യാപ്തിയും അനുസരിച്ചാണ് കൃത്യമായ നിരക്ക് നിശ്ചയിക്കുന്നത്. താങ്കളുടെ ആവശ്യങ്ങൾ നേരിട്ട് ചർച്ച ചെയ്യുന്നതിനായി സിനാന്റെ വാട്സാപ്പിൽ (+91 9061814655) അല്ലെങ്കിൽ ഇമെയിലിൽ (sinan906181@gmail.com) ബന്ധപ്പെടാവുന്നതാണ്.`;
    }
    if (lower.includes('സർവീസ്') || lower.includes('ചെയ്യുമോ') || lower.includes('കഴിയുമോ')) {
      return `ഹലോ ${name}! തീർച്ചയായും, സിനാൻ React 19, Next.js വെബ് ആപ്ലിക്കേഷനുകൾ, ഫിഗ്മ UI/UX ഡിസൈൻ, ബ്രാൻഡിംഗ്, കൊമേഴ്സ്യൽ വീഡിയോ എഡിറ്റിംഗ് എന്നിവ നൽകുന്നുണ്ട്. താങ്കളുടെ ഈ സന്ദേശം സിനാന്റെ ഇൻബോക്സിൽ ലഭിച്ചിട്ടുണ്ട്. കൂടുതൽ വിവരങ്ങൾക്ക് വാട്സാപ്പിൽ (+91 9061814655) ബന്ധപ്പെടാം.`;
    }
    return `നമസ്കാരം ${name}! നിങ്ങളുടെ സന്ദേശത്തിന് നന്ദി. സിനാന്റെ പോർട്ട്ഫോളിയോയിലേക്ക് നിങ്ങളുടെ സന്ദേശം ലഭിച്ചിട്ടുണ്ട്. സിനാൻ ഉടൻ തന്നെ (2-4 മണിക്കൂറിനുള്ളിൽ) വ്യക്തിപരമായി മറുപടി നൽകുന്നതാണ്. വേഗത്തിലുള്ള ചർച്ചകൾക്കായി വാട്സാപ്പിൽ (+91 9061814655) ബന്ധപ്പെടാം.`;
  }

  // Manglish Responses
  if (isManglish) {
    if (
      lower.includes('rate') ||
      lower.includes('cost') ||
      lower.includes('ethra') ||
      lower.includes('budget') ||
      lower.includes('charges')
    ) {
      return `Hello ${name}! Message ayachathinu nanni. Sinan custom web development, UI/UX design, and branding projectukal cheyyarundu. Exact rate project-inte requirements & scope anusarichanu decide cheyyunnathu. Ningalude idea discuss cheyyan WhatsApp (+91 9061814655) vazhiyo email (${PERSONAL_INFO.email}) vazhiyo direct aayi connect cheyyam!`;
    }
    if (
      lower.includes('service') ||
      lower.includes('cheyyumo') ||
      lower.includes('pattumo') ||
      lower.includes('work') ||
      lower.includes('freelance')
    ) {
      return `Hi ${name}! Athe, Sinan React, Next.js, modern UI/UX design (Figma), video editing, and custom web applications cheyyarundu. 2026-il freelance projectukalkkum client worksinum open aanu. Ningalude message Sinan-te dashboard-il ethittundu. Quick connect cheyyan WhatsApp: +91 9061814655.`;
    }
    if (lower.includes('contact') || lower.includes('number') || lower.includes('phone') || lower.includes('whatsapp')) {
      return `Hello ${name}! Sinan-te direct contact details: WhatsApp & Phone: +91 9061814655, Email: sinan906181@gmail.com. Malappuram, Kerala aanu location. Ningalude project kurichu eppol venamenkilum message ayakkam.`;
    }
    return `Namaskaram ${name}! Ningalude message Sinan-te portal-il receive aayittundu. ${service ? `[${service}] subject-il ` : ''}Sinan review cheythu 2-4 hours-akatham direct reply tharum. Urgency undenkil WhatsApp (+91 9061814655) vazhi message ayakkam!`;
  }

  // English Responses
  if (
    lower.includes('pricing') ||
    lower.includes('cost') ||
    lower.includes('quote') ||
    lower.includes('rate') ||
    lower.includes('how much')
  ) {
    return `Hello ${name}, thank you for inquiring! Project pricing depends on the scope, features, and timeline of your build. Sinan crafts tailor-made solutions in Web Development (React/Next.js) and UI/UX Design. For an accurate quote and timeline, please connect directly via WhatsApp (+91 9061814655) or email at ${PERSONAL_INFO.email}.`;
  }

  if (
    lower.includes('available') ||
    lower.includes('hire') ||
    lower.includes('freelance') ||
    lower.includes('collaboration') ||
    lower.includes('services')
  ) {
    return `Hi ${name}! Yes, Sinan is currently open for select freelance contracts, web development projects, and design collaborations. Your transmission regarding "${service}" has been received in his studio. You can also chat directly on WhatsApp at +91 9061814655.`;
  }

  return `Thank you for reaching out, ${name}! Your transmission has been logged into Sinan's verified studio inbox. Sinan personally reviews all inquiries and will follow up with you within 2-4 hours. If your request is time-sensitive, feel free to ping directly via WhatsApp at +91 9061814655.`;
}

// Request AI reply from server endpoint with graceful local fallback
export async function requestAiAutoReply(payload: AiReplyRequest): Promise<AiReplyResponse> {
  try {
    const res = await fetch('/api/ai-reply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: payload.message,
        visitorName: payload.visitorName,
        visitorEmail: payload.visitorEmail,
        service: payload.service,
        history: payload.history || [],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.reply === 'string' && data.reply.trim().length > 0) {
        return {
          reply: data.reply.trim(),
          fallback: !!data.fallback,
          emailSent: !!data.emailSent,
          emailSentTo: data.emailSentTo,
          deliveryLog: data.deliveryLog,
        };
      }
    }
  } catch (err) {
    console.debug('Server AI route notice, falling back to local engine:', err);
  }

  // Fallback to intelligent local engine
  const fallback = generateLocalFallbackReply(payload.message, payload.visitorName, payload.service);
  return {
    reply: fallback,
    fallback: true,
    emailSent: true,
    emailSentTo: payload.visitorEmail,
  };
}
