import type { LangCode } from '../data/studioStore';

export const COPY = {
  en: {
    brandName: 'Ramez Pro',
    brandDomain: 'ramez.pro',
    brandSpecialty: 'AI-Powered Digital Solutions & Software Studio',
    brandBadge: 'AI-ASSISTED DIGITAL STUDIO',
    nav: {
      home: 'Home',
      services: 'Services',
      projects: 'Projects',
      workflow: 'Process',
      ai: 'AI Engine',
      about: 'About',
      contact: 'Contact',
      dashboard: 'Studio Panel',
    },
    entrance: {
      eyebrow: 'RAMEZ PRO · RAMEZ MEDIA',
      title: 'Immersive AI-Powered Digital Studio',
      subtitle:
        'Enter an interactive 3D studio built with glassmorphism, spatial motion, and AI-assisted craftsmanship.',
      enterWithAudio: 'Enter Experience',
      enterSilent: 'Continue Without Audio',
      loading: 'Initializing 3D Spatial Core',
    },
    hero: {
      eyebrow: 'RAMEZ PRO · RAMEZ MEDIA',
      brandLine: 'Ramez Pro',
      headlineMain: 'We Build Intelligent Digital Experiences.',
      headlineSub: 'نحوّل الأفكار إلى تجارب رقمية استثنائية.',
      description:
        'A modern digital studio harnessing AI-assisted development and modern technologies to transform ideas into complete websites, mobile apps, and digital systems.',
      ctaPrimary: 'Explore Our Work',
      ctaSecondary: 'Start Your Project',
      scrollHint: 'Scroll to navigate the 3D field',
      pointerHint: 'Move cursor to shift lighting & glass',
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
        'Only real, verified projects managed by Ramez Pro appear here — no placeholder work or fabricated metrics.',
      manageBtn: 'Manage Projects',
      emptyBadge: 'REAL PORTFOLIO ARCHIVE',
      emptyTitle: 'Ready for Verified Studio Projects',
      emptyDesc:
        'Ramez Pro strictly showcases authentic builds provided by the studio owner — never invented mockups or fake client claims. Add your first real project from the Studio Panel or commission a new build today.',
      emptyPrimary: 'Add Real Project in Studio Panel',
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
        'Honest indicators reflecting how the studio operates today. Every metric is editable directly from the Studio Control Panel.',
      editBtn: 'Customize Metrics',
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
        'Share your idea or system requirements. Every inquiry goes straight into the Studio Inbox and can be sent immediately via WhatsApp or Email.',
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
        submittedTitle: 'Request Saved & Ready!',
        submittedDesc:
          'Your project inquiry has been recorded in the Ramez Pro Studio Inbox. Choose how you would like to send it immediately:',
        sendWhatsapp: 'Send via WhatsApp',
        sendEmail: 'Send via Email App',
        newRequest: 'Submit Another Request',
        errorRequired: 'Please complete your name, valid email, phone, and project description.',
      },
      directEmail: 'Direct Email',
      whatsappLabel: 'WhatsApp Studio Line',
      whatsappNotSet: 'Configure number in Studio Panel',
      copy: 'Copy',
      copied: 'Copied',
    },
    footer: {
      rights: 'Ramez Pro — AI-Powered Digital Solutions & Software Studio',
      builtWith: 'Built with Three.js, React & AI-Assisted Craft',
      openPanel: 'Studio Control Panel',
    },
  },
  ar: {
    brandName: 'Ramez Pro',
    brandDomain: 'ramez.pro',
    brandSpecialty: 'حلول رقمية واستوديو برمجيات مدعوم بالذكاء الاصطناعي',
    brandBadge: 'استوديو رقمي مدعوم بالذكاء الاصطناعي',
    nav: {
      home: 'الرئيسية',
      services: 'الخدمات',
      projects: 'المشاريع',
      workflow: 'المنهجية',
      ai: 'الذكاء الاصطناعي',
      about: 'عنّا',
      contact: 'تواصل معنا',
      dashboard: 'لوحة التحكم',
    },
    entrance: {
      eyebrow: 'RAMEZ PRO · RAMEZ MEDIA',
      title: 'استوديو رقمي تفاعلي مدعوم بالذكاء الاصطناعي',
      subtitle:
        'ادخل إلى تجربة ثلاثية الأبعاد تجمع بين الزجاج المستقبلي، الحركة السينمائية، والتطوير المدعوم بالذكاء الاصطناعي.',
      enterWithAudio: 'Enter Experience — ادخل التجربة',
      enterSilent: 'الدخول بدون صوت',
      loading: 'جارٍ تهيئة المشهد ثلاثي الأبعاد',
    },
    hero: {
      eyebrow: 'RAMEZ PRO · RAMEZ MEDIA',
      brandLine: 'Ramez Pro',
      headlineMain: 'نحوّل الأفكار إلى تجارب رقمية استثنائية.',
      headlineSub: 'We Build Intelligent Digital Experiences.',
      description:
        'استوديو رقمي يوظّف قوة الذكاء الاصطناعي والتقنيات الحديثة لتحويل الأفكار إلى مواقع إلكترونية وتطبيقات وأنظمة رقمية متكاملة.',
      ctaPrimary: 'اكتشف أعمالنا',
      ctaSecondary: 'ابدأ مشروعك',
      scrollHint: 'مرّر للأسفل لاستكشاف التجربة ثلاثية الأبعاد',
      pointerHint: 'حرّك الماوس لتوجيه الإضاءة والانعكاسات الزجاجية',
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
        'نعرض هنا المشاريع الحقيقية التي يضيفها مالك الاستوديو فقط، دون أي أعمال مختلقة أو بيانات وهمية.',
      manageBtn: 'إدارة المشاريع',
      emptyBadge: 'أرشيف الأعمال الحقيقية',
      emptyTitle: 'المساحة جاهزة لاستقبال المشاريع الحقيقية',
      emptyDesc:
        'يلتزم Ramez Pro بالشفافية الكاملة وعدم عرض مشاريع أو صور وهمية كأعمال حقيقية. يمكنك إضافة مشاريعك الفعلية مباشرة من لوحة تحكم الاستوديو أو بدء مشروعك الأول معنا الآن.',
      emptyPrimary: 'إضافة مشروع حقيقي من لوحة التحكم',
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
        'مؤشرات وصفية وحقيقية قابلة للتعديل والإظهار أو الإخفاء بالكامل من لوحة تحكم الموقع، دون أي أرقام مبالغ فيها.',
      editBtn: 'تعديل الإحصائيات',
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
        'أرسل تفاصيل مشروعك عبر النموذج التالي. يتم حفظ الطلب في لوحة تحكم الاستوديو ويمكنك إرساله فوراً عبر واتساب أو البريد الإلكتروني.',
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
        submittedTitle: 'تم تجهيز وحفظ طلبك بنجاح!',
        submittedDesc:
          'تم حفظ تفاصيل الطلب في صندوق الوارد داخل لوحة الاستوديو. اختر وسيلة الإرسال المباشر الآن:',
        sendWhatsapp: 'إرسال عبر WhatsApp',
        sendEmail: 'إرسال عبر البريد الإلكتروني',
        newRequest: 'إرسال طلب جديد',
        errorRequired: 'يرجى إدخال الاسم، البريد الإلكتروني الصحيح، رقم الهاتف، ووصف المشروع.',
      },
      directEmail: 'البريد المباشر',
      whatsappLabel: 'تواصل عبر WhatsApp',
      whatsappNotSet: 'أضف رقم واتساب من لوحة التحكم',
      copy: 'نسخ',
      copied: 'تم النسخ',
    },
    footer: {
      rights: 'Ramez Pro — استوديو الحلول الرقمية والبرمجيات المدعوم بالذكاء الاصطناعي',
      builtWith: 'مبني بـ Three.js و React وتطوير مدعوم بالذكاء الاصطناعي',
      openPanel: 'لوحة تحكم الاستوديو',
    },
  },
} as const;

export function getCopy(lang: LangCode) {
  return COPY[lang];
}
