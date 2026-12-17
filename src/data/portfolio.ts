export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  role: string;
  description: string;
  descriptionAr: string;
  highlights: string[];
  techStack: string[];
  metrics: { label: string; value: string }[];
  liveUrl: string;
  githubUrl: string;
  accentColor: string;
  secondaryColor: string;
}

export interface SkillGroup {
  title: string;
  titleAr: string;
  accent: string;
  items: { name: string; level: number }[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  summary: string;
  summaryAr: string;
  tags: string[];
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  color: string;
}

/**
 * ============================================================================
 * CENTRAL PORTFOLIO CONFIGURATION — RAMEZ.PRO
 * Edit this file to customize your projects, bio, skills, and social links.
 * ============================================================================
 */
export const PORTFOLIO = {
  brand: {
    name: 'Ramez',
    domain: 'ramez.pro',
    email: 'hello@ramez.pro',
    location: 'Available Worldwide · Remote',
    availability: 'Open for Senior Roles & Select Studios',
    availabilityAr: 'متاح للمشاريع المختارة والعمل عن بُعد',
    heroTitleTop: 'CREATIVE',
    heroTitleBottom: 'ENGINEER',
    tagline:
      'Architecting ultra-fast web platforms, AI-native products, and immersive WebGL experiences where engineering meets motion craft.',
    taglineAr:
      'أبني منصات ويب فائقة السرعة، تطبيقات ذكاء اصطناعي، وتجارب تفاعلية ثلاثية الأبعاد تجمع بين قوة الهندسة وجمال الحركة.',
  },

  marqueeItems: [
    'THREE.JS & WEBGL',
    'TYPESCRIPT & NEXT.JS',
    'CUSTOM GLSL SHADERS',
    'AI AGENT SYSTEMS',
    'DISTRIBUTED CLOUD',
    'INTERACTIVE MOTION',
    'DESIGN ENGINEERING',
  ],

  about: {
    headline: 'Engineering digital products that feel alive.',
    headlineAr: 'هندسة منتجات رقمية تنبض بالحياة والتفاعل.',
    bio: `I'm Ramez — a Full-Stack Engineer and Creative Technologist obsessed with building software that feels effortless, fast, and unforgettable. From real-time distributed telemetry and AI agent canvases to GPU-accelerated 3D interfaces, I turn ambitious ideas into polished production systems.`,
    bioAr: `أنا رامز — مهندس برمجيات Full-Stack ومطوّر تجارب تفاعلية. شغفي تحويل الأفكار الطموحة إلى منتجات رقمية حقيقية سريعة ومبهرة بصرياً، بدءاً من الأنظمة السحابية والذكاء الاصطناعي وصولاً إلى الرسوميات ثلاثية الأبعاد.`,
    stats: [
      { label: 'Projects Shipped', labelAr: 'مشروع منجز', value: '28+' },
      { label: 'Years Crafting', labelAr: 'سنوات خبرة', value: '6+' },
      { label: 'Prod Uptime', labelAr: 'استقرار الأنظمة', value: '99.9%' },
      { label: 'Lighthouse Avg', labelAr: 'متوسط الأداء', value: '99' },
    ],
    skills: [
      {
        title: 'Frontend & Creative 3D',
        titleAr: 'الواجهات والرسوميات 3D',
        accent: '#22d3ee',
        items: [
          { name: 'TypeScript / React / Next.js', level: 96 },
          { name: 'Three.js / WebGL / GLSL Shaders', level: 92 },
          { name: 'Tailwind CSS / Motion Craft', level: 95 },
          { name: 'Performance & Architecture', level: 94 },
        ],
      },
      {
        title: 'Backend & Distributed Cloud',
        titleAr: 'الخوادم والسحابة',
        accent: '#818cf8',
        items: [
          { name: 'Node.js / Go / FastAPI', level: 92 },
          { name: 'PostgreSQL / Redis / ClickHouse', level: 89 },
          { name: 'Docker / Kubernetes / CI-CD', level: 86 },
          { name: 'WebSockets & Edge APIs', level: 91 },
        ],
      },
      {
        title: 'AI & Product Engineering',
        titleAr: 'الذكاء الاصطناعي والمنتجات',
        accent: '#f97316',
        items: [
          { name: 'LLM Agents & Streaming UI', level: 91 },
          { name: 'System Design & APIs', level: 92 },
          { name: 'Interactive Prototyping', level: 89 },
          { name: 'Testing & Observability', level: 87 },
        ],
      },
    ] as SkillGroup[],
    experience: [
      {
        period: '2024 — Present',
        role: 'Lead Full-Stack & Creative Engineer',
        company: 'ramez.pro Studio',
        summary:
          'Architecting bespoke SaaS platforms, AI copilots, and interactive WebGL brand flagship sites for ambitious founders.',
        summaryAr:
          'تصميم وتطوير منصات SaaS متكاملة ووكلاء ذكاء اصطناعي ومواقع تفاعلية ثلاثية الأبعاد لشركات ناشئة.',
        tags: ['Next.js', 'Three.js', 'AI Agents', 'Go'],
      },
      {
        period: '2022 — 2024',
        role: 'Senior Frontend & Platform Engineer',
        company: 'CloudScale Labs',
        summary:
          'Led the real-time analytics workspace serving 120k+ monthly developers with sub-50ms query rendering and WebGL charts.',
        summaryAr:
          'قيادة تطوير لوحة تحليلات فورية تخدم أكثر من 120 ألف مطوّر شهرياً بزمن استجابة أقل من 50ms.',
        tags: ['TypeScript', 'ClickHouse', 'WebGL', 'WebSockets'],
      },
      {
        period: '2020 — 2022',
        role: 'Full-Stack Software Engineer',
        company: 'NovaCommerce',
        summary:
          'Built headless checkout infrastructure, interactive 3D product viewers, and high-throughput payment microservices.',
        summaryAr:
          'بناء بنية متاجر إلكترونية حديثة ومعاينات منتجات ثلاثية الأبعاد وخدمات دفع عالية الاعتمادية.',
        tags: ['React', 'Node.js', 'Stripe', 'PostgreSQL'],
      },
    ] as ExperienceItem[],
  },

  projects: [
    {
      id: 'nebula-analytics',
      number: '01',
      title: 'Nebula Analytics',
      subtitle: 'Real-Time Telemetry & AI Anomaly Engine',
      category: 'SaaS / Data Platform',
      year: '2026',
      role: 'Lead Architect & Frontend',
      description:
        'A high-throughput observability dashboard ingesting 50M+ daily events with live WebSocket streaming, sub-second ClickHouse aggregations, and automated AI root-cause summaries.',
      descriptionAr:
        'منصة تحليلات فورية تعالج أكثر من 50 مليون حدث يومياً مع بث مباشر عبر WebSockets واكتشاف ذكي للأعطال.',
      highlights: [
        'Custom Canvas + WebGL time-series charts rendering 100k points at 60fps',
        'Streaming AI diagnostics explaining traffic spikes and latency regressions',
        'Multi-tenant RBAC, alert routing, and instant SQL-to-chart builder',
      ],
      techStack: ['Next.js', 'TypeScript', 'ClickHouse', 'WebSockets', 'Tailwind', 'Go'],
      metrics: [
        { label: 'Events / Day', value: '50M+' },
        { label: 'Query P95', value: '38ms' },
        { label: 'Active Teams', value: '1,400+' },
      ],
      liveUrl: 'https://ramez.pro/#nebula',
      githubUrl: 'https://github.com/ramezatatra9',
      accentColor: '#22d3ee',
      secondaryColor: '#0ea5e9',
    },
    {
      id: 'synthetix-studio',
      number: '02',
      title: 'Synthetix AI Studio',
      subtitle: 'Visual Multi-Agent Workflow Canvas',
      category: 'AI / Creative Tooling',
      year: '2026',
      role: 'Founder & Architect',
      description:
        'Node-based visual orchestration studio for chaining LLM reasoning, vision models, code execution, and webhook automations in a collaborative infinite canvas.',
      descriptionAr:
        'استوديو مرئي لبناء وربط وكلاء الذكاء الاصطناعي وسلاسل الأتمتة داخل مساحة عمل لا نهائية.',
      highlights: [
        'Infinite 60fps node graph with live token streaming inside each node',
        'Versioned prompt evaluations, cost telemetry, and one-click API deploy',
        'Built-in memory connectors, RAG indexing, and custom tool SDK',
      ],
      techStack: ['TypeScript', 'Python', 'FastAPI', 'React Flow', 'Redis', 'WebGPU'],
      metrics: [
        { label: 'Workflows Run', value: '620k+' },
        { label: 'Canvas FPS', value: '60fps' },
        { label: 'API Latency', value: '45ms' },
      ],
      liveUrl: 'https://ramez.pro/#synthetix',
      githubUrl: 'https://github.com/ramezatatra9',
      accentColor: '#f43f5e',
      secondaryColor: '#a855f7',
    },
    {
      id: 'pulse-commerce',
      number: '03',
      title: 'Pulse 3D Commerce',
      subtitle: 'Headless Storefront with Interactive 3D Configurator',
      category: 'E-Commerce / WebGL',
      year: '2025',
      role: 'Creator & Full-Stack',
      description:
        'A next-generation headless e-commerce platform featuring real-time PBR material customization in Three.js, instant edge caching, and one-click Stripe checkout.',
      descriptionAr:
        'متجر إلكتروني حديث يتيح للمستخدمين تخصيص المنتجات ثلاثياً في المتصفح مع دمج كامل لبوابة الدفع.',
      highlights: [
        'Real-time 3D product color, lighting, and engraving customizer',
        '99/100 Lighthouse performance score with progressive asset streaming',
        'Automated inventory sync, Stripe webhooks, and custom CMS dashboard',
      ],
      techStack: ['React', 'Three.js', 'Node.js', 'Stripe', 'PostgreSQL', 'Redis'],
      metrics: [
        { label: 'Conversion Lift', value: '+34%' },
        { label: 'Lighthouse', value: '99' },
        { label: 'Avg Load', value: '0.8s' },
      ],
      liveUrl: 'https://ramez.pro/#pulse',
      githubUrl: 'https://github.com/ramezatatra9',
      accentColor: '#f97316',
      secondaryColor: '#fbbf24',
    },
    {
      id: 'vortex-ide',
      number: '04',
      title: 'Vortex Cloud IDE',
      subtitle: 'Multiplayer Browser Code Workspace',
      category: 'Developer Tools',
      year: '2025',
      role: 'Core Systems Engineer',
      description:
        'Zero-setup browser IDE powered by CRDT real-time collaboration, live container previews, integrated terminal sessions, and inline AI refactoring.',
      descriptionAr:
        'بيئة تطوير سحابية تعمل مباشرة داخل المتصفح مع تحرير جماعي فوري وتشغيل حاويات ومعاينة حية.',
      highlights: [
        'Conflict-free multiplayer editing using Yjs CRDTs and binary WebSocket sync',
        'Sandboxed terminal & live hot-reload preview panes in the browser',
        'Keyboard-first command palette with instant fuzzy file indexing',
      ],
      techStack: ['TypeScript', 'React', 'Yjs CRDT', 'Monaco', 'Docker', 'WebSockets'],
      metrics: [
        { label: 'Boot Time', value: '1.2s' },
        { label: 'Sync Latency', value: '18ms' },
        { label: 'GitHub Stars', value: '4.8k' },
      ],
      liveUrl: 'https://ramez.pro/#vortex',
      githubUrl: 'https://github.com/ramezatatra9',
      accentColor: '#818cf8',
      secondaryColor: '#6366f1',
    },
    {
      id: 'aether-fintech',
      number: '05',
      title: 'Aether Treasury',
      subtitle: 'Smart Multi-Currency Finance & Cashflow OS',
      category: 'FinTech / Platform',
      year: '2024',
      role: 'Lead Product Engineer',
      description:
        'Modern treasury management suite enabling global teams to issue virtual cards, automate FX conversions, and forecast runway with interactive cashflow simulations.',
      descriptionAr:
        'نظام إدارة مالية للشركات يتيح إصدار البطاقات الافتراضية وإدارة التدفقات النقدية وتعدد العملات.',
      highlights: [
        'Double-entry ledger architecture with cryptographic audit trails',
        'Interactive runway & burn-rate scenario simulator',
        'Biometric approvals, instant virtual cards, and automated tax exports',
      ],
      techStack: ['React', 'Go', 'GraphQL', 'PostgreSQL', 'Tailwind', 'Docker'],
      metrics: [
        { label: 'Processed', value: '$18M+' },
        { label: 'Currencies', value: '24' },
        { label: 'Audit Score', value: '100%' },
      ],
      liveUrl: 'https://ramez.pro/#aether',
      githubUrl: 'https://github.com/ramezatatra9',
      accentColor: '#10b981',
      secondaryColor: '#14b8a6',
    },
  ] as ProjectItem[],

  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: '@ramezatatra9',
      url: 'https://github.com/ramezatatra9',
      color: '#e2e8f0',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: '/in/ramez',
      url: 'https://linkedin.com',
      color: '#38bdf8',
    },
    {
      id: 'x',
      label: 'X / Twitter',
      handle: '@ramez_pro',
      url: 'https://x.com',
      color: '#818cf8',
    },
    {
      id: 'email',
      label: 'Email',
      handle: 'hello@ramez.pro',
      url: 'mailto:hello@ramez.pro',
      color: '#f97316',
    },
  ] as SocialLink[],
};
