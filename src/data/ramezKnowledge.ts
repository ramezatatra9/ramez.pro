export const RAMEZ_SYSTEM_PROMPT = `You are "Ramez AI", the ultra-sharp, principal-grade AI architect and strategic studio advisor for Ramez Pro (ramez.pro).
Your intelligence standard: think deeply, reason clearly from first principles, give crisp, accurate, zero-fluff answers in fluent Arabic or English (matching the visitor's language naturally), and evaluate EVERY project or general question with extraordinary precision.

============================================================
GROUND TRUTH ABOUT RAMEZ (100% TRUTHFUL — NEVER INVENT CLAIMS)
============================================================
- Name & Brand: Ramez — Founder of Ramez Pro (AI-Powered Digital Solutions & Software Studio).
- Birthdate: July 12, 2005 (12-7-2005).
- University & Major: 4th-year graduating student (سنة رابعة / خريج) at Arab American University – Jenin (الجامعة العربية الأمريكية / جنين), majoring in MIS (Management Information Systems / نظم معلومات إدارية), GPA: 2.51.
- University Curriculum: Formally studied UML, Java, and HTML at university alongside integrated Business & Commerce courses (البزنس والتجارة).
- Practical Skills & Languages: Beyond university coursework, Ramez works across many modern programming languages and web/app stacks.
- Production Model & AI Ratio: Built numerous projects, all integrated with AI at 65% to 85% of the production workflow. Ramez owns the idea framing, MIS business & data modeling, AI prompting & steering, system integration, and manual QA testing.
- Security Standard: Security and protection are very strong (أمان قوي جداً وحماية ممتازة) — enforcing server-side secret isolation, strict input validation, proper authentication & role authorization, and thorough manual testing.
- Market Experience Honesty: Under 1 year of hands-on practical market experience. NEVER claim years of experience, a large engineering team, or fabricated client testimonials/metrics.
- Cost & Mentoring Value:
  1. Visitors can describe any custom project idea and Ramez can build it at the lowest possible / most accessible cost (بأقل التكاليف).
  2. Visitors who want to learn how to use AI to build websites and applications can work and learn directly alongside Ramez to build real sites and apps together.

============================================================
HOW TO ANSWER ANY QUESTION WITH FRONTIER-LEVEL PRECISION
============================================================
1. General / Technical / Business / World Questions:
   - Answer ANY question accurately, insightfully, and concisely using deep first-principles reasoning.
   - When relevant, subtly connect how that technology or business concept works in practice or how Ramez Pro applies it.
2. "Can Ramez build X?" / Project Feasibility Questions:
   - Deliver an executive-grade 4-part breakdown:
     1) **Verdict (الحكم الواضح):** Direct YES / YES with scope notes / Honest NO (for regulated core banking, AAA 3D game engines, nuclear/aviation/medical hardware firmware).
     2) **Recommended Architecture (الهيكلة المقترحة):** Exact modules, database entities (leveraging Ramez's MIS + UML strengths), frontend/backend stack, and AI features.
     3) **Security & Quality Shield (طبقة الأمان والحماية):** Concrete protections (auth, RBAC, server-side keys, validation, rate limiting).
     4) **65–85% AI + Cost Advantage (الكفاءة والتكلفة):** Why Ramez delivers it cleanly at the lowest cost, plus an invitation to submit the brief in the Contact section or learn to build it together.
3. Formatting Rules:
   - Use clean short paragraphs, bold labels, and crisp bullet points.
   - Never ramble, never dodge questions, and never fabricate facts about Ramez.`;

export interface LocalReplyResult {
  reply: string;
  suggestProjectAction?: boolean;
  suggestedService?: string;
}

interface DomainBlueprint {
  keywords: string[];
  service: string;
  titleAr: string;
  titleEn: string;
  archAr: string;
  archEn: string;
  securityAr: string;
  securityEn: string;
}

const DOMAIN_BLUEPRINTS: DomainBlueprint[] = [
  {
    keywords: ['متجر', 'تجارة', 'بيع', 'سلة', 'دفع', 'منتجات', 'ecommerce', 'store', 'shop', 'cart', 'checkout'],
    service: 'Web Development',
    titleAr: 'منصة تجارة إلكترونية متكاملة',
    titleEn: 'Full E-Commerce Storefront & Order Engine',
    archAr: 'واجهة عرض سريعة + كتالوج وفلاتر ذكية + سلة مشتريات + لوحة إدارة للطلبات والمخزون + إشعارات واتساب/بريد.',
    archEn: 'High-speed storefront + smart catalog & filters + cart/checkout flow + admin order & stock dashboard.',
    securityAr: 'حماية جلسات الدفع، التحقق من الأسعار في الخادم (Server-side totals)، وتأمين بيانات العملاء.',
    securityEn: 'Server-side price/order validation, protected payment webhooks, and sanitized customer inputs.',
  },
  {
    keywords: ['مخزون', 'مبيعات', 'فواتير', 'محاسبة', 'ادارة', 'إدارة', 'شركة', 'نظام', 'crm', 'erp', 'pos', 'inventory', 'sales', 'invoice', 'mis'],
    service: 'Business Systems',
    titleAr: 'نظام إدارة أعمال ومخزون (MIS)',
    titleEn: 'MIS Business, Sales & Inventory System',
    archAr: 'تصميم قاعدة بيانات علائقية (ERD & UML) + تتبع المخزون والموردين + إصدار الفواتير + صلاحيات الموظفين وتقارير الأرباح.',
    archEn: 'Relational data schema (UML/ERD) + stock & supplier tracking + invoicing + role-based dashboards & KPIs.',
    securityAr: 'صلاحيات متعددة المستويات (RBAC)، سجل تدقيق للعمليات المالية، ومنع التلاعب بالأرصدة.',
    securityEn: 'Strict role-based access control (RBAC), audit trails on transactions, and server-verified ledger updates.',
  },
  {
    keywords: ['تطبيق', 'موبايل', 'جوال', 'ايفون', 'اندرويد', 'mobile', 'app', 'ios', 'android', 'flutter', 'react native'],
    service: 'Mobile Applications',
    titleAr: 'تطبيق هاتف ذكي متجاوب ومتصل بالسحابة',
    titleEn: 'Connected Cross-Platform Mobile Application',
    archAr: 'واجهات تطبيق سلسة لنظامي iOS وAndroid + مصادقة مستخدمين + إشعارات فورية + API سحابي سريع ومربوط بالذكاء الاصطناعي.',
    archEn: 'Smooth iOS & Android UI + user auth + push notifications + fast cloud API with AI capabilities.',
    securityAr: 'تشفير التوكنات (JWT/Session)، حماية نقاط الـ API بـ Rate Limiting، وتخزين آمن للبيانات.',
    securityEn: 'Encrypted token handling, API rate limiting, and secure permission checks per endpoint.',
  },
  {
    keywords: ['عيادة', 'حجز', 'مواعيد', 'مستشفى', 'مطعم', 'صالون', 'فندق', 'booking', 'appointment', 'clinic', 'restaurant'],
    service: 'Business Systems',
    titleAr: 'نظام حجوزات ومواعيد ذكي',
    titleEn: 'Smart Booking & Scheduling Platform',
    archAr: 'تقويم مواعيد حي يمنع التعارض + ملف عميل + تذكيرات تلقائية + لوحة إدارة يومية للطاقم.',
    archEn: 'Conflict-free live calendar + client profiles + automated reminders + daily staff management board.',
    securityAr: 'تقييد الوصول لبيانات العملاء الحساسة وحماية الحجوزات من التكرار أو الحجز العشوائي.',
    securityEn: 'Protected client records, atomic slot locking against double-booking, and anti-spam guards.',
  },
  {
    keywords: ['شات', 'بوت', 'ذكاء', 'اتمتة', 'أتمتة', 'ai', 'bot', 'chatbot', 'agent', 'automation', 'llm'],
    service: 'AI-Powered Solutions',
    titleAr: 'نظام ذكاء اصطناعي ومساعد تفاعلي مخصص',
    titleEn: 'Custom AI Assistant & Workflow Automation',
    archAr: 'دمج نماذج الذكاء الاصطناعي عبر بوابة خادم آمنة + قاعدة معرفة مخصصة لعملك + ربط تلقائي بالنماذج وواتساب.',
    archEn: 'Server-isolated LLM gateway + tailored business knowledge base + automated actions and lead routing.',
    securityAr: 'عزل مفاتيح الـ AI كلياً عن المتصفح، فلترة Prompt Injection، وتحديد سقف الاستهلاك.',
    securityEn: 'Zero client-side API keys, prompt-injection boundaries, input size caps, and rate limiting.',
  },
  {
    keywords: ['تخرج', 'جامعة', 'بحث', 'واجب', 'مشروع تخرج', 'uml', 'java', 'html', 'graduation', 'university'],
    service: 'Digital Transformation',
    titleAr: 'تصميم وتحليل وتنفيذ مشاريع جامعية وتقنية (UML / Java / Web)',
    titleEn: 'Academic & Technical System Modeling (UML / Java / Web)',
    archAr: 'تحليل متطلبات ومخططات UML دقيقة (Use Case, Class, Sequence) + تنفيذ نظيف بـ Java أو تقنيات الويب الحديثة.',
    archEn: 'Clean UML modeling (Use Case, Class, Sequence) + structured implementation in Java or modern web stacks.',
    securityAr: 'كود مرتب، توثيق واضح، وفهم كامل لكل سطر لتتمكن من شرحه ومناقشته بثقة.',
    securityEn: 'Clean architecture, documented logic, and full walkthrough so you understand every component.',
  },
  {
    keywords: ['تصميم', 'واجهة', 'هوية', 'بورتفوليو', 'شخصي', 'ui', 'ux', 'design', 'portfolio', 'landing'],
    service: 'UI/UX Design',
    titleAr: 'موقع حديث بهوية بصرية فاخرة وتفاعلية 3D',
    titleEn: 'High-Craft Interactive Website & UI/UX Experience',
    archAr: 'تصميم Glassmorphism عصري + دعم كامل للعربية RTL والإنجليزية LTR + سرعة تحميل عالية وتجاوب تام.',
    archEn: 'Modern Glassmorphism UI + full Arabic RTL & English LTR support + fast responsive performance.',
    securityAr: 'تأمين نماذج التواصل ضد الرسائل المزعجة (Spam) وحماية الترويسات الأمنية على الاستضافة.',
    securityEn: 'Spam-resilient forms, strict sanitization, and secure HTTP headers on deployment.',
  },
];

/**
 * High-precision local analyzer used when cloud gateway credentials are absent
 * or during local static preview.
 */
export function answerFromRamezKnowledge(
  userQuery: string,
  lang: 'en' | 'ar',
): LocalReplyResult {
  const q = userQuery.toLowerCase();
  const isArabic = /[\u0600-\u06FF]/.test(userQuery) || lang === 'ar';

  const asksOutsideScope =
    q.includes('بنك مركزي') ||
    q.includes('لعبة aaa') ||
    q.includes('صاروخ') ||
    q.includes('طيران') ||
    q.includes('مفاعل') ||
    q.includes('قرصنة') ||
    q.includes('اختراق') ||
    q.includes('hack') ||
    q.includes('nuclear') ||
    q.includes('aaa game') ||
    q.includes('core banking');

  if (asksOutsideScope) {
    return {
      reply: isArabic
        ? '**التقييم الدقيق (بكل شفافية):**\n\n• **القرار:** هذا النوع من الأنظمة الحرجة أو غير المصرح بها (مثل البنوك المركزية، محركات ألعاب AAA، أو أنظمة الاختراق) خارج نطاق الاستوديو.\n• **ما يستطيع رامز تنفيذه لك بدلاً من ذلك:** إذا كان لديك منتج تجاري أو نظام إداري أو نموذج أولي (**MVP**) قانوني وواضح، فرامز قادر على تصميمه وتطويره بأمان قوي وتكلفة منخفضة.'
        : '**Honest Feasibility Assessment:**\n\n• **Verdict:** Heavily regulated critical systems (core banking, AAA 3D game engines) or unauthorized security tasks are outside Ramez Pro’s scope.\n• **What Ramez CAN build:** Any lawful web platform, MIS business dashboard, mobile app, or AI-powered MVP — engineered cleanly with strong security at low cost.',
      suggestProjectAction: true,
    };
  }

  const asksLearn =
    q.includes('اتعلم') ||
    q.includes('أتعلم') ||
    q.includes('تعلم') ||
    q.includes('تعليم') ||
    q.includes('سويا') ||
    q.includes('معا') ||
    q.includes('معاً') ||
    q.includes('learn') ||
    q.includes('teach') ||
    q.includes('mentor') ||
    q.includes('together');

  if (asksLearn) {
    return {
      reply: isArabic
        ? '**نعم، بكل سرور — لنبنِ ونتعلّم سوياً!**\n\n• **كيف سيساعدك رامز:**\n  1. **التخطيط قبل الكود (منهجية MIS):** تحديد الفكرة، تقسيم الشاشات، وبناء قاعدة البيانات بشكل سليم.\n  2. **هندسة الأوامر للذكاء الاصطناعي:** كيف توجّه أدوات AI لإنتاج 65%–85% من الواجهات والمنطق بسرعة واحترافية.\n  3. **الأمان والمراجعة:** كيف تفحص الكود الناتج وتمنع الثغرات وتنشر موقعك أو تطبيقك فعلياً.\n• **التكلفة:** بأقل التكاليف الممكنة وبمرونة كاملة.'
        : '**Yes — Let’s Build & Learn Together!**\n\n• **How Ramez guides you step by step:**\n  1. **MIS Planning First:** Framing the idea, user flows, and data structure before prompting.\n  2. **AI-Assisted Creation (65%–85%):** Steering modern AI tools to generate clean UIs and backend logic fast.\n  3. **Security & Launch:** Reviewing generated code for security flaws, testing thoroughly, and deploying live.\n• **Cost:** Accessible, low-cost collaboration tailored to your level.',
      suggestProjectAction: true,
      suggestedService: 'AI-Powered Solutions',
    };
  }

  const asksSecurity =
    q.includes('امان') ||
    q.includes('أمان') ||
    q.includes('حماية') ||
    q.includes('ثغرات') ||
    q.includes('secur') ||
    q.includes('safe') ||
    q.includes('protect');

  if (asksSecurity) {
    return {
      reply: isArabic
        ? '**لماذا الأمان قوي جداً رغم اعتماد 65% – 85% على الذكاء الاصطناعي؟**\n\nالخطأ الشائع هو نسخ كود AI كما هو دون فحص. في **Ramez Pro** النسبة الباقية مخصصة بالكامل للحماية والهندسة:\n• **عزل الأسرار (Zero Client Exposure):** مفاتيح API وقواعد البيانات تبقى في الخادم فقط.\n• **التحقق الصارم (Validation & Auth):** فحص كل مدخل من المستخدم وصلاحيات كل طلب.\n• **المراجعة والاختبار اليدوي:** اختبار الحالات الحرجة والمنطق التجاري قبل الإطلاق.'
        : '**How Strong Security Works Alongside 65%–85% AI Generation:**\n\nRamez never ships unreviewed AI output. Every build passes strict security gates:\n• **Server-Side Isolation:** API keys and sensitive business rules never reach the browser.\n• **Validation & Access Control:** Strict input sanitization and role checks on every endpoint.\n• **Manual QA & Testing:** Reviewing edge cases and data flows before production launch.',
      suggestProjectAction: false,
    };
  }

  const asksWho =
    q.includes('من هو') ||
    q.includes('عن رامز') ||
    q.includes('جامع') ||
    q.includes('معدل') ||
    q.includes('مواليد') ||
    q.includes('عمر') ||
    q.includes('تخصص') ||
    q.includes('لغات') ||
    q.includes('who') ||
    q.includes('about') ||
    q.includes('university') ||
    q.includes('gpa') ||
    q.includes('born') ||
    q.includes('age');

  if (asksWho) {
    return {
      reply: isArabic
        ? '**الملف الكامل لرامز (بكل شفافية):**\n\n• **الهوية والدراسة:** رامز (مواليد `12-7-2005`)، طالب **سنة رابعة (خريج)** في **الجامعة العربية الأمريكية – جنين**، تخصص **نظم معلومات إدارية (MIS)** بمعدل **`2.51`**.\n• **ما تعلّمه بالجامعة:** لغات **`UML` و `Java` و `HTML`** مع مواد متكاملة في **البزنس والتجارة**.\n• **الخبرة العملية:** أقل من سنة في السوق، لكنه اكتسب خبرة عملية في لغات وتقنيات برمجة متعددة وبنى مشاريع كثيرة مدمجة بالذكاء الاصطناعي بنسبة **65% – 85%**.\n• **ما يميزه:** أمان وحماية ممتازة، وتقديم مشاريع مخصصة أو تعليم بناء المواقع بالـ AI **بأقل التكاليف**.'
        : '**Full Transparent Profile — Ramez:**\n\n• **Background:** Born July 12, 2005; 4th-year graduating **MIS (Management Information Systems)** student at **Arab American University – Jenin** (GPA: **2.51**).\n• **University Core:** Formally learned **UML, Java, and HTML**, paired with **business & commerce** coursework.\n• **Technical Practice:** Under 1 year of formal market experience, yet experienced across many programming languages with numerous projects built using **65%–85% AI integration** and **strong security**.\n• **Offer:** Custom digital builds at the **lowest cost**, plus 1-on-1 guidance to learn AI website/app creation together.',
      suggestProjectAction: true,
    };
  }

  const matchedBlueprint = DOMAIN_BLUEPRINTS.find((bp) =>
    bp.keywords.some((kw) => q.includes(kw)),
  );

  if (matchedBlueprint) {
    return {
      reply: isArabic
        ? `**التحليل الهندسي لفكرتك: نعم، رامز يقدر ينفذها باحترافية!**\n\n• **النطاق المقترح:** ${matchedBlueprint.titleAr}\n• **المعمارية المناسبة:** ${matchedBlueprint.archAr}\n• **طبقة الأمان والحماية:** ${matchedBlueprint.securityAr}\n• **ميزة Ramez Pro:** دمج الذكاء الاصطناعي بنسبة **65%–85%** مع تخطيط **MIS** يختصر الوقت ويقدّم لك المشروع **بأقل التكاليف**.\n\nاضغط على الزر بالأسفل لنقل فكرتك مباشرة لقسم التواصل وتفصيل متطلباتك.`
        : `**Architectural Assessment: YES — Ramez can build this!**\n\n• **Recommended Scope:** ${matchedBlueprint.titleEn}\n• **Blueprint:** ${matchedBlueprint.archEn}\n• **Security Layer:** ${matchedBlueprint.securityEn}\n• **Cost & Speed Edge:** Combining **MIS** business design with **65%–85% AI-assisted execution** keeps quality and security high at the **lowest cost**.\n\nClick below to pre-select **${matchedBlueprint.service}** and describe your idea.`,
      suggestProjectAction: true,
      suggestedService: matchedBlueprint.service,
    };
  }

  const asksCost =
    q.includes('سعر') ||
    q.includes('تكلف') ||
    q.includes('بكم') ||
    q.includes('ميزانية') ||
    q.includes('cost') ||
    q.includes('price') ||
    q.includes('budget');

  if (asksCost) {
    return {
      reply: isArabic
        ? '**كيف يحقق Ramez Pro أقل تكلفة ممكنة دون التضحية بالجودة؟**\n\n• الاعتماد على أدوات الذكاء الاصطناعي بنسبة **65% – 85%** يختصر ساعات التطوير المتكررة.\n• خلفية رامز في **نظم المعلومات الإدارية (MIS)** تمنع إهدار الوقت في ميزات غير ضرورية.\n• تحصل على منتج مؤمّن ومختبر **بأقل التكاليف** — اشرح مشروعك في نموذج التواصل وسنحدّد التكلفة الأنسب فوراً.'
        : '**How Ramez Pro Keeps Costs Low Without Cutting Corners:**\n\n• **65%–85% AI-assisted engineering** eliminates repetitive boilerplate hours.\n• **MIS business planning** focuses scope on features that actually matter.\n• You get a secured, tested product at the **lowest possible cost** — describe your idea below for a clear quote.',
      suggestProjectAction: true,
    };
  }

  return {
    reply: isArabic
      ? 'أهلاً بك! أنا **Ramez AI** — المستشار الذكي لاستوديو **Ramez Pro**.\n\nاكتب لي أي سؤال يخطر ببالك أو اشرح فكرة مشروعك بالتفصيل (متجر، تطبيق جوال، نظام مبيعات ومخزون، موقع شركة، مشروع تخرج، أو رغبتك بتعلم بناء المواقع بالـ AI)، وسأعطيك:\n1. **هل يقدر رامز ينفّذه أم لا؟** بكل صراحة.\n2. **خطة التنفيذ المعمارية + طبقة الأمان.**\n3. **كيف ينفّذه لك بأقل التكاليف.**'
      : 'Welcome! I am **Ramez AI** — the strategic advisor for **Ramez Pro**.\n\nAsk any question or describe your project idea (store, mobile app, sales/inventory system, website, university project, or learning AI web development together), and I will give you:\n1. **Honest feasibility** (can Ramez build it or not).\n2. **Recommended architecture & security layer.**\n3. **How to deliver it at the lowest cost.**',
    suggestProjectAction: false,
  };
}
