import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  FileCode2,
  Globe,
  Layers,
  Mail,
  MessageCircle,
  RefreshCw,
  Send,
  Smartphone,
} from 'lucide-react';
import {
  SERVICE_ITEMS,
  type LangCode,
  type StudioContactConfig,
} from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { MagneticButton } from './MagneticButton';
import { StaggerRevealText } from './StaggerRevealText';
import { TiltCard } from './TiltCard';

interface ContactSectionProps {
  lang: LangCode;
  contact: StudioContactConfig;
  initialService?: string;
  onNotify: (msg: string) => void;
  onSuccessAudio: () => void;
  onNavigateSection: (id: string) => void;
}

const SERVICE_ICONS: Record<string, typeof Globe> = {
  'web-development': Globe,
  'mobile-applications': Smartphone,
  'ai-powered-solutions': Cpu,
  'business-systems': Database,
  'ui-ux-design': Layers,
  'digital-transformation': RefreshCw,
};

export function ContactSection({
  lang,
  contact,
  initialService,
  onNotify,
  onSuccessAudio,
  onNavigateSection,
}: ContactSectionProps) {
  const { ref, visible } = useReveal(0.1);
  const t = getCopy(lang);

  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState<string>(SERVICE_ITEMS[0].titleEn);

  useEffect(() => {
    if (!initialService) return;
    const matched = SERVICE_ITEMS.find((s) => s.titleEn === initialService);
    if (matched) setServiceType(matched.titleEn);
  }, [initialService]);
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    name: string;
    email: string;
    phone: string;
    serviceType: string;
    budget: string;
    description: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      onNotify(`${t.contact.copied}: ${contact.email}`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify(contact.email);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedDesc = description.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (!trimmedName || !emailOk || !trimmedPhone || !trimmedDesc) {
      setErrorMsg(t.contact.form.errorRequired);
      return;
    }

    setSubmitting(true);
    setScanning(true);

    const payload = {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      serviceType,
      budget: budget.trim(),
      description: trimmedDesc,
    };

    const webhookPromise = contact.webhookUrl.trim()
      ? fetch(contact.webhookUrl.trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        }).catch(() => undefined)
      : Promise.resolve();

    // Smooth 650ms scanline transmission sweep
    await Promise.all([
      webhookPromise,
      new Promise((resolve) => window.setTimeout(resolve, 650)),
    ]);

    setScanning(false);
    setSubmitting(false);
    setSubmittedPayload(payload);
    onSuccessAudio();
    onNotify(lang === 'ar' ? 'تم تجهيز طلبك بنجاح' : 'Project request ready to send');
  };

  const cleanWaDigits = contact.whatsappNumber.replace(/[^\d]/g, '');
  const buildWhatsappHref = (text?: string) => {
    if (!cleanWaDigits) return '';
    const msg = text ? `?text=${encodeURIComponent(text)}` : '';
    return `https://wa.me/${cleanWaDigits}${msg}`;
  };

  const buildMailtoHref = (payload: NonNullable<typeof submittedPayload>) => {
    const subject = `Ramez Pro Project Request — ${payload.serviceType} (${payload.name})`;
    const body = [
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phone}`,
      `Service: ${payload.serviceType}`,
      payload.budget ? `Estimated Budget: ${payload.budget}` : null,
      '',
      'Project Description:',
      payload.description,
    ]
      .filter(Boolean)
      .join('\n');
    return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const socialItems = [
    { id: 'github', label: 'GitHub', url: contact.githubUrl, color: '#38bdf8' },
    { id: 'linkedin', label: 'LinkedIn', url: contact.linkedinUrl, color: '#3b82f6' },
    { id: 'x', label: 'X / Twitter', url: contact.xUrl, color: '#8b5cf6' },
    { id: 'instagram', label: 'Instagram', url: contact.instagramUrl, color: '#a855f7' },
  ].filter((s) => s.url.trim().length > 0);

  const activeServiceObj =
    SERVICE_ITEMS.find((s) => s.titleEn === serviceType) || SERVICE_ITEMS[0];
  const hasLiveDraft = name.trim().length > 0 || description.trim().length > 0 || budget.trim().length > 0;

  const footerLinks = [
    { id: 'hero', label: t.nav.home },
    { id: 'services', label: t.nav.services },
    { id: 'projects', label: t.nav.projects },
    { id: 'workflow', label: t.nav.workflow },
    { id: 'ai-workflow', label: t.nav.ai },
    { id: 'about', label: t.nav.about },
  ];

  return (
    <section id="contact" className="relative py-24 pb-16 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <div
                className="font-mono-tech text-xs font-semibold tracking-[0.25em] uppercase"
                style={{ color: 'var(--accent-cyan)' }}
              >
                {t.contact.kicker}
              </div>

              <h2
                className={`mt-3 font-display text-3xl font-extrabold leading-tight sm:text-5xl ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-heading)' }}
              >
                <StaggerRevealText text={t.contact.title} visible={visible} gradient />
              </h2>

              <p
                className={`mt-4 text-sm leading-relaxed sm:text-base ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.contact.subtitle}
              </p>

              <div className="glass-surface mt-7 flex items-center justify-between gap-3 rounded-2xl p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {t.contact.directEmail}
                    </div>
                    <a
                      href={`mailto:${contact.email}`}
                      className="block truncate font-mono-tech text-sm font-bold hover:text-cyan-400"
                      style={{ color: 'var(--text-heading)' }}
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="Copy"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-500/25 bg-slate-500/10 px-3 py-2 text-xs font-semibold transition hover:border-cyan-400/50"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? t.contact.copied : t.contact.copy}</span>
                </button>
              </div>

              {cleanWaDigits && (
                <div className="glass-surface mt-3 flex items-center justify-between gap-3 rounded-2xl p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {t.contact.whatsappLabel}
                      </div>
                      <div
                        className="truncate font-mono-tech text-sm font-bold"
                        style={{ color: 'var(--text-heading)' }}
                      >
                        +{cleanWaDigits}
                      </div>
                    </div>
                  </div>

                  <a
                    href={buildWhatsappHref(
                      lang === 'ar'
                        ? 'مرحباً Ramez Pro، أود مناقشة فكرة مشروع جديد.'
                        : 'Hello Ramez Pro, I would like to discuss a new digital project.',
                    )}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="Chat"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:opacity-90"
                  >
                    <span>WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              {/* Live Project Brief Preview Card */}
              {!submittedPayload && (
                <div
                  className={`glass-surface mt-4 rounded-2xl p-4 transition-all duration-300 ${
                    hasLiveDraft ? 'opacity-100' : 'opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-500/20 pb-2.5">
                    <div className="flex items-center gap-2 font-mono-tech text-[10px] font-bold" style={{ color: 'var(--accent-cyan)' }}>
                      <FileCode2 className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'ar' ? 'معاينة ملخص الطلب المباشر' : 'LIVE PROJECT BRIEF PREVIEW'}
                      </span>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-[9px] font-semibold text-emerald-400">
                      {hasLiveDraft ? 'SYNCED' : 'READY'}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ color: 'var(--text-muted)' }}>
                        {lang === 'ar' ? 'الخدمة:' : 'Service:'}
                      </span>
                      <span className="font-semibold" style={{ color: 'var(--accent-cyan)' }}>
                        {lang === 'ar' ? activeServiceObj.titleAr : activeServiceObj.titleEn}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ color: 'var(--text-muted)' }}>
                        {lang === 'ar' ? 'العميل:' : 'Client:'}
                      </span>
                      <span className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                        {name.trim() || (lang === 'ar' ? 'بانتظار الاسم...' : 'Waiting for name...')}
                      </span>
                    </div>
                    {budget.trim() && (
                      <div className="flex items-center justify-between gap-2">
                        <span style={{ color: 'var(--text-muted)' }}>
                          {lang === 'ar' ? 'الميزانية:' : 'Budget:'}
                        </span>
                        <span className="font-mono-tech text-[11px]" style={{ color: 'var(--accent-violet)' }}>
                          {budget.trim()}
                        </span>
                      </div>
                    )}
                    {description.trim() && (
                      <p
                        className={`mt-2 line-clamp-2 rounded-xl border border-slate-500/15 bg-slate-500/10 px-2.5 py-1.5 text-[11px] ${
                          lang === 'ar' ? 'font-arabic' : ''
                        }`}
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {description.trim()}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {socialItems.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {socialItems.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="Open"
                    className="glass-surface group rounded-2xl p-4 transition hover:border-cyan-400/45"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold" style={{ color: soc.color }}>
                        {soc.label}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-cyan-400" />
                    </div>
                    <div
                      className="mt-1.5 truncate font-mono-tech text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {soc.url.replace(/^https?:\/\//, '')}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <TiltCard accentColor="#3b82f6" beam className="p-6 sm:p-8">
              {/* Futuristic Scanline Sweep during form transmission */}
              {scanning && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-3xl bg-slate-950/35 backdrop-blur-[2px]"
                >
                  <div
                    className="animate-scanline h-24 w-full"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent, var(--glow-cyan), var(--accent-cyan), transparent)',
                    }}
                  />
                </div>
              )}

              {submittedPayload ? (
                <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.3)]">
                    <Check className="h-7 w-7" />
                  </div>
                  <h3
                    className={`font-display text-2xl font-bold ${
                      lang === 'ar' ? 'font-arabic' : ''
                    }`}
                    style={{ color: 'var(--text-heading)' }}
                  >
                    {t.contact.form.submittedTitle}
                  </h3>
                  <p
                    className={`mt-2 max-w-md text-sm ${lang === 'ar' ? 'font-arabic' : ''}`}
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.contact.form.submittedDesc}
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {cleanWaDigits && (
                      <a
                        href={buildWhatsappHref(
                          `Ramez Pro Project Request\nName: ${submittedPayload.name}\nEmail: ${submittedPayload.email}\nPhone: ${submittedPayload.phone}\nService: ${submittedPayload.serviceType}${
                            submittedPayload.budget ? `\nBudget: ${submittedPayload.budget}` : ''
                          }\n\n${submittedPayload.description}`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-xs font-bold text-slate-950"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{t.contact.form.sendWhatsapp}</span>
                      </a>
                    )}

                    <a
                      href={buildMailtoHref(submittedPayload)}
                      className="theme-gradient-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold text-slate-950"
                    >
                      <Mail className="h-4 w-4" />
                      <span>{t.contact.form.sendEmail}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedPayload(null);
                        setDescription('');
                        setBudget('');
                      }}
                      className="glass-surface cursor-pointer rounded-xl px-5 py-3 text-xs font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {t.contact.form.newRequest}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMsg && (
                    <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs font-medium text-rose-300">
                      {errorMsg}
                    </div>
                  )}

                  {/* Interactive Service Pills */}
                  <div>
                    <label
                      className={`mb-2 block text-xs font-semibold ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.contact.form.service} *
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {SERVICE_ITEMS.map((srv) => {
                        const Icon = SERVICE_ICONS[srv.id] || Globe;
                        const active = serviceType === srv.titleEn;
                        return (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => setServiceType(srv.titleEn)}
                            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-start text-xs font-semibold transition-all ${
                              lang === 'ar' ? 'font-arabic' : ''
                            } ${
                              active
                                ? 'border-cyan-400/60 bg-slate-500/20 shadow-[0_0_20px_var(--glow-cyan)]'
                                : 'border-slate-500/20 bg-slate-500/5 hover:border-slate-400/40'
                            }`}
                            style={{
                              color: active ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                              borderColor: active ? 'var(--accent-cyan)' : undefined,
                            }}
                          >
                            <Icon
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: active ? 'var(--accent-cyan)' : srv.accent }}
                            />
                            <span className="truncate">
                              {lang === 'ar' ? srv.titleAr : srv.titleEn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        className={`mb-1.5 block text-xs font-semibold ${
                          lang === 'ar' ? 'font-arabic' : ''
                        }`}
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {t.contact.form.name} *
                      </label>
                      <input
                        required
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.contact.form.namePh}
                        className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                      />
                    </div>

                    <div>
                      <label
                        className={`mb-1.5 block text-xs font-semibold ${
                          lang === 'ar' ? 'font-arabic' : ''
                        }`}
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {t.contact.form.email} *
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.contact.form.emailPh}
                        className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        className={`mb-1.5 block text-xs font-semibold ${
                          lang === 'ar' ? 'font-arabic' : ''
                        }`}
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {t.contact.form.phone} *
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.contact.form.phonePh}
                        className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                      />
                    </div>

                    <div>
                      <label
                        className={`mb-1.5 block text-xs font-semibold ${
                          lang === 'ar' ? 'font-arabic' : ''
                        }`}
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {t.contact.form.budget}
                      </label>
                      <input
                        type="text"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder={t.contact.form.budgetPh}
                        className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className={`mb-1.5 block text-xs font-semibold ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.contact.form.description} *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={t.contact.form.descriptionPh}
                      className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                    />
                  </div>

                  <MagneticButton
                    type="submit"
                    cursorLabel="Send"
                    className="theme-gradient-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-slate-950"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {submitting
                        ? lang === 'ar'
                          ? 'جارٍ التجهيز...'
                          : 'Transmitting...'
                        : t.contact.form.submit}
                    </span>
                  </MagneticButton>
                </form>
              )}
            </TiltCard>
          </div>
        </div>

        {/* Luxury Interactive Studio Signature Footer */}
        <footer className="glass-surface relative mt-24 overflow-hidden rounded-[2rem] p-7 sm:p-10">
          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono-tech text-[10px] font-bold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {lang === 'ar'
                    ? 'استوديو مدعوم بالذكاء الاصطناعي · متاح للمشاريع الجديدة'
                    : 'AI-Assisted · Open for Projects'}
                </span>
              </div>

              <p
                className={`max-w-md text-xs leading-relaxed sm:text-sm ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.footer.rights}
              </p>
            </div>

            {/* Quick Interactive Section Links */}
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-2">
              {footerLinks.map((lnk) => (
                <button
                  key={lnk.id}
                  type="button"
                  onClick={() => onNavigateSection(lnk.id)}
                  data-cursor="Go"
                  className={`cursor-pointer rounded-xl border border-slate-500/20 bg-slate-500/10 px-3.5 py-2 text-xs font-semibold transition hover:border-cyan-400/50 ${
                    lang === 'ar' ? 'font-arabic' : ''
                  }`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {lnk.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Large Translucent Watermark Wordmark */}
          <div className="mt-8 border-t border-slate-500/15 pt-6 text-center">
            <div className="theme-gradient-text select-none font-display text-4xl font-extrabold tracking-[0.26em] opacity-30 sm:text-6xl lg:text-7xl">
              RAMEZ PRO
            </div>
            <div
              className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <span>© {new Date().getFullYear()} ramez.pro</span>
              <span>{t.footer.builtWith}</span>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}
