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
      eyebrow: 'ramez.pro',
      title: 'Ramez Pro — Digital Studio',
      subtitle:
        'AI-assisted software engineering, modern web & mobile systems, and interactive 3D experiences.',
      enterWithAudio: 'Enter Experience',
      enterSilent: 'Continue Without Audio',
      loading: 'Preparing Studio',
    },
    hero: {
      eyebrow: 'ramez.pro',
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
        'We rely on artificial intelligence as a core part of our production pipeline, enabling us to transform ideas into digital products with speed and flexibility — paired with continuous human direction and rigorous review.',
      aiShareNum: '~85%',
      aiShareTitle: 'AI-Assisted Production',
      aiShareDesc:
        'Code scaffolding, UI prototyping, logic generation, and rapid iteration accelerated by modern AI tools.',
      humanShareTitle: 'Human Direction & Quality Gate',
      humanShareDesc:
        'Idea definition, project planning, AI prompting & orchestration, system integration, testing, and final review.',
      pillars: [
        'Idea Definition & Architecture',
        'AI Prompting & Steering',
        'System Integration',
        'Manual Testing & Review',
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
      p1: 'RAMEZ Pro is an independent digital studio striving to deliver innovative technical solutions by combining creative vision, artificial intelligence, and modern technologies.',
      p2: 'We believe access to quality digital solutions has become more agile and inventive than ever — and that strong ideas can be turned into real, working products with the right tools, thoughtful planning, and consistent hands-on execution.',
      transparencyTitle: 'Honest Studio Profile',
      transparencyItems: [
        {
          label: 'Practical Experience',
          value: 'Under 1 Year · Growing Daily',
        },
        {
          label: 'Production Model',
          value: 'Independent Studio · AI-Assisted (~85%)',
        },
        {
          label: 'Owner Responsibilities',
          value: 'Vision, Planning, AI Direction, Integration & QA Testing',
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
      eyebrow: 'ramez.pro',
      title: 'Ramez Pro — استوديو رقمي',
      subtitle:
        'تطوير برمجيات بالذكاء الاصطناعي، مواقع وتطبيقات حديثة، وتجارب تفاعلية ثلاثية الأبعاد.',
      enterWithAudio: 'Enter Experience — ادخل التجربة',
      enterSilent: 'الدخول بدون صوت',
      loading: 'تهيئة الاستوديو',
    },
    hero: {
      eyebrow: 'ramez.pro',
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
        'نعتمد على الذكاء الاصطناعي كجزء أساسي من عملية الإنتاج، مما يساعدنا على تحويل الأفكار إلى منتجات رقمية بسرعة ومرونة، مع توجيه بشري ومراجعة مستمرة للنتائج.',
      aiShareNum: '~85%',
      aiShareTitle: 'مساهمة الذكاء الاصطناعي في الإنتاج',
      aiShareDesc:
        'تسريع بناء الواجهات، كتابة الأكواد، توليد النماذج الأولية، ومعالجة التفاصيل التقنية باستخدام أحدث أدوات الذكاء الاصطناعي.',
      humanShareTitle: 'التوجيه البشري وضمان الجودة',
      humanShareDesc:
        'تحديد الأفكار، تخطيط المشاريع، توجيه أدوات الذكاء الاصطناعي، إدارة التطوير، دمج الأنظمة، ومراجعة النتائج واختبارها بدقة.',
      pillars: [
        'تحديد الفكرة والتخطيط',
        'توجيه أدوات الذكاء الاصطناعي',
        'دمج الأنظمة وقواعد البيانات',
        'المراجعة والاختبار الفعلي',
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
      p1: 'RAMEZ Pro هو استوديو رقمي مستقل يسعى إلى تقديم حلول تقنية مبتكرة من خلال الدمج بين الرؤية الإبداعية والذكاء الاصطناعي والتقنيات الحديثة.',
      p2: 'نؤمن أن الوصول إلى الحلول الرقمية أصبح أكثر مرونة وابتكاراً، وأن الأفكار الجيدة يمكن تحويلها إلى منتجات حقيقية باستخدام الأدوات المناسبة والتخطيط الجيد والعمل المستمر.',
      transparencyTitle: 'ملف الاستوديو بشفافية',
      transparencyItems: [
        {
          label: 'الخبرة العملية',
          value: 'أقل من سنة — نمو وتعلّم مستمر عبر التطبيق الفعلي',
        },
        {
          label: 'نموذج الإنتاج',
          value: 'استوديو مستقل يعتمد على AI-Assisted Development (~85%)',
        },
        {
          label: 'دور المالك والإدارة',
          value: 'تحديد الأفكار، التخطيط، توجيه الذكاء الاصطناعي، الدمج، المراجعة والاختبار',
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
