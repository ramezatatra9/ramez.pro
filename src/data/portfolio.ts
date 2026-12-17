export interface ProjectItem {
  id: string;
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
  /** World coordinates (X, Z) on the 3D map */
  position: { x: number; z: number; rotationY: number };
}

export interface SkillGroup {
  title: string;
  accent: string;
  items: { name: string; level: number }[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  summary: string;
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  color: string;
}

export interface ZoneWaypoint {
  id: string;
  label: string;
  kind: 'spawn' | 'project' | 'about' | 'playground' | 'contact';
  x: number;
  z: number;
  /** Target rotation Y for car teleport */
  yaw: number;
  color: string;
}

/**
 * ============================================================================
 * CENTRAL PORTFOLIO CONFIGURATION — RAMEZ.PRO
 * Edit this file to customize your projects, bio, skills, and social links.
 * The 3D world, billboards, minimap, and modals automatically reflect changes!
 * ============================================================================
 */
export const PORTFOLIO = {
  brand: {
    name: 'Ramez',
    fullName: 'Ramez — Creative Full-Stack & 3D Engineer',
    domain: 'ramez.pro',
    email: 'hello@ramez.pro',
    location: 'Available Worldwide · Remote',
    tagline: 'Building high-impact web platforms, AI tools & interactive 3D experiences.',
    taglineAr: 'أصمم وأطوّر منصات ويب عالية الأداء، تطبيقات ذكاء اصطناعي، وتجارب تفاعلية ثلاثية الأبعاد.',
    availability: 'Open for Senior Roles & Select Freelance Projects',
  },

  about: {
    headline: 'Engineering products where performance meets craft.',
    bio: `I'm Ramez — a Full-Stack Engineer and Creative Technologist obsessed with crafting fast, scalable web applications and memorable interactive experiences. From distributed cloud backends and real-time AI interfaces to WebGL/Three.js worlds, I bridge deep systems engineering with refined product design.`,
    bioAr: `أنا رامز — مهندس برمجيات Full-Stack ومطوّر تجارب تفاعلية. أجمع بين هندسة الأنظمة السحابية عالية الأداء وتصميم واجهات الويب الحديثة والرسوميات ثلاثية الأبعاد لبناء منتجات رقمية استثنائية.`,
    stats: [
      { label: 'Projects Shipped', value: '28+' },
      { label: 'Years Experience', value: '6+' },
      { label: 'Prod Uptime', value: '99.9%' },
      { label: 'Coffee Cups', value: '∞' },
    ],
    skills: [
      {
        title: 'Frontend & Creative 3D',
        accent: '#22d3ee',
        items: [
          { name: 'TypeScript / React / Next.js', level: 96 },
          { name: 'Three.js / WebGL / GLSL', level: 91 },
          { name: 'Tailwind CSS / Framer Motion', level: 95 },
          { name: 'State Architecture & Perf', level: 93 },
        ],
      },
      {
        title: 'Backend & Cloud',
        accent: '#818cf8',
        items: [
          { name: 'Node.js / Go / FastAPI', level: 92 },
          { name: 'PostgreSQL / Redis / ClickHouse', level: 89 },
          { name: 'Docker / Kubernetes / CI-CD', level: 86 },
          { name: 'WebSockets & Edge APIs', level: 91 },
        ],
      },
      {
        title: 'AI & Product Craft',
        accent: '#f97316',
        items: [
          { name: 'LLM Agents & Streaming UI', level: 90 },
          { name: 'System Design & APIs', level: 92 },
          { name: 'UI/UX Prototyping', level: 88 },
          { name: 'Automated Testing & DX', level: 87 },
        ],
      },
    ] as SkillGroup[],
    experience: [
      {
        period: '2024 — Present',
        role: 'Lead Full-Stack & Creative Engineer',
        company: 'ramez.pro Studio',
        summary: 'Architecting custom SaaS platforms, AI copilots, and interactive WebGL brand experiences for startups.',
      },
      {
        period: '2022 — 2024',
        role: 'Senior Frontend & Platform Engineer',
        company: 'CloudScale Labs',
        summary: 'Led the real-time analytics workspace serving 120k+ monthly developers with sub-50ms query rendering.',
      },
      {
        period: '2020 — 2022',
        role: 'Full-Stack Software Engineer',
        company: 'NovaCommerce',
        summary: 'Built headless checkout infrastructure, 3D product viewers, and high-throughput payment microservices.',
      },
    ] as ExperienceItem[],
  },

  projects: [
    {
      id: 'nebula-analytics',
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
      githubUrl: 'https://github.com/ramez',
      accentColor: '#22d3ee',
      secondaryColor: '#0284c7',
      position: { x: -22, z: -22, rotationY: Math.PI * 0.16 },
    },
    {
      id: 'pulse-commerce',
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
      githubUrl: 'https://github.com/ramez',
      accentColor: '#f97316',
      secondaryColor: '#ec4899',
      position: { x: 22, z: -22, rotationY: -Math.PI * 0.16 },
    },
    {
      id: 'vortex-ide',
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
        { label: 'Stars', value: '4.8k' },
      ],
      liveUrl: 'https://ramez.pro/#vortex',
      githubUrl: 'https://github.com/ramez',
      accentColor: '#818cf8',
      secondaryColor: '#6366f1',
      position: { x: -25, z: -47, rotationY: Math.PI * 0.2 },
    },
    {
      id: 'aether-fintech',
      title: 'Aether Treasury',
      subtitle: 'Smart Multi-Currency Finance & Cashflow OS',
      category: 'FinTech / Mobile & Web',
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
        { label: 'Volume Processed', value: '$18M+' },
        { label: 'Currencies', value: '24' },
        { label: 'Audit Score', value: '100%' },
      ],
      liveUrl: 'https://ramez.pro/#aether',
      githubUrl: 'https://github.com/ramez',
      accentColor: '#10b981',
      secondaryColor: '#14b8a6',
      position: { x: 25, z: -47, rotationY: -Math.PI * 0.2 },
    },
    {
      id: 'synthetix-studio',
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
        { label: 'Node FPS', value: '60fps' },
        { label: 'API Latency', value: '45ms' },
      ],
      liveUrl: 'https://ramez.pro/#synthetix',
      githubUrl: 'https://github.com/ramez',
      accentColor: '#f43f5e',
      secondaryColor: '#a855f7',
      position: { x: 0, z: -65, rotationY: 0 },
    },
  ] as ProjectItem[],

  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: '@ramez',
      url: 'https://github.com',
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

  zones: {
    spawn: { x: 0, z: 8, yaw: 0 },
    about: { x: -35, z: 4, yaw: Math.PI / 2 },
    playground: { x: 35, z: 6, yaw: -Math.PI / 2 },
    contact: { x: 0, z: 32, yaw: Math.PI },
  },
};

export const WAYPOINTS: ZoneWaypoint[] = [
  { id: 'spawn', label: 'Plaza', kind: 'spawn', x: 0, z: 10, yaw: 0, color: '#38bdf8' },
  { id: 'about', label: 'About & Skills', kind: 'about', x: -29, z: 4, yaw: Math.PI * 0.5, color: '#a855f7' },
  { id: 'playground', label: 'Stunt & Games', kind: 'playground', x: 26, z: 18, yaw: -Math.PI * 0.4, color: '#facc15' },
  { id: 'contact', label: 'Contact', kind: 'contact', x: 0, z: 26, yaw: Math.PI, color: '#f97316' },
  ...PORTFOLIO.projects.map((p) => ({
    id: p.id,
    label: p.title,
    kind: 'project' as const,
    // Park slightly in front of each project pad along its facing direction
    x: p.position.x + Math.sin(p.position.rotationY) * 6.5,
    z: p.position.z + Math.cos(p.position.rotationY) * 6.5,
    yaw: p.position.rotationY + Math.PI,
    color: p.accentColor,
  })),
];
