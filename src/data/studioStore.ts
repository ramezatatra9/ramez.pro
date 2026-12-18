export type ThemeMode = 'dark' | 'light';
export type LangCode = 'en' | 'ar';

export interface StudioProject {
  id: string;
  title: string;
  titleAr: string;
  type: string;
  typeAr: string;
  shortDesc: string;
  shortDescAr: string;
  fullDesc: string;
  fullDescAr: string;
  coverImage: string;
  galleryImages: string[];
  servicesUsed: string[];
  techStack: string[];
  highlights: string[];
  highlightsAr: string[];
  liveUrl: string;
  repoUrl?: string;
  year: string;
  featured: boolean;
  accentColor: string;
}

export interface ProgressStatItem {
  id: string;
  enabled: boolean;
  mode: 'number' | 'descriptor';
  numericValue: number;
  prefix?: string;
  suffix?: string;
  textEn: string;
  textAr: string;
  labelEn: string;
  labelAr: string;
  accent: string;
}

export interface ProjectInquiry {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  serviceType: string;
  description: string;
  budget: string;
  status: 'new' | 'reviewed' | 'archived';
}

export interface StudioContactConfig {
  email: string;
  whatsappNumber: string; // digits with country code, e.g. 97059... or empty if not yet set
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  instagramUrl: string;
  webhookUrl: string; // optional Formspree / custom POST endpoint
}

export interface StudioState {
  projects: StudioProject[];
  progressStats: ProgressStatItem[];
  inquiries: ProjectInquiry[];
  contact: StudioContactConfig;
}

export const SERVICE_ITEMS = [
  {
    id: 'web-development',
    number: '01',
    titleEn: 'Web Development',
    titleAr: 'تطوير المواقع والمنصات',
    descEn:
      'High-speed websites, digital storefronts, and tailored web platforms engineered with modern frameworks and responsive 3D polish.',
    descAr: 'تطوير المواقع الإلكترونية والمتاجر والمنصات الرقمية.',
    accent: '#3b82f6',
    secondary: '#22d3ee',
    tags: ['React / Next.js', 'E-Commerce', 'Performance'],
  },
  {
    id: 'mobile-applications',
    number: '02',
    titleEn: 'Mobile Applications',
    titleAr: 'تطبيقات الهواتف الذكية',
    descEn:
      'Cross-platform smartphone apps designed around smooth navigation, clean interfaces, and connected cloud backends.',
    descAr: 'إنشاء تطبيقات الهواتف الذكية وتجارب المستخدم المتكاملة.',
    accent: '#22d3ee',
    secondary: '#8b5cf6',
    tags: ['iOS & Android', 'Responsive UX', 'Connected APIs'],
  },
  {
    id: 'ai-powered-solutions',
    number: '03',
    titleEn: 'AI-Powered Solutions',
    titleAr: 'حلول الذكاء الاصطناعي',
    descEn:
      'Intelligent digital tools, smart assistants, and automated workflows built by pairing modern AI models with practical software logic.',
    descAr: 'تطوير حلول رقمية تعتمد على الذكاء الاصطناعي وأتمتة العمليات.',
    accent: '#8b5cf6',
    secondary: '#22d3ee',
    tags: ['AI Workflows', 'Automation', 'Smart Assistants'],
  },
  {
    id: 'business-systems',
    number: '04',
    titleEn: 'Business Systems',
    titleAr: 'أنظمة إدارة الأعمال',
    descEn:
      'Structured dashboards and operational systems for managing inventory, customer orders, sales tracking, and daily workflows.',
    descAr: 'أنظمة إدارة الأعمال والمخزون والطلبات والمبيعات.',
    accent: '#3b82f6',
    secondary: '#6366f1',
    tags: ['Inventory', 'Orders & Sales', 'Admin Dashboards'],
  },
  {
    id: 'ui-ux-design',
    number: '05',
    titleEn: 'UI/UX Design',
    titleAr: 'تصميم واجهات وتجارب الاستخدام',
    descEn:
      'Contemporary glassmorphic interfaces, interactive prototypes, and bilingual Arabic/English user journeys crafted for clarity.',
    descAr: 'تصميم واجهات وتجارب استخدام عصرية.',
    accent: '#a855f7',
    secondary: '#3b82f6',
    tags: ['Glassmorphism', 'RTL & LTR', 'Interactive UI'],
  },
  {
    id: 'digital-transformation',
    number: '06',
    titleEn: 'Digital Transformation',
    titleAr: 'التحول الرقمي',
    descEn:
      'Turning manual processes and traditional concepts into cohesive, scalable digital products ready for modern users.',
    descAr: 'تحويل الأفكار والعمليات التقليدية إلى حلول رقمية.',
    accent: '#06b6d4',
    secondary: '#8b5cf6',
    tags: ['Process Mapping', 'Modern Stack', 'System Integration'],
  },
] as const;

export const WORKFLOW_STEPS = [
  {
    step: '01',
    titleEn: 'Idea & Discovery',
    titleAr: 'Idea & Discovery',
    subtitleAr: 'فهم الفكرة وتحديد الأهداف والمتطلبات.',
    subtitleEn:
      'Understanding the core idea, target users, business goals, and practical requirements before writing a line of code.',
    accent: '#22d3ee',
  },
  {
    step: '02',
    titleEn: 'AI-Assisted Planning',
    titleAr: 'AI-Assisted Planning',
    subtitleAr: 'الاستفادة من الذكاء الاصطناعي في تحليل المتطلبات ووضع التصور.',
    subtitleEn:
      'Leveraging AI tools to analyze requirements, structure user flows, plan data models, and map out the architecture.',
    accent: '#3b82f6',
  },
  {
    step: '03',
    titleEn: 'Design & Creation',
    titleAr: 'Design & Creation',
    subtitleAr: 'تصميم الواجهات وبناء المنتج باستخدام الأدوات والتقنيات المناسبة.',
    subtitleEn:
      'Crafting modern interfaces and generating production components through guided AI-assisted development and modern frameworks.',
    accent: '#8b5cf6',
  },
  {
    step: '04',
    titleEn: 'Integration',
    titleAr: 'Integration',
    subtitleAr: 'ربط قواعد البيانات والخدمات والأنظمة المختلفة.',
    subtitleEn:
      'Connecting databases, APIs, external services, authentication, and payment or messaging layers into one cohesive system.',
    accent: '#06b6d4',
  },
  {
    step: '05',
    titleEn: 'Testing & Refinement',
    titleAr: 'Testing & Refinement',
    subtitleAr: 'اختبار الوظائف ومراجعة النتائج وتحسين المنتج.',
    subtitleEn:
      'Manually testing features, reviewing AI-generated output line by line, fixing edge cases, and refining speed and usability.',
    accent: '#a855f7',
  },
  {
    step: '06',
    titleEn: 'Launch & Support',
    titleAr: 'Launch & Support',
    subtitleAr: 'إطلاق المشروع وتقديم الدعم والتحديثات المتفق عليها.',
    subtitleEn:
      'Deploying the finished product cleanly and providing agreed post-launch updates, monitoring, and iteration support.',
    accent: '#38bdf8',
  },
] as const;

export const DEFAULT_PROGRESS_STATS: ProgressStatItem[] = [
  {
    id: 'ai-contribution',
    enabled: true,
    mode: 'number',
    numericValue: 85,
    prefix: '~',
    suffix: '%',
    textEn: '~85%',
    textAr: '~85%',
    labelEn: 'AI-Assisted Production Share',
    labelAr: 'نسبة مساهمة الذكاء الاصطناعي بالإنتاج',
    accent: '#22d3ee',
  },
  {
    id: 'workflow-stages',
    enabled: true,
    mode: 'number',
    numericValue: 6,
    prefix: '',
    suffix: '',
    textEn: '6',
    textAr: '6',
    labelEn: 'Structured Delivery Phases',
    labelAr: 'مراحل عمل منظمة من الفكرة للإطلاق',
    accent: '#3b82f6',
  },
  {
    id: 'studio-transparency',
    enabled: true,
    mode: 'descriptor',
    numericValue: 1,
    prefix: '< ',
    suffix: ' yr',
    textEn: '< 1 Year',
    textAr: 'أقل من سنة',
    labelEn: 'Hands-On Practical Studio Stage',
    labelAr: 'خبرة عملية حديثة وشفافة',
    accent: '#8b5cf6',
  },
  {
    id: 'bilingual-craft',
    enabled: true,
    mode: 'descriptor',
    numericValue: 2,
    textEn: 'AR · EN',
    textAr: 'عربي · EN',
    labelEn: 'Full RTL & LTR Experience',
    labelAr: 'دعم متكامل للغتين العربية والإنجليزية',
    accent: '#06b6d4',
  },
  {
    id: 'shipped-projects',
    enabled: false, // Hidden by default until the studio owner enters verified real numbers
    mode: 'number',
    numericValue: 0,
    suffix: '+',
    textEn: '0',
    textAr: '0',
    labelEn: 'Published Studio Projects',
    labelAr: 'المشاريع المنشورة والموثقة',
    accent: '#a855f7',
  },
];

export const DEFAULT_STUDIO_STATE: StudioState = {
  // Intentionally empty so no fake/placeholder projects are presented as real work.
  // Real projects added via the Studio Dashboard (or updated here) appear immediately.
  projects: [],
  progressStats: DEFAULT_PROGRESS_STATS,
  inquiries: [],
  contact: {
    email: 'hello@ramez.pro',
    whatsappNumber: '',
    githubUrl: 'https://github.com/ramezatatra9',
    linkedinUrl: '',
    xUrl: '',
    instagramUrl: '',
    webhookUrl: '',
  },
};

const STORAGE_KEY = 'ramez_pro_studio_v1';

export function loadStudioState(): StudioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_STUDIO_STATE.projects,
      progressStats:
        Array.isArray(parsed.progressStats) && parsed.progressStats.length > 0
          ? parsed.progressStats
          : DEFAULT_STUDIO_STATE.progressStats,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      contact: {
        ...DEFAULT_STUDIO_STATE.contact,
        ...(parsed.contact || {}),
      },
    };
  } catch {
    return DEFAULT_STUDIO_STATE;
  }
}

export function saveStudioState(state: StudioState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function slugifyProjectTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return base || `project-${Date.now().toString(36)}`;
}
