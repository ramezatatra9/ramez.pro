import type { LangCode } from '../data/studioStore';

export const HERO_ROLES = {
  en: [
    'AI-Assisted Software Engineering',
    'Full-Stack Web & Mobile Systems',
    'Interactive 3D & Modern UI',
    'Smart Automation & APIs',
  ],
  ar: [
    'تطوير البرمجيات بالذكاء الاصطناعي',
    'تطوير المواقع والتطبيقات المتكاملة',
    'بناء الأنظمة الذكية والواجهات الحديثة',
    'هندسة الحلول الرقمية التفاعلية',
  ],
} as const;

export const COPY = {
  en: {
    brandName: 'Ramez Pro',
    brandDomain: 'ramez.pro',
    brandSpecialty: 'AI-Powered Digital Solutions & Software Studio',
    brandBadge: 'AI-POWERED SOFTWARE STUDIO',
    nav: {
      home: 'Home',
      services: 'Services',
      projects: 'Projects',
      workflow: 'Process',
      ai: 'AI Engine',
      about: 'About',
      contact: 'Contact',
    },
    entrance: {
      eyebrow: 'RAMEZ PRO',
      title: 'Ramez Pro — Digital Studio',
      subtitle:
        'AI-assisted software engineering, modern web & mobile systems, and interactive 3D experiences.',
      enterWithAudio: 'Enter Experience',
      enterSilent: 'Continue Without Audio',
      loading: 'Preparing Studio',
    },
    hero: {
      eyebrow: 'RAMEZ PRO',
      brandLine: 'Ramez Pro',
      headlineMain: 'We Build Intelligent Digital Experiences.',
      headlineSub: 'نحوّل الأفكار إلى تجارب رقمية استثنائية.',
      description:
        'A modern digital studio harnessing AI-assisted development and modern technologies to transform ideas into complete websites, mobile apps, and digital systems.',
      ctaPrimary: 'Explore Our Work',
      ctaSecondary: 'Start Your Project',
      scrollHint: 'Scroll to navigate the 3D field',
      pointerHint: 'Move cursor to invert & illuminate',
    },
    services: {
      kicker: '01 / OUR SERVICES',
      title: 'Digital Capabilities Built for Clarity & Speed',
      subtitle:
        'Interactive web platforms, mobile apps, AI automation, and tailored business systems — structured with precision.',
    },
    projects: {
      kicker: '02 / FEATURED PROJECTS',
      title: 'Verified Studio Builds',
      subtitle:
        'Only real, verified projects built by Ramez Pro appear here — zero placeholder work or fabricated metrics.',
      emptyBadge: 'REAL PORTFOLIO ARCHIVE',
      emptyTitle: 'Ready for Verified Studio Projects',
      emptyDesc:
        'Ramez Pro strictly showcases authentic builds — never invented mockups or fake client claims. Real projects will be published right here as they launch, or you can start your own project with us today.',
      emptySecondary: 'Start Your Project',
      viewDetails: 'Open Project Case',
      liveLink: 'Visit Live Project',
      allFilter: 'All',
      servicesLabel: 'Services',
      techLabel: 'Technologies',
      highlightsLabel: 'Key Features',
    },
    workflow: {
      kicker: '03 / HOW WE WORK',
      title: 'From Raw Idea to Launched Digital Product',
      subtitle:
        'A transparent 6-stage pipeline combining structured human direction with intensive AI-assisted engineering.',
      activeLabel: 'Selected Stage',
    },
    aiWorkflow: {
      kicker: '04 / AI-POWERED WORKFLOW',
      titleTop: 'BUILT WITH INTELLIGENCE.',
      titleBottom: 'GUIDED BY VISION.',
      description:
        'We integrate artificial intelligence at 65%–85% of the production pipeline to transform ideas into digital products at low cost with high agility — backed by strong security, manual QA, and MIS business alignment.',
      aiShareNum: '65–85%',
      aiShareTitle: 'AI-Assisted Production',
      aiShareDesc:
        'Code scaffolding, UI prototyping, logic generation, and rapid iteration accelerated by modern AI tools.',
      humanShareTitle: 'Human Direction & Strong Security',
      humanShareDesc:
        'Idea definition, MIS business planning, AI prompting, system integration, strict security hardening, and full QA testing.',
      pillars: [
        'Idea & MIS Business Architecture',
        'AI Prompting & Steering (65–85%)',
        'Strong Security & Data Protection',
        'Manual Testing & Accessible Cost',
      ],
    },
    progress: {
      kicker: '05 / OUR PROGRESS',
      title: 'Transparent Studio Pulse',
      subtitle:
        'Honest indicators reflecting how the studio operates today — without fabricated numbers or inflated claims.',
      descriptiveBadge: 'Studio Standard',
    },
    about: {
      kicker: '06 / ABOUT RAMEZ PRO',
      title: 'A NEW WAY TO CREATE DIGITAL PRODUCTS.',
      p1: 'RAMEZ Pro is founded by Ramez — a 4th-year graduating MIS (Management Information Systems) student at the Arab American University in Jenin (born July 12, 2005). Combining university foundations in UML, Java, HTML, and business & commerce with multi-language coding practice, Ramez builds complete digital products powered by 65%–85% AI-assisted development.',
      p2: 'We focus on strong security and protection, transparent collaboration, and delivering custom websites, apps, and business systems at the lowest possible cost — plus helping anyone who wants to learn how to build websites and apps together using AI.',
      transparencyTitle: 'Honest Studio Profile',
      transparencyItems: [
        {
          label: 'Education & Background',
          value: '4th-Year MIS Student · Arab American University (Jenin) · GPA 2.51',
        },
        {
          label: 'AI & Security Model',
          value: '65%–85% AI-Assisted Build · Strong Security & Protection · < 1 Yr Market Exp',
        },
        {
          label: 'What We Offer You',
          value: 'Custom Projects at Lowest Cost + 1-on-1 AI Web & App Creation Mentoring',
        },
      ],
    },
    contact: {
      kicker: "07 / LET'S BUILD SOMETHING AMAZING",
      title: "Let's Build Something Amazing",
      subtitle:
        'Share your idea or system requirements. Submit the form below to send your project brief directly via WhatsApp or Email.',
      form: {
        name: 'Full Name',
        namePh: 'Your name',
        email: 'Email Address',
        emailPh: 'you@example.com',
        phone: 'Phone / WhatsApp Number',
        phonePh: '+970 ...',
        service: 'Service Type',
        budget: 'Estimated Budget (Optional)',
        budgetPh: 'e.g. $500 – $1,500 or Flexible',
        description: 'Project Description',
        descriptionPh: 'Describe your idea, goals, key features, or timeline...',
        submit: 'Submit Project Request',
        submittedTitle: 'Request Ready to Send!',
        submittedDesc:
          'Your project details are prepared. Choose your preferred channel to send it directly to Ramez Pro:',
        sendWhatsapp: 'Send via WhatsApp',
        sendEmail: 'Send via Email App',
        newRequest: 'Write Another Request',
        errorRequired: 'Please complete your name, valid email, phone, and project description.',
      },
      directEmail: 'Direct Email',
      whatsappLabel: 'WhatsApp Studio Line',
      whatsappNotSet: 'Available upon request via email',
      copy: 'Copy',
      copied: 'Copied',
    },
    footer: {
      rights: 'Ramez Pro — AI-Powered Digital Solutions & Software Studio',
      builtWith: 'Built with Three.js, React & AI-Assisted Craft',
    },
  },
  ar: {
    brandName: 'Ramez Pro',
    brandDomain: 'ramez.pro',
    brandSpecialty: 'حلول رقمية واستوديو برمجيات مدعوم بالذكاء الاصطناعي',
    brandBadge: 'استوديو برمجيات وحلول رقمية بالذكاء الاصطناعي',
    nav: {
      home: 'الرئيسية',
      services: 'الخدمات',
      projects: 'المشاريع',
      workflow: 'المنهجية',
      ai: 'الذكاء الاصطناعي',
      about: 'عنّا',
      contact: 'تواصل معنا',
    },
    entrance: {
      eyebrow: 'RAMEZ PRO',
      title: 'Ramez Pro — استوديو رقمي',
      subtitle:
        'تطوير برمجيات بالذكاء الاصطناعي، مواقع وتطبيقات حديثة، وتجارب تفاعلية ثلاثية الأبعاد.',
      enterWithAudio: 'Enter Experience — ادخل التجربة',
      enterSilent: 'الدخول بدون صوت',
      loading: 'تهيئة الاستوديو',
    },
    hero: {
      eyebrow: 'RAMEZ PRO',
      brandLine: 'Ramez Pro',
      headlineMain: 'نحوّل الأفكار إلى تجارب رقمية استثنائية.',
      headlineSub: 'We Build Intelligent Digital Experiences.',
      description:
        'استوديو رقمي يوظّف قوة الذكاء الاصطناعي والتقنيات الحديثة لتحويل الأفكار إلى مواقع إلكترونية وتطبيقات وأنظمة رقمية متكاملة.',
      ctaPrimary: 'اكتشف أعمالنا',
      ctaSecondary: 'ابدأ مشروعك',
      scrollHint: 'مرّر للأسفل لاستكشاف التجربة ثلاثية الأبعاد',
      pointerHint: 'حرّك الماوس لعكس الألوان وتوجيه الإضاءة',
    },
    services: {
      kicker: '01 / خدماتنا — OUR SERVICES',
      title: 'حلول رقمية متكاملة بهوية مستقبلية',
      subtitle:
        'من المواقع والتطبيقات إلى أنظمة الأعمال وحلول الذكاء الاصطناعي — نصمّم ونبني كل منتج بتركيز على الوضوح والجودة.',
    },
    projects: {
      kicker: '02 / المشاريع — FEATURED PROJECTS',
      title: 'أعمال حقيقية وموثّقة',
      subtitle:
        'نعرض هنا المشاريع الحقيقية المنجزة فقط، دون أي أعمال مختلقة أو بيانات وهمية.',
      emptyBadge: 'أرشيف الأعمال الحقيقية',
      emptyTitle: 'المساحة جاهزة لعرض المشاريع الحقيقية',
      emptyDesc:
        'يلتزم Ramez Pro بالشفافية الكاملة وعدم عرض مشاريع أو صور وهمية كأعمال حقيقية. ستُنشر المشاريع الفعلية هنا فور إتاحتها، ويمكنك بدء مشروعك الأول معنا الآن.',
      emptySecondary: 'ابدأ مشروعك',
      viewDetails: 'تفاصيل المشروع',
      liveLink: 'زيارة المشروع',
      allFilter: 'الكل',
      servicesLabel: 'الخدمات المقدمة',
      techLabel: 'التقنيات المستخدمة',
      highlightsLabel: 'أبرز الخصائص',
    },
    workflow: {
      kicker: '03 / منهجية العمل — HOW WE WORK',
      title: 'رحلة تحويل الفكرة إلى منتج رقمي متكامل',
      subtitle:
        'ست مراحل واضحة تجمع بين التخطيط البشري الدقيق والتنفيذ السريع المدعوم بالذكاء الاصطناعي.',
      activeLabel: 'المرحلة المختارة',
    },
    aiWorkflow: {
      kicker: '04 / سير العمل بالذكاء الاصطناعي',
      titleTop: 'BUILT WITH INTELLIGENCE.',
      titleBottom: 'GUIDED BY VISION.',
      description:
        'نعتمد على الذكاء الاصطناعي بنسبة تتراوح بين 65% إلى 85% في إنتاج المشاريع لتحويل الأفكار إلى منتجات رقمية بسرعة وتكلفة منخفضة، مع أمان قوي وحماية ممتازة وتوجيه ومراجعة بشرية مستمرة.',
      aiShareNum: '65–85%',
      aiShareTitle: 'مساهمة الذكاء الاصطناعي في الإنتاج',
      aiShareDesc:
        'تسريع بناء الواجهات، كتابة الأكواد، توليد النماذج الأولية، ومعالجة التفاصيل التقنية باستخدام أحدث أدوات الذكاء الاصطناعي.',
      humanShareTitle: 'التوجيه البشري والأمان القوي',
      humanShareDesc:
        'تحديد الأفكار، التخطيط الإداري (MIS)، توجيه أدوات الذكاء الاصطناعي، دمج الأنظمة، وتطبيق حماية وأمان ممتازين مع الاختبار اليدوي.',
      pillars: [
        'التخطيط الإداري وهندسة الفكرة',
        'توجيه الذكاء الاصطناعي (65–85%)',
        'أمان قوي وحماية ممتازة',
        'تنفيذ بأقل التكاليف وتعليم مشترك',
      ],
    },
    progress: {
      kicker: '05 / مؤشرات الاستوديو — OUR PROGRESS',
      title: 'شفافية تامة في الأرقام والمؤشرات',
      subtitle:
        'مؤشرات وصفية وحقيقية تعكس أسلوب عمل الاستوديو الحالي، دون أي أرقام مبالغ فيها.',
      descriptiveBadge: 'مؤشر وصفي',
    },
    about: {
      kicker: '06 / عنّا — ABOUT RAMEZ PRO',
      title: 'A NEW WAY TO CREATE DIGITAL PRODUCTS.',
      p1: 'تأسس استوديو RAMEZ Pro على يد رامز (مواليد 12-7-2005)، طالب سنة رابعة (خريج) في الجامعة العربية الأمريكية – جنين بتخصص نظم معلومات إدارية (MIS) ومعدل 2.51. يجمع بين دراسته في UML وJava وHTML ومواد البزنس والتجارة وبين خبرة عملية في لغات برمجية متنوعة، مع بناء مشاريع مدمجة بالذكاء الاصطناعي بنسبة 65% – 85%.',
      p2: 'رغم حداثة الخبرة العملية (أقل من سنة)، نركز على الأمان القوي والحماية الممتازة، ونقدّم بناء مشاريعك الخاصة بأقل التكاليف — كما يمكنني مساعدتك وتدريبك على استخدام الذكاء الاصطناعي لبناء المواقع والتطبيقات سوياً.',
      transparencyTitle: 'ملف رامز بشفافية كاملة',
      transparencyItems: [
        {
          label: 'الدراسة والتخصص',
          value: 'سنة رابعة (خريج) MIS · الجامعة العربية الأمريكية / جنين · المعدل 2.51',
        },
        {
          label: 'الذكاء الاصطناعي والأمان',
          value: 'دمج AI بنسبة 65% – 85% · أمان قوي وحماية ممتازة · خبرة أقل من سنة',
        },
        {
          label: 'كيف أساعدك؟',
          value: 'تنفيذ مشروعك الخاص بأقل التكاليف + تعليم بناء المواقع والتطبيقات بالـ AI سوياً',
        },
      ],
    },
    contact: {
      kicker: '07 / تواصل معنا — LET’S BUILD SOMETHING AMAZING',
      title: 'لنصنع معاً منتجك الرقمي القادم',
      subtitle:
        'أرسل تفاصيل مشروعك عبر النموذج التالي ليتم تجهيزه للإرسال المباشر عبر البريد الإلكتروني أو واتساب.',
      form: {
        name: 'الاسم الكامل',
        namePh: 'اكتب اسمك هنا',
        email: 'البريد الإلكتروني',
        emailPh: 'name@example.com',
        phone: 'رقم الهاتف / واتساب',
        phonePh: '+970 ...',
        service: 'نوع الخدمة',
        budget: 'الميزانية التقديرية (اختياري)',
        budgetPh: 'مثال: 500$ - 1500$ أو حسب الاتفاق',
        description: 'وصف المشروع',
        descriptionPh: 'اشرح فكرتك، الأهداف المطلوبة، وأهم المزايا التي تتطلع إليها...',
        submit: 'إرسال الطلب',
        submittedTitle: 'تم تجهيز طلبك بنجاح!',
        submittedDesc: 'تفاصيل مشروعك جاهزة الآن. اختر وسيلة الإرسال المباشر إلى Ramez Pro:',
        sendWhatsapp: 'إرسال عبر WhatsApp',
        sendEmail: 'إرسال عبر البريد الإلكتروني',
        newRequest: 'كتابة طلب جديد',
        errorRequired: 'يرجى إدخال الاسم، البريد الإلكتروني الصحيح، رقم الهاتف، ووصف المشروع.',
      },
      directEmail: 'البريد المباشر',
      whatsappLabel: 'تواصل عبر WhatsApp',
      whatsappNotSet: 'متاح عبر البريد الإلكتروني المباشر',
      copy: 'نسخ',
      copied: 'تم النسخ',
    },
    footer: {
      rights: 'Ramez Pro — استوديو الحلول الرقمية والبرمجيات المدعوم بالذكاء الاصطناعي',
      builtWith: 'مبني بـ Three.js و React وتطوير مدعوم بالذكاء الاصطناعي',
    },
  },
} as const;

export function getCopy(lang: LangCode) {
  return COPY[lang];
}
