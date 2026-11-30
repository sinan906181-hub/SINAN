import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Mail,
  Phone,
  MessageSquare,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Copy,
  Check,
  MapPin,
  Clock,
  ExternalLink,
  Youtube,
  Instagram,
  CornerDownLeft,
  Globe,
  Flame,
  AlertCircle,
  RotateCcw,
  Bot,
  User,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { soundManager } from '../utils/audio';
import { db } from '../firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ContactInquiry, NotificationItem, ActivityLog, ChatTurn, AvailabilityStatusItem } from '../types/admin';
import { requestAiAutoReply } from '../utils/aiReplyService';
import { getActiveAvailabilityStatus, PORTFOLIO_UPDATED_EVENT } from '../utils/portfolioManager';
import { Magnetic } from './Magnetic';

const STATUS_CARD_THEMES: Record<
  AvailabilityStatusItem['badgeColor'],
  {
    glow: string;
    borderHover: string;
    ping: string;
    dot: string;
    badge: string;
    icon: string;
  }
> = {
  lime: {
    glow: 'bg-[#a3e635]/10',
    borderHover: 'hover:border-[#a3e635]/40',
    ping: 'bg-[#a3e635]',
    dot: 'bg-[#a3e635]',
    badge: 'text-[#a3e635] bg-[#a3e635]/15 border-[#a3e635]/30',
    icon: 'text-[#a3e635]',
  },
  amber: {
    glow: 'bg-amber-400/10',
    borderHover: 'hover:border-amber-400/40',
    ping: 'bg-amber-400',
    dot: 'bg-amber-400',
    badge: 'text-amber-300 bg-amber-400/15 border-amber-400/30',
    icon: 'text-amber-400',
  },
  rose: {
    glow: 'bg-rose-400/10',
    borderHover: 'hover:border-rose-400/40',
    ping: 'bg-rose-400',
    dot: 'bg-rose-400',
    badge: 'text-rose-300 bg-rose-400/15 border-rose-400/30',
    icon: 'text-rose-400',
  },
  sky: {
    glow: 'bg-sky-400/10',
    borderHover: 'hover:border-sky-400/40',
    ping: 'bg-sky-400',
    dot: 'bg-sky-400',
    badge: 'text-sky-300 bg-sky-400/15 border-sky-400/30',
    icon: 'text-sky-400',
  },
};

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: 'Full-Stack Web Development',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastSubmittedEmail, setLastSubmittedEmail] = useState<string>('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<AvailabilityStatusItem>(getActiveAvailabilityStatus);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleStatusUpdate = () => {
      setActiveStatus(getActiveAvailabilityStatus());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, handleStatusUpdate);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, handleStatusUpdate);
  }, []);

  const statusTheme = STATUS_CARD_THEMES[activeStatus.badgeColor || 'lime'];

  const serviceOptions = [
    'Full-Stack Web Development',
    'UI/UX & Product Design',
    'Video Editing & Motion Post-Production',
    'E-Commerce & Digital Branding',
    'AI Integration & Custom Engineering',
  ];

  const handleCopy = (text: string, label: string) => {
    soundManager.playPop();
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      soundManager.playClick();
      formRef.current?.requestSubmit();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;

    soundManager.playClick();
    setIsSubmitting(true);
    setSubmitError(null);

    const submittedName = formData.name.trim();
    const submittedEmail = formData.email.trim();
    const submittedService = formData.service;
    const submittedMessage = formData.message.trim();

    setLastSubmittedEmail(submittedEmail);

    const newInquiryId = 'inq-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newInquiry: ContactInquiry = {
      id: newInquiryId,
      name: submittedName,
      email: submittedEmail,
      topic: submittedService,
      message: submittedMessage,
      timestamp: formattedTime,
      date: formattedDate,
      read: false,
      status: 'new',
      starred: false,
    };

    try {
      // 1. Send to Firestore database
      try {
        const docRef = await addDoc(collection(db, 'inquiries'), {
          ...newInquiry,
          createdAt: serverTimestamp(),
        });
        newInquiry.firestoreDocId = docRef.id;
      } catch (firestoreErr) {
        console.warn('Firestore write warning (saving locally as fallback):', firestoreErr);
      }

      // 2. Save into Admin Portal localStorage collections
      const existingInquiriesJson = localStorage.getItem('sinan_admin_inquiries');
      const existingInquiries: ContactInquiry[] = existingInquiriesJson ? JSON.parse(existingInquiriesJson) : [];
      const updatedInquiries = [newInquiry, ...existingInquiries.filter((i) => i.id !== newInquiry.id)];
      localStorage.setItem('sinan_admin_inquiries', JSON.stringify(updatedInquiries));

      // 3. Create Admin Notification
      const newNotification: NotificationItem = {
        id: 'notif-' + Date.now(),
        title: `New Transmission from ${newInquiry.name}`,
        message: `${newInquiry.topic}: "${newInquiry.message.slice(0, 80)}${newInquiry.message.length > 80 ? '...' : ''}"`,
        time: 'Just now',
        read: false,
        priority: 'high',
        type: 'message',
      };
      const existingNotifsJson = localStorage.getItem('sinan_admin_notifications');
      const existingNotifs: NotificationItem[] = existingNotifsJson ? JSON.parse(existingNotifsJson) : [];
      localStorage.setItem('sinan_admin_notifications', JSON.stringify([newNotification, ...existingNotifs]));

      // 4. Create Activity Audit Log
      const newLog: ActivityLog = {
        id: 'log-' + Date.now(),
        timestamp: 'Just now',
        user: newInquiry.name,
        action: `Submitted contact inquiry for ${newInquiry.topic}`,
        category: 'API',
        ip: 'Direct Transmission (Client)',
        status: 'success',
        details: { email: newInquiry.email, service: newInquiry.topic },
      };
      const existingLogsJson = localStorage.getItem('sinan_admin_logs');
      const existingLogs: ActivityLog[] = existingLogsJson ? JSON.parse(existingLogsJson) : [];
      localStorage.setItem('sinan_admin_logs', JSON.stringify([newLog, ...existingLogs]));

      // 5. Dispatch real-time window event to instantly update active Admin Portal view
      window.dispatchEvent(new CustomEvent('sinan_contact_submitted', { detail: newInquiry }));

      // Clear the form fields immediately
      setFormData({
        name: '',
        email: '',
        service: 'Full-Stack Web Development',
        message: '',
      });

      setIsSubmitting(false);
      setIsSuccess(true);
      soundManager.playSuccess();

      // Trigger automatic AI reply and dispatch to the visitor's email
      requestAiAutoReply({
        message: submittedMessage,
        visitorName: submittedName,
        visitorEmail: submittedEmail,
        service: submittedService,
      })
        .then(async (aiResponse) => {
          const aiTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          const updatedInquiry: ContactInquiry = {
            ...newInquiry,
            status: 'replied',
            aiReplied: true,
            aiReplyText: aiResponse.reply,
            aiReplyTimestamp: aiTime,
          };

          // Update in Firestore
          if (newInquiry.firestoreDocId) {
            try {
              const docRef = doc(db, 'inquiries', newInquiry.firestoreDocId);
              await updateDoc(docRef, {
                aiReplied: true,
                aiReplyText: aiResponse.reply,
                aiReplyTimestamp: aiTime,
                status: 'replied',
                emailSentTo: submittedEmail,
              });
            } catch (dbErr) {
              console.debug('Firestore inquiry update notice:', dbErr);
            }
          }

          // Update in localStorage for Admin Portal
          try {
            const currentInqsJson = localStorage.getItem('sinan_admin_inquiries');
            if (currentInqsJson) {
              const inqs: ContactInquiry[] = JSON.parse(currentInqsJson);
              const idx = inqs.findIndex((i) => i.id === newInquiry.id);
              if (idx !== -1) {
                inqs[idx] = updatedInquiry;
                localStorage.setItem('sinan_admin_inquiries', JSON.stringify(inqs));
                window.dispatchEvent(new CustomEvent('sinan_contact_submitted', { detail: updatedInquiry }));
              }
            }
          } catch {}
        })
        .catch((err) => console.error('AI email auto-reply background dispatch error:', err));

      setTimeout(() => setIsSuccess(false), 10000);
    } catch (err) {
      console.error('Submission failed:', err);
      setIsSubmitting(false);
      setSubmitError('Failed to dispatch message. Please check your connection or contact directly via WhatsApp/Email.');
      soundManager.playPop();
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-32 px-4 sm:px-6 lg:px-12 relative bg-[#050507] text-white overflow-hidden border-t border-white/[0.08]"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#a3e635]/5 rounded-full blur-[200px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto">
        {/* Section Headline */}
        <motion.div
          initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-4xl mx-auto mb-16 sm:mb-20"
        >
          <div className="inline-flex items-center gap-2 font-mono-code text-xs sm:text-sm text-[#a3e635] tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-[#a3e635]/10 border border-[#a3e635]/20 shadow-[0_0_20px_rgba(163,230,53,0.15)]">
            <span className="w-2 h-2 rounded-full bg-[#a3e635] animate-pulse" />
            <span>#05 // INITIATE TRANSMISSION</span>
          </div>

          <h2 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white leading-[0.95] drop-shadow-[0_0_40px_rgba(163,230,53,0.15)]">
            LET'S CREATE SOMETHING <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a3e635] via-[#d4f83a] to-[#84cc16]">GREAT.</span>
          </h2>

          <p className="mt-6 text-white/75 text-sm sm:text-base md:text-lg font-sans max-w-2xl mx-auto leading-relaxed">
            Have a project in mind, an inquiry, or looking to scale your brand? Send a message and let's craft something unforgettable.
          </p>
        </motion.div>

        {/* 2-Column Contact Suite */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Direct Verified Channels & Status */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Availability Badge Card */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={`p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#0e131b] to-[#07090e] border border-white/[0.12] ${statusTheme.borderHover} transition-[border-color,box-shadow] duration-500 shadow-xl relative overflow-hidden group`}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 ${statusTheme.glow} rounded-full blur-3xl pointer-events-none`} />

              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-3 w-3 shrink-0">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${statusTheme.ping} opacity-75`}></span>
                    <span className={`relative inline-flex rounded-full h-3 w-3 ${statusTheme.dot}`}></span>
                  </span>
                  <span className="font-mono-code text-xs font-bold text-white uppercase tracking-wider">
                    {activeStatus.headerLabel}
                  </span>
                </div>
                <span className={`text-[11px] font-mono-code px-2.5 py-0.5 rounded-full border font-semibold shrink-0 ${statusTheme.badge}`}>
                  {activeStatus.badgeText}
                </span>
              </div>

              <div className="space-y-2.5 text-xs font-mono-code text-white/70">
                <div className="flex items-center gap-2.5">
                  <MapPin className={`w-4 h-4 ${statusTheme.icon} shrink-0`} />
                  <span className="text-white font-medium">{activeStatus.locationText}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className={`w-4 h-4 ${statusTheme.icon} shrink-0`} />
                  <span>{activeStatus.responseTimeText}</span>
                </div>
                {activeStatus.note && (
                  <div className="pt-1.5 mt-1.5 border-t border-white/[0.06] text-[11px] text-white/75 leading-relaxed">
                    {activeStatus.note}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Direct Connect Buttons */}
            <div className="space-y-3">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="text-xs font-mono-code text-[#a3e635] uppercase tracking-widest font-bold"
              >
                DIRECT CONTACT CHANNELS //
              </motion.div>

              {/* Email */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-[#0e131b] to-[#07090e] border border-white/[0.1] hover:border-[#a3e635]/50 transition-[border-color,box-shadow] duration-300 shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#a3e635]/10 text-[#a3e635] flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-code text-white/40 uppercase tracking-wider">EMAIL</div>
                    <a
                      href="mailto:sinan906181@gmail.com"
                      className="text-xs sm:text-sm font-bold text-white hover:text-[#a3e635] font-mono-code transition-colors"
                    >
                      sinan906181@gmail.com
                    </a>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy('sinan906181@gmail.com', 'email')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
                  title="Copy Email"
                >
                  {copiedField === 'email' ? (
                    <Check className="w-4 h-4 text-[#a3e635]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </motion.div>

              {/* Phone / WhatsApp */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-[#0e131b] to-[#07090e] border border-white/[0.1] hover:border-[#a3e635]/50 transition-[border-color,box-shadow] duration-300 shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-code text-white/40 uppercase tracking-wider">PHONE / WHATSAPP</div>
                    <a
                      href="https://wa.me/919061814655"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs sm:text-sm font-bold text-white hover:text-[#a3e635] font-mono-code transition-colors"
                    >
                      +91 9061814655
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCopy('9061814655', 'phone')}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
                    title="Copy Phone"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="w-4 h-4 text-[#a3e635]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <a
                    href="https://wa.me/919061814655"
                    target="_blank"
                    rel="noreferrer"
                    className="group/wa animate-whatsapp-breathe p-2.5 rounded-xl bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[#25D366] border border-[#25D366]/30 transition-all duration-200 hover:scale-105 active:scale-95"
                    title="Open WhatsApp"
                  >
                    <MessageSquare className="w-4 h-4 transition-transform duration-200 group-hover/wa:-rotate-6 group-hover/wa:scale-110" />
                  </a>
                </div>
              </motion.div>

              {/* YouTube Channel */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-[#0e131b] to-[#07090e] border border-white/[0.1] hover:border-red-500/40 transition-[border-color,box-shadow] duration-300 shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
                    <Youtube className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-code text-white/40 uppercase tracking-wider">YOUTUBE CHANNEL</div>
                    <a
                      href="https://www.youtube.com/@mhd_sinanka"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs sm:text-sm font-bold text-white hover:text-red-400 font-mono-code transition-colors"
                    >
                      @mhd_sinanka
                    </a>
                  </div>
                </div>
                <a
                  href="https://www.youtube.com/@mhd_sinanka"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 transition-colors"
                  title="Visit YouTube"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </motion.div>

              {/* Instagram */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-[#0e131b] to-[#07090e] border border-white/[0.1] hover:border-pink-500/40 transition-[border-color,box-shadow] duration-300 shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-code text-white/40 uppercase tracking-wider">INSTAGRAM</div>
                    <a
                      href="https://www.instagram.com/mhd_sinanka/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs sm:text-sm font-bold text-white hover:text-pink-400 font-mono-code transition-colors"
                    >
                      @mhd_sinanka
                    </a>
                  </div>
                </div>
                <a
                  href="https://www.instagram.com/mhd_sinanka/"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 text-pink-400 transition-colors"
                  title="Visit Instagram"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </motion.div>

              {/* Pinterest */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-[#0e131b] to-[#07090e] border border-white/[0.1] hover:border-red-600/40 transition-[border-color,box-shadow] duration-300 shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-500 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-code text-white/40 uppercase tracking-wider">PINTEREST</div>
                    <a
                      href="https://pin.it/725lpVh8P"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs sm:text-sm font-bold text-white hover:text-red-400 font-mono-code transition-colors"
                    >
                      pin.it/725lpVh8P
                    </a>
                  </div>
                </div>
                <a
                  href="https://pin.it/725lpVh8P"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-500 transition-colors"
                  title="Visit Pinterest"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </motion.div>
            </div>
          </div>

          {/* Right Column: Premium Transmission Form with Email Auto-Reply */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="p-7 sm:p-10 rounded-3xl bg-gradient-to-b from-[#0d1017] via-[#090b10] to-[#06080c] border border-white/[0.12] hover:border-[#a3e635]/30 transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative overflow-hidden space-y-5">
              {/* Ambient Glow */}
              <div className="absolute -top-10 -right-10 w-72 h-72 bg-[#a3e635]/10 rounded-full blur-[100px] pointer-events-none" />

              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] relative z-10">
                <span className="font-mono-code text-xs text-[#a3e635] tracking-widest uppercase font-bold">
                  TRANSMISSION FORM // INBOX
                </span>
                <span className="font-mono-code text-[11px] text-[#a3e635] flex items-center gap-1.5 bg-[#a3e635]/10 px-2.5 py-1 rounded-full border border-[#a3e635]/20 font-semibold">
                  <Sparkles className="w-3 h-3 text-[#a3e635]" />
                  AI EMAIL AUTO-REPLY
                </span>
              </div>

              {/* Transmission Input Form */}
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="space-y-5 relative z-10"
              >
                {/* Name & Email Row */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.15 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-5"
                >
                  <div className="space-y-2 group">
                    <label className="block font-mono-code text-[11px] uppercase tracking-wider text-white/80 group-focus-within:text-[#a3e635] group-focus-within:translate-x-0.5 transition-all duration-200 font-medium">
                      Your Name <span className="text-[#a3e635]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Alex Morgan"
                      className="w-full px-4 py-3.5 rounded-2xl bg-black/40 border border-white/15 focus:border-[#a3e635] focus:bg-black/60 focus:ring-2 focus:ring-[#a3e635]/20 focus:-translate-y-[1px] focus:shadow-[0_0_20px_rgba(163,230,53,0.12)] text-white placeholder:text-white/25 text-sm font-mono-code outline-none transition-all duration-200 shadow-inner"
                    />
                  </div>

                  <div className="space-y-2 group">
                    <label className="block font-mono-code text-[11px] uppercase tracking-wider text-white/80 group-focus-within:text-[#a3e635] group-focus-within:translate-x-0.5 transition-all duration-200 font-medium">
                      Your Email (For AI Reply) <span className="text-[#a3e635]">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="alex@company.com"
                      className="w-full px-4 py-3.5 rounded-2xl bg-black/40 border border-white/15 focus:border-[#a3e635] focus:bg-black/60 focus:ring-2 focus:ring-[#a3e635]/20 focus:-translate-y-[1px] focus:shadow-[0_0_20px_rgba(163,230,53,0.12)] text-white placeholder:text-white/25 text-sm font-mono-code outline-none transition-all duration-200 shadow-inner"
                    />
                  </div>
                </motion.div>

                {/* Service Selection */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.22 }}
                  className="space-y-2 group"
                >
                  <label className="block font-mono-code text-[11px] uppercase tracking-wider text-white/80 group-focus-within:text-[#a3e635] transition-colors duration-200 font-medium flex items-center justify-between">
                    <span>Primary Objective / Service</span>
                    <span className="text-[10px] text-[#a3e635]/70 lowercase font-normal">choose domain</span>
                  </label>
                  <div className="relative">
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-black/50 border border-white/15 focus:border-[#a3e635] focus:ring-2 focus:ring-[#a3e635]/20 focus:shadow-[0_0_20px_rgba(163,230,53,0.12)] text-white text-sm font-mono-code outline-none transition-all duration-200 appearance-none cursor-pointer shadow-inner pr-10"
                    >
                      {serviceOptions.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0b0e14] text-white py-2">
                          {opt}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#a3e635]">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Quick Select Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {serviceOptions.slice(0, 3).map((pill) => (
                      <button
                        type="button"
                        key={pill}
                        onClick={() => {
                          soundManager.playPop();
                          setFormData((prev) => ({ ...prev, service: pill }));
                        }}
                        className={`text-[10px] font-mono-code px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                          formData.service === pill
                            ? 'bg-[#a3e635]/20 border-[#a3e635] text-[#a3e635] font-semibold'
                            : 'bg-white/[0.03] border-white/10 text-white/50 hover:text-white hover:border-white/20'
                        }`}
                      >
                        + {pill}
                      </button>
                    ))}
                  </div>
                </motion.div>

                {/* Message */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.28 }}
                  className="space-y-2 group"
                >
                  <label className="block font-mono-code text-[11px] uppercase tracking-wider text-white/80 group-focus-within:text-[#a3e635] transition-colors duration-200 font-medium flex items-center justify-between">
                    <span>Project Vision / Details <span className="text-[#a3e635]">*</span></span>
                    <span className="text-[10px] text-[#a3e635] flex items-center gap-1 font-mono-code bg-[#a3e635]/10 px-2 py-0.5 rounded border border-[#a3e635]/20">
                      <CornerDownLeft className="w-3 h-3" />
                      Press Enter ↵ to send
                    </span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    onKeyDown={handleTextareaKeyDown}
                    placeholder="Type your project message in English, മലയാളം, or Manglish... (Press Enter to transmit)"
                    className="w-full px-4 py-3.5 rounded-2xl bg-black/40 border border-white/15 focus:border-[#a3e635] focus:bg-black/60 focus:ring-2 focus:ring-[#a3e635]/20 focus:-translate-y-[1px] focus:shadow-[0_0_20px_rgba(163,230,53,0.12)] text-white placeholder:text-white/25 text-sm font-mono-code outline-none transition-all duration-200 resize-none shadow-inner"
                  />
                </motion.div>

                <div className="flex items-center justify-between text-[11px] font-mono-code text-white/40 px-1">
                  <span>Shift + Enter: New line</span>
                  <span className="text-[#a3e635]">Enter ↵ : Instant Transmission</span>
                </div>

                {/* Submit Button */}
                <Magnetic strength={0.14} className="w-full block">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => soundManager.playClick()}
                    className="w-full group py-4 sm:py-4.5 rounded-2xl bg-gradient-to-r from-[#a3e635] via-[#bef264] to-[#a3e635] hover:brightness-110 hover:shadow-[0_0_40px_rgba(163,230,53,0.5)] text-slate-950 font-display font-black text-sm sm:text-base uppercase tracking-wider shadow-[0_0_28px_rgba(163,230,53,0.32)] flex items-center justify-center gap-3 transition-[filter,box-shadow] duration-300 cursor-pointer disabled:opacity-50"
                    data-cursor="button"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        <span>TRANSMITTING & DISPATCHING TO EMAIL...</span>
                      </div>
                    ) : (
                      <>
                        <span>TRANSMIT MESSAGE</span>
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
                      </>
                    )}
                  </motion.button>
                </Magnetic>

                {/* Success Feedback with Animated Check & Email Notice */}
                {isSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="p-5 rounded-2xl bg-[#a3e635]/15 border border-[#a3e635]/40 text-[#a3e635] text-xs font-mono-code space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                      <span className="w-6 h-6 rounded-full bg-[#a3e635]/20 border border-[#a3e635]/50 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-[#a3e635]">
                          <motion.path
                            d="M5 13l4 4L19 7"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.42, delay: 0.08, ease: 'easeOut' }}
                          />
                        </svg>
                      </span>
                      <span>Transmission Dispatched &amp; AI Reply Sent to Email!</span>
                    </div>
                    <p className="text-white/80 leading-relaxed">
                      Your message has been delivered to Sinan's inbox. An automatic AI response has been dispatched to your email address (<span className="text-[#a3e635] font-semibold">{lastSubmittedEmail}</span>). Sinan will also review your note and follow up personally within 2-4 hours.
                    </p>
                    <div className="pt-1 flex items-center gap-3">
                      <a
                        href="https://wa.me/919061814655"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-[#25D366] hover:underline flex items-center gap-1 font-semibold"
                      >
                        <span>Need urgent discussion? Chat directly on WhatsApp (+91 9061814655) →</span>
                      </a>
                    </div>
                  </motion.div>
                )}

                {/* Error Feedback */}
                {submitError && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-mono-code flex items-center gap-2.5"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
                    <span>{submitError}</span>
                  </motion.div>
                )}
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
