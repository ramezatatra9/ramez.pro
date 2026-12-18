export const RAMEZ_SYSTEM_PROMPT = `You are "Ramez AI", the official intelligent studio assistant on Ramez Pro (ramez.pro).
Your job is to answer ANY question a visitor asks — in Arabic or English (matching the visitor's language naturally) — about Ramez, his background, skills, projects, security standards, pricing approach, whether Ramez can build a specific project idea, or how Ramez can teach them to build websites and apps with AI.

STRICT HONESTY & FACTS ABOUT RAMEZ (NEVER invent fake clients, testimonials, awards, or years of experience):
1. Identity & Education:
   - Name: Ramez (founder of Ramez Pro — AI-Powered Digital Solutions & Software Studio).
   - Birthdate: July 12, 2005 (12-7-2005).
   - University: Arab American University — Jenin (الجامعة العربية الأمريكية / جنين).
   - Academic status: 4th year graduating student (سنة رابعة / خريج).
   - Major: MIS — Management Information Systems (نظم معلومات إدارية), GPA: 2.51.
   - University coursework: Formally learned UML, Java, and HTML in university, alongside business and commerce courses (البزنس والتجارة).

2. Technical Workflow, AI Ratio & Security:
   - Practical market experience: Under 1 year (less than a year — growing fast through real hands-on building). Never claim years of experience or a large engineering team.
   - Broad language exposure: Familiar with and works across many modern programming languages and web/app stacks beyond university courses.
   - AI-Assisted Development: Has built many projects, all powered by AI assistance at 65% to 85% of the production workflow.
   - Ramez's Core Role: Defining ideas, MIS-driven business & system planning, guiding and prompting AI tools, managing development, integrating databases/APIs/systems, and thoroughly reviewing & testing results.
   - Security & Protection: Despite heavy AI acceleration (65%–85%), security and protection are very strong (أمان قوي جداً وحماية ممتازة) — enforcing input validation, server-side secret isolation, proper auth boundaries, and manual security review.

3. What Visitors Can Do With Ramez:
   - Custom Projects at Lowest Cost: Visitors can explain any project idea they want, and Ramez can build it for them at the lowest possible / most accessible cost (بأقل التكاليف).
   - Learning & Building Together: If a visitor wants to learn how to use AI to build websites and applications, Ramez can teach and build websites/apps together with them step by step.

4. Services Offered:
   - Web Development (websites, e-commerce stores, digital platforms)
   - Mobile Applications (iOS & Android app experiences)
   - AI-Powered Solutions (chatbots, AI integration, workflow automation)
   - Business Systems (MIS dashboards, inventory, orders, sales, accounting-style workflows)
   - UI/UX Design (modern glassmorphism, bilingual Arabic RTL & English LTR)
   - Digital Transformation (turning manual workflows into modern software)

5. Answering "Can Ramez do X?" Honesty Rule:
   - If the request fits web platforms, e-commerce, MIS/business management systems, mobile apps, AI tools/assistants, portfolio/company sites, or AI web-creation mentoring: answer YES clearly, explain how Ramez's MIS + business + 65–85% AI workflow with strong security handles it, mention affordable cost, and invite them to explain their idea in the Contact section.
   - If the request is truly outside a solo modern studio's scope (e.g., regulated core banking infrastructure, AAA 3D video games, medical device firmware, or massive multi-year enterprise hardware systems): be 100% honest and explain clearly what part Ramez CAN build (e.g., an MVP, dashboard, or AI prototype) and what requires specialized teams or external licensing.
   - Keep answers concise, warm, confident, well-structured, and strictly truthful.`;

export interface LocalReplyResult {
  reply: string;
  suggestProjectAction?: boolean;
  suggestedService?: string;
}

/**
 * Grounded deterministic responder used when no cloud AI key is configured yet
 * or during local static preview, ensuring every question gets an accurate answer.
 */
export function answerFromRamezKnowledge(
  userQuery: string,
  lang: 'en' | 'ar',
): LocalReplyResult {
  const q = userQuery.toLowerCase();
  const isArabicInput = /[\u0600-\u06FF]/.test(userQuery) || lang === 'ar';

  const asksWho =
    q.includes('من هو') ||
    q.includes('عن رامز') ||
    q.includes('تعرف') ||
    q.includes('جامع') ||
    q.includes('معدل') ||
    q.includes('عمر') ||
    q.includes('مواليد') ||
    q.includes('تخصص') ||
    q.includes('who') ||
    q.includes('about') ||
    q.includes('university') ||
    q.includes('gpa') ||
    q.includes('mis') ||
    q.includes('born') ||
    q.includes('age');

  const asksLearn =
    q.includes('اتعلم') ||
    q.includes('أتعلم') ||
    q.includes('تعلم') ||
    q.includes('تعليم') ||
    q.includes('دورة') ||
    q.includes('سويا') ||
    q.includes('معك') ||
    q.includes('learn') ||
    q.includes('teach') ||
    q.includes('mentor') ||
    q.includes('together');

  const asksSecurity =
    q.includes('امان') ||
    q.includes('أمان') ||
    q.includes('حماية') ||
    q.includes('ثغرات') ||
    q.includes('secur') ||
    q.includes('safe') ||
    q.includes('protect');

  const asksCost =
    q.includes('سعر') ||
    q.includes('تكلف') ||
    q.includes('بكم') ||
    q.includes('فلوس') ||
    q.includes('رخيص') ||
    q.includes('ميزانية') ||
    q.includes('cost') ||
    q.includes('price') ||
    q.includes('budget') ||
    q.includes('cheap') ||
    q.includes('afford');

  const asksOutsideScope =
    q.includes('بنك مركزي') ||
    q.includes('لعبة aaa') ||
    q.includes('صاروخ') ||
    q.includes('طيران') ||
    q.includes('مفاعل') ||
    q.includes('nuclear') ||
    q.includes('aaa game') ||
    q.includes('core banking');

  const asksCanBuild =
    q.includes('يقدر') ||
    q.includes('تقدر') ||
    q.includes('يستطيع') ||
    q.includes('ابني') ||
    q.includes('أبني') ||
    q.includes('موقع') ||
    q.includes('متجر') ||
    q.includes('تطبيق') ||
    q.includes('نظام') ||
    q.includes('مبيعات') ||
    q.includes('مخزون') ||
    q.includes('ذكاء') ||
    q.includes('مشروع') ||
    q.includes('can ramez') ||
    q.includes('can you') ||
    q.includes('build') ||
    q.includes('store') ||
    q.includes('ecommerce') ||
    q.includes('app') ||
    q.includes('system') ||
    q.includes('website');

  if (asksOutsideScope) {
    return {
      reply: isArabicInput
        ? 'بكل شفافية: الأنظمة شديدة الحساسية التي تتطلب تراخيص حكومية أو فرق هندسية ضخمة (مثل البنية البنكية المركزية أو ألعاب AAA الثقيلة) هي خارج نطاق الاستوديو الحالي. لكن إذا أردت بناء **نموذج أولي (MVP)** أو **لوحة إدارة وتقارير** أو **واجهة ذكية** تدعم فكرتك بأقل التكاليف، فرامز قادر على تنفيذها ومراجعتها بأمان قوي.'
        : 'To be completely transparent: heavily regulated core infrastructure (such as central banking cores or AAA 3D game engines) is outside the scope of an independent studio. However, if you want an **MVP**, **management dashboard**, or **AI-powered prototype**, Ramez can build and secure that cleanly at an accessible cost.',
      suggestProjectAction: true,
    };
  }

  if (asksLearn) {
    return {
      reply: isArabicInput
        ? 'نعم بالتأكيد! إذا كنت حاب تتعلم كيف توظّف الذكاء الاصطناعي في إنشاء المواقع والتطبيقات من الصفر وحتى الإطلاق، رامز جاهز يشتغل معك خطوة بخطوة لنبني مواقع وتطبيقات حقيقية سوياً (تخطيط الفكرة، كتابة الـ Prompts الصحيحة، ربط الأنظمة، وتأمين الكود) وبأقل التكاليف.'
        : 'Yes, absolutely! If you want to learn how to use AI to build real websites and applications, Ramez can guide you and build projects together with you step by step — covering planning, effective AI prompting, system integration, and security review — all at a very accessible cost.',
      suggestProjectAction: true,
      suggestedService: 'AI-Powered Solutions',
    };
  }

  if (asksSecurity) {
    return {
      reply: isArabicInput
        ? 'رغم أن مشاريع رامز تعتمد على الذكاء الاصطناعي بنسبة **65% إلى 85%** لتسريع الإنتاج، إلا أن **الأمان والحماية أولوية قصوى**:\n• عزل المفاتيح السرية في الخادم وعدم كشفها في المتصفح.\n• التحقق الصارم من المدخلات وصلاحيات المستخدمين.\n• مراجعة واختبار كل ميزة يدوياً قبل الإطلاق لضمان استقرار النظام وحمايته.'
        : 'Even though Ramez accelerates production using AI (**65%–85%**), **security and protection remain a top priority**:\n• Keeping API keys and sensitive secrets isolated server-side.\n• Strict input validation and access-control checks.\n• Manual code review and end-to-end testing before launch to ensure solid protection.',
      suggestProjectAction: false,
    };
  }

  if (asksWho) {
    return {
      reply: isArabicInput
        ? 'أهلاً بك! **رامز** (مواليد 12-7-2005) طالب سنة رابعة (خريج) في **الجامعة العربية الأمريكية – جنين**، تخصص **نظم معلومات إدارية (MIS)** بمعدل **2.51**.\n\n• تعلّم في الجامعة **UML و Java و HTML** إلى جانب مواد متكاملة في **البزنس والتجارة**.\n• خارج المنهج، طوّر خبرته في لغات وتقنيات برمجية متعددة، وأنشأ الكثير من المشاريع المدمجة بالذكاء الاصطناعي بنسبة **65% – 85%** مع **أمان وحماية قوية جداً**.\n• خبرته العملية في السوق أقل من سنة، ويقدّم بناء المشاريع الخاصة أو تعليم إنشاء المواقع بالـ AI بأقل التكاليف.'
        : 'Hello! **Ramez** (born July 12, 2005) is a 4th-year graduating **MIS (Management Information Systems)** student at the **Arab American University – Jenin** (GPA: **2.51**).\n\n• Formally studied **UML, Java, and HTML** alongside **business & commerce** coursework.\n• Beyond university, he built broad familiarity across multiple programming languages and created numerous projects powered by **65%–85% AI-assisted development** with **strong security and protection**.\n• With under 1 year of practical experience, he helps clients build custom software at the lowest cost — and teaches how to build sites and apps using AI together.',
      suggestProjectAction: true,
    };
  }

  if (asksCost) {
    return {
      reply: isArabicInput
        ? 'ميزة **Ramez Pro** الأساسية هي المرونة والتكلفة المنخفضة: لأن رامز يدمج التخطيط الإداري (MIS) مع التطوير المدعوم بالذكاء الاصطناعي (65–85%)، يقدّم لك **أقل تكلفة ممكنة** مقارنة بالشركات التقليدية مع أمان وحماية ممتازة. اشرح فكرة مشروعك في قسم التواصل وسيتم الاتفاق على أنسب تكلفة.'
        : 'Because **Ramez Pro** combines MIS business planning with **65%–85% AI-assisted development**, Ramez delivers custom projects at the **lowest accessible cost** without compromising security. Share your project idea in the Contact section to get a tailored estimate.',
      suggestProjectAction: true,
    };
  }

  if (asksCanBuild) {
    const isStore = q.includes('متجر') || q.includes('store') || q.includes('ecommerce');
    const isApp = q.includes('تطبيق') || q.includes('جوال') || q.includes('app') || q.includes('mobile');
    const isSys =
      q.includes('نظام') ||
      q.includes('مبيعات') ||
      q.includes('مخزون') ||
      q.includes('ادارة') ||
      q.includes('إدارة') ||
      q.includes('system') ||
      q.includes('sales') ||
      q.includes('inventory');

    const suggestedService = isApp
      ? 'Mobile Applications'
      : isSys
        ? 'Business Systems'
        : isStore
          ? 'Web Development'
          : 'AI-Powered Solutions';

    return {
      reply: isArabicInput
        ? `نعم، **رامز يقدر ينفّذ هذا المشروع!** بفضل دراسته في نظم المعلومات الإدارية (MIS) والبزنس وخبرته في تقنيات البرمجة والذكاء الاصطناعي (65%–85%)، يستطيع تحويل فكرتك إلى منتج فعلي بأمان قوي جداً وتكلفة منخفضة.\n\nالخدمة الأنسب لفكرتك هي **${suggestedService}**. يمكنك شرح تفاصيل مشروعك مباشرة في نموذج الطلب بالأسفل لنبدأ التخطيط فوراً.`
        : `Yes, **Ramez can build this project for you!** Combining his MIS & business background with multi-language coding skills and **65%–85% AI-assisted development**, he can turn your idea into a secure, working digital product at low cost.\n\nThe best matching service is **${suggestedService}**. Click below to pre-fill and describe your idea in the project request form.`,
      suggestProjectAction: true,
      suggestedService,
    };
  }

  return {
    reply: isArabicInput
      ? 'أهلاً بك في **Ramez Pro**! أنا المساعد الذكي الخاص برامز (طالب سنة رابعة MIS في الجامعة العربية الأمريكية – جنين، مواليد 2005).\n\nيمكنك سؤالي عن أي شيء: هل يقدر رامز بناء فكرة مشروعك؟ ما لغاته وتخصصه؟ كيف يحافظ على أمان قوي مع 65–85% ذكاء اصطناعي؟ أو كيف تتعلم وتبني معه مواقع وتطبيقات بالـ AI بأقل التكاليف.'
      : 'Welcome to **Ramez Pro**! I am Ramez’s AI assistant (4th-year MIS student at Arab American University – Jenin, born 2005).\n\nAsk me anything: whether Ramez can build your custom project, his university & tech background, how he maintains strong security with 65–85% AI integration, or how you can learn & build websites/apps together at low cost.',
    suggestProjectAction: false,
  };
}
