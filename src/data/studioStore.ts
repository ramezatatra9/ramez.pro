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

export interface StudioContactConfig {
  email: string;
  whatsappNumber: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  instagramUrl: string;
  webhookUrl: string;
}

export const SERVICE_ITEMS = [
  {
    id: 'web-development',
    number: '01',
    titleEn: 'Web Development',
    titleAr: 'تطوير المواقع والمنصات',
    descEn:
      'High-speed websites, digital storefronts, and tailored web platforms engineered with modern frameworks and responsive polish.',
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
    subtitleAr: 'فهم الفكرة وتحديد الأهداف والمتطلبات.',
    subtitleEn:
      'Understanding the core idea, target users, business goals, and practical requirements before writing a line of code.',
    accent: '#22d3ee',
  },
  {
    step: '02',
    titleEn: 'AI-Assisted Planning',
    subtitleAr: 'الاستفادة من الذكاء الاصطناعي في تحليل المتطلبات ووضع التصور.',
    subtitleEn:
      'Leveraging AI tools to analyze requirements, structure user flows, plan data models, and map out the architecture.',
    accent: '#3b82f6',
  },
  {
    step: '03',
    titleEn: 'Design & Creation',
    subtitleAr: 'تصميم الواجهات وبناء المنتج باستخدام الأدوات والتقنيات المناسبة.',
    subtitleEn:
      'Crafting modern interfaces and generating production components through guided AI-assisted development and modern frameworks.',
    accent: '#8b5cf6',
  },
  {
    step: '04',
    titleEn: 'Integration',
    subtitleAr: 'ربط قواعد البيانات والخدمات والأنظمة المختلفة.',
    subtitleEn:
      'Connecting databases, APIs, external services, authentication, and payment or messaging layers into one cohesive system.',
    accent: '#06b6d4',
  },
  {
    step: '05',
    titleEn: 'Testing & Refinement',
    subtitleAr: 'اختبار الوظائف ومراجعة النتائج وتحسين المنتج.',
    subtitleEn:
      'Manually testing features, reviewing AI-generated output line by line, fixing edge cases, and refining speed and usability.',
    accent: '#a855f7',
  },
  {
    step: '06',
    titleEn: 'Launch & Support',
    subtitleAr: 'إطلاق المشروع وتقديم الدعم والتحديثات المتفق عليها.',
    subtitleEn:
      'Deploying the finished product cleanly and providing agreed post-launch updates, monitoring, and iteration support.',
    accent: '#38bdf8',
  },
] as const;

export const STUDIO_CONFIG: {
  projects: StudioProject[];
  progressStats: ProgressStatItem[];
  contact: StudioContactConfig;
} = {
  // Real verified projects can be added directly to this array when ready.
  projects: [],

  progressStats: [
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
  ],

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
