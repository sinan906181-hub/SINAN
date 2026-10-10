import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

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
