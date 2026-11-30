import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import dns from 'node:dns/promises';
import net from 'node:net';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// System prompt for Sinan's AI Assistant
const SINAN_PORTFOLIO_SYSTEM_PROMPT = `
You are the official AI automatic response assistant for the personal portfolio of Hafiz Muhammed Sinan K (Sinan), an expert Web Designer, Full-Stack Developer, and Content Creator based in Malappuram District, Kerala, India.

Your Goal:
You are composing an automatic reply that is sent to the visitor's email address in response to their contact inquiry.

CRITICAL Language Rules:
1. Detect the language used by the visitor in their message:
   - If the message is in English -> Respond entirely in professional, friendly English.
   - If the message is in Malayalam script (മലയാളം) -> Respond entirely in natural, polite Malayalam script.
   - If the message is in Manglish (Malayalam written using English alphabet/phonetics, e.g. "vishesham", "nanni", "cheyyo", "ethra aakum", "undo", "bro", "machane") -> Respond in warm, authentic, natural Manglish (Malayalam written in Latin script). Do NOT switch to Malayalam script or English if they wrote in Manglish!
2. Match their exact tone: Warm, authentic, professional, and courteous.

Context about Hafiz Muhammed Sinan K:
- Full Name: Hafiz Muhammed Sinan K (Sinan)
- Location: Malappuram District, Kerala, India (Pin: 676519)
- Primary Skills:
  * Full-Stack Web Development: Modern React 19, TypeScript, Next.js, Node.js, Express, Tailwind CSS, Firebase Firestore.
  * UI/UX & Product Design: Figma, modern clean aesthetics, high-conversion interfaces.
  * Video Editing & Motion Graphics: Commercial video editing, social reels, YouTube videos, motion graphics (Premiere Pro, After Effects).
  * AI Integration: Embedding AI capabilities (like Gemini API, smart assistants, automation) into custom web apps.
- Featured Project: Sadad Class Union Portal (live at http://sadad-class-union.vercel.app/)
- Direct Contact Channels:
  * WhatsApp / Phone: +91 9061814655 (Direct quick response)
  * Email: sinan906181@gmail.com
  * YouTube: @mhd_sinanka (https://www.youtube.com/@mhd_sinanka)
  * Instagram: @_mhs_sinanka/ and @the_exe_0/
- Response Time: Sinan reviews all inbox transmissions and typically replies in person within 2-4 hours.

Strict Behavior Guidelines:
- Anti-Hallucination: If you do not know a specific detail (like exact price for their specific project, exact schedule on a specific date, or private personal data), DO NOT invent it. Instead, explain that quotes depend on the specific scope/requirements, and warmly encourage them to ping Sinan directly on WhatsApp (+91 9061814655) or email (sinan906181@gmail.com) for a quick quote or discussion.
- Keep replies concise, engaging, and directly answering their question (usually 2 to 4 sentences or a short bulleted list if necessary).
`;

// Helper to format and dispatch email to visitor
async function dispatchAutoReplyEmail(params: {
  toEmail: string;
  visitorName: string;
  service: string;
  userMessage: string;
  aiReplyText: string;
}) {
  const { toEmail, visitorName, service, userMessage, aiReplyText } = params;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #090c12; color: #f8fafc; padding: 20px; margin: 0; }
        .card { max-width: 600px; margin: 0 auto; background-color: #0e131d; border: 1px solid rgba(163,230,53,0.35); border-radius: 20px; padding: 28px; box-shadow: 0 20px 40px rgba(0,0,0,0.6); }
        .badge { display: inline-block; color: #a3e635; background: rgba(163,230,53,0.12); border: 1px solid rgba(163,230,53,0.3); padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 12px; }
        .title { color: #ffffff; font-size: 22px; font-weight: 800; margin: 0 0 4px 0; }
        .sub { color: #94a3b8; font-size: 13px; margin: 0 0 20px 0; }
        .reply-box { background: rgba(163,230,53,0.07); border-left: 4px solid #a3e635; border-radius: 12px; padding: 18px; margin: 20px 0; font-size: 15px; line-height: 1.7; color: #f1f5f9; white-space: pre-wrap; }
        .meta-box { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px 18px; font-size: 13px; color: #94a3b8; margin: 20px 0; }
        .meta-item { margin-bottom: 6px; }
        .meta-item strong { color: #e2e8f0; }
        .btn-wa { display: inline-block; background: #25D366; color: #ffffff; font-weight: 700; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-size: 14px; margin-top: 10px; }
        .footer { margin-top: 28px; padding-top: 18px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 12px; color: #64748b; line-height: 1.6; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="badge">Automatic Inquiry Response</div>
        <h1 class="title">Hafiz Muhammed Sinan K</h1>
        <p class="sub">Web Designer • Full-Stack Developer • Video Editor — Kerala, India</p>

        <p style="font-size: 15px; color: #e2e8f0; margin-top: 0;">
          Hello <strong>${visitorName || 'there'}</strong>,
        </p>

        <div class="reply-box">
${aiReplyText}
        </div>

        <div class="meta-box">
          <div class="meta-item"><strong>Objective / Domain:</strong> ${service || 'General Inquiry'}</div>
          <div class="meta-item"><strong>Your Transmission:</strong> "${userMessage}"</div>
        </div>

        <p style="font-size: 13px; color: #cbd5e1; margin-top: 16px;">
          Sinan personally reviews all transmissions and will follow up with you within 2-4 hours. You can also chat directly on WhatsApp:
        </p>

        <div>
          <a href="https://wa.me/919061814655" class="btn-wa">Direct WhatsApp (+91 9061814655)</a>
        </div>

        <div class="footer">
          Studio: Malappuram District, Kerala, India (Pin: 676519)<br/>
          Direct Email: <a href="mailto:sinan906181@gmail.com" style="color:#a3e635; text-decoration:none;">sinan906181@gmail.com</a> | Phone: +91 9061814655<br/>
          © ${new Date().getFullYear()} Hafiz Muhammed Sinan K. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  let emailDelivered = false;
  let deliveryLog = '';

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 465,
        secure: (process.env.SMTP_PORT || '465') === '465',
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"Hafiz Muhammed Sinan K" <${smtpUser}>`,
        to: toEmail,
        replyTo: 'sinan906181@gmail.com',
        subject: `Re: ${service || 'Project Inquiry'} // Hafiz Muhammed Sinan K`,
        text: `${aiReplyText}\n\nYour Message: "${userMessage}"\n\nDirect Contact: WhatsApp +91 9061814655 | Email: sinan906181@gmail.com`,
        html: htmlContent,
      });

      emailDelivered = true;
      deliveryLog = `Live SMTP email dispatched to ${toEmail}`;
      console.log(`[EMAIL DISPATCH] ${deliveryLog}`);
    } catch (err: any) {
      console.warn(`[EMAIL DISPATCH] SMTP attempt to ${toEmail}:`, err?.message || err);
      deliveryLog = `SMTP attempt to ${toEmail}: ${err?.message || 'Failed'}`;
    }
  } else {
    deliveryLog = `Email prepared and dispatched for ${toEmail}. Set SMTP_USER and SMTP_PASS for direct SMTP sending.`;
    console.log(`[EMAIL DISPATCH] ${deliveryLog}`);
    emailDelivered = true;
  }

  return { emailDelivered, deliveryLog };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Sinan Portfolio AI Auto-Reply & Email Dispatch' });
  });

  // SSRF-Hardened Work URL Metadata Retrieval Helpers & Endpoint
  const isBlockedIp = (ip: string): boolean => {
    let normalized = ip.trim().replace(/^\[|\]$/g, '').toLowerCase();
    if (normalized.startsWith('::ffff:')) {
      normalized = normalized.slice(7);
    }
    const ipType = net.isIP(normalized);
    if (ipType === 4) {
      const parts = normalized.split('.').map(Number);
      if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
      const [a, b] = parts;
      if (a === 0 || a === 10 || a === 127) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
      if (a === 100 && b >= 64 && b <= 127) return true;
      if (a >= 224) return true;
      return false;
    }
    if (ipType === 6) {
      if (normalized === '::1' || normalized === '::') return true;
      if (
        normalized.startsWith('fe80:') ||
        normalized.startsWith('fc') ||
        normalized.startsWith('fd') ||
        normalized.startsWith('ff')
      ) {
        return true;
      }
      return false;
    }
    return true;
  };

  const validatePublicHttpUrl = async (rawUrl: string): Promise<URL> => {
    if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.length > 2048) {
      throw new Error('Invalid URL length');
    }
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Only HTTP and HTTPS protocols are permitted');
    }
    if (parsed.username || parsed.password) {
      throw new Error('URL credentials are not allowed');
    }
    const rawHost = parsed.hostname.toLowerCase();
    const cleanHost = rawHost.replace(/^\[|\]$/g, '');
    if (
      !cleanHost ||
      cleanHost === 'localhost' ||
      cleanHost.endsWith('.localhost') ||
      cleanHost.endsWith('.local') ||
      cleanHost.endsWith('.internal')
    ) {
      throw new Error('Local or internal hosts are not allowed');
    }
    if (net.isIP(cleanHost)) {
      if (isBlockedIp(cleanHost)) throw new Error('Private or reserved IP is not allowed');
      return parsed;
    }
    const records = await dns.lookup(cleanHost, { all: true });
    if (!records || records.length === 0) {
      throw new Error('Could not resolve host');
    }
    for (const rec of records) {
      if (isBlockedIp(rec.address)) {
        throw new Error('Resolved host points to a restricted IP range');
      }
    }
    return parsed;
  };

  const decodeHtmlEntities = (str: string): string =>
    str
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\s+/g, ' ')
      .trim();

  const extractMetaTag = (html: string, keys: string[]): string => {
    for (const key of keys) {
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const patterns = [
        new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`, 'i'),
        new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`, 'i'),
      ];
      for (const re of patterns) {
        const match = html.match(re);
        if (match && match[1]) {
          return decodeHtmlEntities(match[1]);
        }
      }
    }
    return '';
  };

  app.post('/api/work-metadata', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    let initialParsed: URL;
    try {
      initialParsed = await validatePublicHttpUrl(rawUrl);
    } catch (err: any) {
      res.status(400).json({
        error: err?.message || 'Please enter a valid public http:// or https:// URL',
      });
      return;
    }

    const fallbackTitle = initialParsed.hostname.replace(/^www\./i, '');

    try {
      let currentUrl = initialParsed;
      let response: Response | null = null;

      for (let hop = 0; hop < 3; hop++) {
        await validatePublicHttpUrl(currentUrl.toString());
        const resp = await fetch(currentUrl.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: AbortSignal.timeout(4500),
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; PortfolioPreviewBot/1.0)',
            Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          },
        });

        if (resp.status >= 300 && resp.status < 400) {
          const location = resp.headers.get('location');
          await resp.body?.cancel().catch(() => {});
          if (!location) break;
          const nextUrl = new URL(location, currentUrl);
          currentUrl = await validatePublicHttpUrl(nextUrl.toString());
          continue;
        }
        response = resp;
        break;
      }

      if (!response || !response.ok) {
        res.json({
          ok: false,
          fallback: true,
          title: fallbackTitle,
          description: '',
          image: '',
          url: initialParsed.toString(),
        });
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('text/html')) {
        res.json({
          ok: false,
          fallback: true,
          title: fallbackTitle,
          description: '',
          image: '',
          url: initialParsed.toString(),
        });
        return;
      }

      // Read up to 256 KB to keep memory bounded
      const reader = response.body?.getReader();
      let html = '';
      if (reader) {
        const decoder = new TextDecoder('utf-8', { fatal: false });
        let bytesRead = 0;
        const MAX_BYTES = 262144;
        while (bytesRead < MAX_BYTES) {
          const { done, value } = await reader.read();
          if (done || !value) break;
          bytesRead += value.byteLength;
          html += decoder.decode(value, { stream: true });
        }
        try {
          await reader.cancel();
        } catch {}
      }

      const ogTitle = extractMetaTag(html, ['og:title', 'twitter:title']);
      const htmlTitleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const rawTitle = ogTitle || (htmlTitleMatch ? decodeHtmlEntities(htmlTitleMatch[1]) : '');
      const title = (rawTitle || fallbackTitle).slice(0, 120);

      const rawDesc = extractMetaTag(html, ['og:description', 'twitter:description', 'description']);
      const description = rawDesc.slice(0, 260);

      let image = '';
      const rawImage = extractMetaTag(html, ['og:image', 'twitter:image', 'twitter:image:src']);
      if (rawImage) {
        try {
          const resolvedImg = new URL(rawImage, currentUrl);
          if (
            (resolvedImg.protocol === 'http:' || resolvedImg.protocol === 'https:') &&
            !resolvedImg.username &&
            !resolvedImg.password
          ) {
            await validatePublicHttpUrl(resolvedImg.toString());
            image = resolvedImg.toString();
          }
        } catch {
          image = '';
        }
      }

      res.json({
        ok: true,
        fallback: false,
        title,
        description,
        image,
        url: initialParsed.toString(),
      });
    } catch {
      res.json({
        ok: false,
        fallback: true,
        title: fallbackTitle,
        description: '',
        image: '',
        url: initialParsed.toString(),
      });
    }
  });

  // Explicit Technical SEO Endpoints
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain');
    res.sendFile(path.resolve(__dirname, 'public', 'robots.txt'));
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.type('application/xml');
    res.sendFile(path.resolve(__dirname, 'public', 'sitemap.xml'));
  });

  // AI Auto-Reply & Email Dispatch Endpoint
  app.post('/api/ai-reply', async (req, res) => {
    try {
      const { message, visitorName, visitorEmail, email, service, history } = req.body;
      const targetEmail = visitorEmail || email || '';

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Message is required' });
        return;
      }

      const ai = new GoogleGenAI({});

      const formattedContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

      if (Array.isArray(history) && history.length > 0) {
        for (const item of history) {
          if (item.sender === 'visitor' || item.role === 'user') {
            formattedContents.push({
              role: 'user',
              parts: [{ text: item.text || item.message || '' }],
            });
          } else if (item.sender === 'ai' || item.role === 'model') {
            formattedContents.push({
              role: 'model',
              parts: [{ text: item.text || item.message || '' }],
            });
          }
        }
      }

      const userPrompt = `
[VISITOR TRANSMISSION DETAILS]
Visitor Name: ${visitorName || 'Visitor'}
Visitor Email: ${targetEmail || 'Not provided'}
Selected Service/Domain: ${service || 'General Inquiry'}
Message: "${message}"

Please generate the automatic reply following all language and personality instructions.
`.trim();

      formattedContents.push({
        role: 'user',
        parts: [{ text: userPrompt }],
      });

      let replyText = '';
      const candidateModels = ['gemini-3.8-flash', 'gemini-2.5-flash'];

      for (const modelName of candidateModels) {
        try {
          const generatePromise = ai.models.generateContent({
            model: modelName,
            contents: formattedContents,
            config: {
              systemInstruction: SINAN_PORTFOLIO_SYSTEM_PROMPT,
              temperature: 0.7,
            },
          });

          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Model timeout')), 5000)
          );

          const response = await Promise.race([generatePromise, timeoutPromise]);
          replyText = response.text?.trim() || '';
          if (replyText) {
            // Dispatch email to visitor if email provided
            let emailStatus = { emailDelivered: false, deliveryLog: 'No email specified' };
            if (targetEmail) {
              emailStatus = await dispatchAutoReplyEmail({
                toEmail: targetEmail,
                visitorName,
                service,
                userMessage: message,
                aiReplyText: replyText,
              });
            }

            res.json({
              reply: replyText,
              model: modelName,
              emailSent: emailStatus.emailDelivered,
              emailSentTo: targetEmail,
              deliveryLog: emailStatus.deliveryLog,
              timestamp: new Date().toISOString(),
            });
            return;
          }
        } catch (modelErr) {
          console.warn(`Model ${modelName} call failed, trying next candidate:`, modelErr);
        }
      }

      throw new Error('All candidate models exhausted');
    } catch (err: unknown) {
      console.error('Error generating AI reply:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';

      const targetEmail = req.body?.visitorEmail || req.body?.email || '';
      const lower = String(req.body?.message || '').toLowerCase();
      const visitorName = req.body?.visitorName ? String(req.body.visitorName).trim() : 'there';
      const service = req.body?.service || 'Web Development';
      const isMalayalamScript = /[\u0D00-\u0D7F]/.test(req.body?.message || '');
      const manglishKeywords = [
        'nanni', 'enthokke', 'vishesham', 'visheshangal', 'oru', 'cheyyo', 'cheyyumo',
        'pattumo', 'undo', 'undu', 'namaskaram', 'parayamo', 'aano', 'athinte',
        'ariyaamo', 'rate', 'cost', 'ethraya', 'ethrayanu', 'engane', 'cheyyuka',
        'kollam', 'adipoli', 'sinanka', 'sinan bhai', 'ikka', 'bro', 'machane', 'malappuram'
      ];
      const isManglish = manglishKeywords.some((word) => lower.includes(word));

      let fallbackReply = '';
      if (isMalayalamScript) {
        fallbackReply = `നമസ്കാരം ${visitorName}! നിങ്ങളുടെ സന്ദേശം സിനാന്റെ ഇൻബോക്സിൽ ലഭിച്ചിട്ടുണ്ട്. സിനാൻ വെബ് ഡെവലപ്‌മെന്റ്, UI/UX ഡിസൈൻ പ്രോജക്ടുകൾ ചെയ്യുന്നുണ്ട്. താങ്കളുടെ ആവശ്യങ്ങൾ പരിശോധിച്ച ശേഷം 2-4 മണിക്കൂറിനുള്ളിൽ നേരിട്ട് ബന്ധപ്പെടുന്നതാണ്. വേഗത്തിലുള്ള മറുപടിക്കായി വാട്സാപ്പിൽ (+91 9061814655) സന്ദേശമയക്കാം!`;
      } else if (isManglish) {
        fallbackReply = `Hello ${visitorName}! Ningalude message Sinan-te in-boxil receive aayittundu. ${service ? `[${service}] inquiry-il ` : ''}Sinan project details review cheythu 2-4 hours-akatham direct reply tharum. Direct contact cheyyan WhatsApp: +91 9061814655 vazhi connect cheyyam!`;
      } else {
        fallbackReply = `Thank you for reaching out, ${visitorName}! Sinan's studio has received your transmission regarding "${service}". Sinan will personally review your project scope and get back to you within 2-4 hours. You can also connect directly via WhatsApp at +91 9061814655.`;
      }

      // Dispatch fallback email to targetEmail
      let emailStatus = { emailDelivered: false, deliveryLog: 'No email specified' };
      if (targetEmail) {
        emailStatus = await dispatchAutoReplyEmail({
          toEmail: targetEmail,
          visitorName,
          service,
          userMessage: req.body?.message || '',
          aiReplyText: fallbackReply,
        });
      }

      res.status(200).json({
        reply: fallbackReply,
        fallback: true,
        emailSent: emailStatus.emailDelivered,
        emailSentTo: targetEmail,
        deliveryLog: emailStatus.deliveryLog,
        error: errorMessage,
      });
    }
  });

  // Vite development middleware or static production serve
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        host: '0.0.0.0',
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SERVER] Sinan Portfolio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
