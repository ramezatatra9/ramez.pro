import { lazy, Suspense, useState } from 'react';
import { CheckCircle2, Cpu, Database, ShoppingBag, Smartphone, Sparkles, UserCheck } from 'lucide-react';
import type { LangCode } from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { StaggerRevealText } from './StaggerRevealText';
import { TiltCard } from './TiltCard';

const AIChipScene = lazy(() => import('../scene/AIChipScene'));

interface AIWorkflowSectionProps {
  lang: LangCode;
}

const BLUEPRINT_EXAMPLES = [
  {
    id: 'store',
    icon: ShoppingBag,
    titleEn: 'E-Commerce Store',
    titleAr: 'متجر إلكتروني',
    promptEn: 'Modern storefront with product catalog, cart & order tracking.',
    promptAr: 'متجر عصري بكتالوج منتجات وسلة مشتريات وتتبع للطلبات.',
    aiTasksEn: ['UI Layout & Product Cards', 'Cart State & Checkout Flow', 'Responsive Mobile Polish'],
    aiTasksAr: ['تصميم الواجهات وبطاقات المنتجات', 'برمجة السلة ومسار الطلب', 'تجاوب الشاشات على الجوال'],
    humanTasksEn: ['Store Requirements & Pricing Logic', 'Payment & Order Flow Integration', 'End-to-End Checkout Testing'],
    humanTasksAr: ['تحديد متطلبات المتجر وهيكله', 'ربط الدفع وقاعدة الطلبات', 'مراجعة واختبار الشراء الفعلي'],
  },
  {
    id: 'sales',
    icon: Database,
    titleEn: 'Sales & Inventory System',
    titleAr: 'نظام مبيعات ومخزون',
    promptEn: 'Internal dashboard to manage stock, invoices & daily orders.',
    promptAr: 'لوحة تحكم لإدارة المخزون والفواتير والطلبات اليومية.',
    aiTasksEn: ['Dashboard Tables & Charts', 'CRUD Forms & Filtering', 'Role Views & Export Helpers'],
    aiTasksAr: ['بناء الجداول والرسوم البيانية', 'نماذج الإدخال والبحث السريع', 'واجهات الصلاحيات والتقارير'],
    humanTasksEn: ['Business Rules & Data Schema', 'Database & API Synchronization', 'Calculation & Edge-Case QA'],
    humanTasksAr: ['تخطيط قواعد البيانات والعمل', 'دمج الخادم والأنظمة المالية', 'تدقيق الحسابات واختبار الدقة'],
  },
  {
    id: 'mobile',
    icon: Smartphone,
    titleEn: 'Mobile App Experience',
    titleAr: 'تطبيق جوال تفاعلي',
    promptEn: 'Cross-platform app with smart assistant & live notifications.',
    promptAr: 'تطبيق للهواتف مع مساعد ذكي وإشعارات فورية للعملاء.',
    aiTasksEn: ['Screen Navigation & Components', 'AI Assistant Prompt Wiring', 'Smooth Micro-Animations'],
    aiTasksAr: ['بناء شاشات التطبيق والتنقل', 'تجهيز واجهة المساعد الذكي', 'إضافة الحركات التفاعلية الناعمة'],
    humanTasksEn: ['User Journey & Scope Definition', 'Auth, Push & Backend Integration', 'Real Device Testing & Release'],
    humanTasksAr: ['رسم تجربة المستخدم والأهداف', 'ربط المصادقة والإشعارات والخادم', 'الاختبار الفعلي والإطلاق'],
  },
] as const;

export function AIWorkflowSection({ lang }: AIWorkflowSectionProps) {
  const { ref, visible } = useReveal(0.1);
  const [selectedBlueprint, setSelectedBlueprint] = useState(0);
  const t = getCopy(lang);
  const bp = BLUEPRINT_EXAMPLES[selectedBlueprint];

  return (
    <section id="ai-workflow" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="glass-surface relative overflow-hidden rounded-[2rem] p-7 sm:p-12">
          {/* Animated Rotating Border Beam */}
          <div aria-hidden="true" className="border-beam-layer">
            <div className="border-beam-spinner" />
          </div>
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl transition-colors duration-700"
            style={{ backgroundColor: 'var(--glow-cyan)' }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full blur-3xl transition-colors duration-700"
            style={{ backgroundColor: 'var(--glow-violet)' }}
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            {/* Narrative & 85% / Human Split */}
            <div className="lg:col-span-7">
              <div
                className="font-mono-tech text-xs font-semibold tracking-[0.25em] uppercase"
                style={{ color: 'var(--accent-cyan)' }}
              >
                {t.aiWorkflow.kicker}
              </div>

              <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
                <span className="block" style={{ color: 'var(--text-heading)' }}>
                  <StaggerRevealText text={t.aiWorkflow.titleTop} visible={visible} />
                </span>
                <span className="mt-1 block">
                  <StaggerRevealText text={t.aiWorkflow.titleBottom} visible={visible} gradient />
                </span>
              </h2>

              <p
                className={`mt-5 text-sm leading-relaxed sm:text-base ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.aiWorkflow.description}
              </p>

              {/* Visual Ratio Bar (85% AI Production / Human Direction) */}
              <div className="mt-7 space-y-4">
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-500/20 p-0.5">
                  <div className="flex h-full w-full overflow-hidden rounded-full">
                    <div
                      className="theme-gradient-btn h-full rounded-s-full transition-all duration-1000"
                      style={{ width: visible ? '78%' : '0%' }}
                    />
                    <div
                      className="h-full rounded-e-full bg-amber-400/90 transition-all duration-1000"
                      style={{ width: visible ? '22%' : '0%' }}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <TiltCard accentColor="#22d3ee" className="p-5">
                    <div className="flex items-center justify-between">
                      <Cpu className="h-5 w-5" style={{ color: 'var(--accent-cyan)' }} />
                      <span
                        className="font-mono-tech text-2xl font-extrabold"
                        style={{ color: 'var(--accent-cyan)' }}
                      >
                        {t.aiWorkflow.aiShareNum}
                      </span>
                    </div>
                    <h3
                      className={`mt-3 text-sm font-bold ${lang === 'ar' ? 'font-arabic' : ''}`}
                      style={{ color: 'var(--text-heading)' }}
                    >
                      {t.aiWorkflow.aiShareTitle}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.aiWorkflow.aiShareDesc}
                    </p>
                  </TiltCard>

                  <TiltCard accentColor="#8b5cf6" className="p-5">
                    <div className="flex items-center justify-between">
                      <UserCheck className="h-5 w-5" style={{ color: 'var(--accent-violet)' }} />
                      <span
                        className="font-mono-tech text-xs font-bold"
                        style={{ color: 'var(--accent-violet)' }}
                      >
                        VISION &amp; QA
                      </span>
                    </div>
                    <h3
                      className={`mt-3 text-sm font-bold ${lang === 'ar' ? 'font-arabic' : ''}`}
                      style={{ color: 'var(--text-heading)' }}
                    >
                      {t.aiWorkflow.humanShareTitle}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.aiWorkflow.humanShareDesc}
                    </p>
                  </TiltCard>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {t.aiWorkflow.pillars.map((pillar) => (
                  <div
                    key={pillar}
                    className={`flex items-center gap-2 text-xs font-medium ${
                      lang === 'ar' ? 'font-arabic' : ''
                    }`}
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-cyan)' }} />
                    <span>{pillar}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Glowing 3D AI Chip + Interactive Prompt -> Build Simulator */}
            <div className="space-y-4 lg:col-span-5">
              <div className="glass-surface relative overflow-hidden rounded-3xl p-4">
                <div className="mb-1 flex items-center justify-between px-2 pt-1 font-mono-tech text-[10px]">
                  <span style={{ color: 'var(--accent-cyan)' }}>NEURAL CORE // 3D CHIP</span>
                  <span style={{ color: 'var(--text-muted)' }}>INTERACTIVE</span>
                </div>
                <Suspense
                  fallback={
                    <div
                      className="flex h-64 items-center justify-center font-mono-tech text-xs sm:h-72"
                      style={{ color: 'var(--accent-cyan)' }}
                    >
                      Loading 3D AI Chip...
                    </div>
                  }
                >
                  {visible && <AIChipScene />}
                </Suspense>
              </div>

              {/* Interactive Prompt -> Build Preview Card */}
              <div className="glass-surface rounded-3xl p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono-tech text-[11px] font-bold" style={{ color: 'var(--accent-cyan)' }}>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {lang === 'ar' ? 'محاكي مسار الفكرة → التنفيذ' : 'PROMPT → BUILD SIMULATOR'}
                    </span>
                  </div>
                </div>

                {/* 3 Blueprint Selector Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {BLUEPRINT_EXAMPLES.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === selectedBlueprint;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedBlueprint(idx)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                          lang === 'ar' ? 'font-arabic' : ''
                        } ${active ? 'theme-gradient-btn text-slate-950' : 'border border-slate-500/25 bg-slate-500/10 hover:border-cyan-400/50'}`}
                        style={{ color: active ? undefined : 'var(--text-secondary)' }}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{lang === 'ar' ? item.titleAr : item.titleEn}</span>
                      </button>
                    );
                  })}
                </div>

                <p
                  className={`mt-3 rounded-xl border border-slate-500/20 bg-slate-500/10 px-3 py-2 text-xs ${
                    lang === 'ar' ? 'font-arabic' : ''
                  }`}
                  style={{ color: 'var(--text-secondary)' }}
                >
                  “{lang === 'ar' ? bp.promptAr : bp.promptEn}”
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-500/20 bg-slate-500/5 p-3">
                    <div className="mb-1.5 font-mono-tech text-[10px] font-bold" style={{ color: 'var(--accent-cyan)' }}>
                      AI (65–85%)
                    </div>
                    <ul className="space-y-1 text-[11px]" style={{ color: 'var(--text-primary)' }}>
                      {(lang === 'ar' ? bp.aiTasksAr : bp.aiTasksEn).map((task) => (
                        <li key={task} className={lang === 'ar' ? 'font-arabic' : ''}>
                          • {task}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-500/20 bg-slate-500/5 p-3">
                    <div className="mb-1.5 font-mono-tech text-[10px] font-bold" style={{ color: 'var(--accent-violet)' }}>
                      {lang === 'ar' ? 'توجيه واختبار المالك' : 'VISION & QA'}
                    </div>
                    <ul className="space-y-1 text-[11px]" style={{ color: 'var(--text-primary)' }}>
                      {(lang === 'ar' ? bp.humanTasksAr : bp.humanTasksEn).map((task) => (
                        <li key={task} className={lang === 'ar' ? 'font-arabic' : ''}>
                          • {task}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
