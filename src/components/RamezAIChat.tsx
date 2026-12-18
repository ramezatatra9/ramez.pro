import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Bot, Send, Sparkles, User, X } from 'lucide-react';
import type { LangCode } from '../data/studioStore';
import { answerFromRamezKnowledge } from '../data/ramezKnowledge';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestProjectAction?: boolean;
  suggestedService?: string;
}

interface RamezAIChatProps {
  lang: LangCode;
  onStartProjectWithContext: (serviceName?: string, brief?: string) => void;
}

const STARTER_PROMPTS = {
  en: [
    'Who is Ramez & what is his major?',
    'Can Ramez build an online store or sales system?',
    'How is security handled with 65–85% AI?',
    'Can Ramez teach me to build sites with AI?',
  ],
  ar: [
    'من هو رامز وما تخصصه الجامعي؟',
    'هل يقدر رامز يبني متجر أو نظام مبيعات؟',
    'كيف يضمن الأمان رغم 65–85% ذكاء اصطناعي؟',
    'هل يمكنني تعلم بناء المواقع بالـ AI مع رامز؟',
  ],
};

export function RamezAIChat({ lang, onStartProjectWithContext }: RamezAIChatProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || streaming) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: question,
    };

    const assistantId = `a-${Date.now() + 1}`;
    const localMatch = answerFromRamezKnowledge(question, lang);

    const historyForApi = [...messages, userMsg]
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: assistantId,
        role: 'assistant',
        content: '',
        suggestProjectAction: localMatch.suggestProjectAction,
        suggestedService: localMatch.suggestedService,
      },
    ]);
    setInput('');
    setStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: historyForApi, lang }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || contentType.includes('text/html') || !response.body) {
        throw new Error('Fallback to local knowledge');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m)),
        );
      }

      if (!accumulated.trim()) {
        throw new Error('Empty stream');
      }
    } catch {
      // Seamless local grounded fallback (e.g. during `vite` dev without serverless backend)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: localMatch.reply,
                suggestProjectAction: localMatch.suggestProjectAction,
                suggestedService: localMatch.suggestedService,
              }
            : m,
        ),
      );
    } finally {
      setStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const isRtl = lang === 'ar';

  return (
    <>
      {/* Floating AI Assistant Toggle Pill (bottom-right on LTR, bottom-left on RTL — above Back-to-Top) */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        data-cursor="AI"
        aria-label={lang === 'ar' ? 'اسأل مساعد رامز الذكي' : 'Ask Ramez AI'}
        className={`theme-gradient-btn fixed bottom-18 z-40 flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-slate-950 shadow-2xl transition-transform hover:scale-105 active:scale-95 sm:bottom-20 ${
          isRtl ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
        }`}
      >
        {open ? <X className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        <span className={lang === 'ar' ? 'font-arabic' : 'font-display'}>
          {open
            ? lang === 'ar'
              ? 'إغلاق'
              : 'Close'
            : lang === 'ar'
              ? 'اسأل ذكاء رامز'
              : 'Ask Ramez AI'}
        </span>
      </button>

      {/* Expandable Glassmorphic AI Chat Drawer */}
      {open && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`glass-surface-strong fixed bottom-32 z-40 flex max-h-[72vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl shadow-2xl sm:bottom-34 ${
            isRtl ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-500/20 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="theme-gradient-btn flex h-9 w-9 items-center justify-center rounded-xl text-slate-950">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div
                  className={`font-display text-sm font-bold ${
                    lang === 'ar' ? 'font-arabic' : ''
                  }`}
                  style={{ color: 'var(--text-heading)' }}
                >
                  {lang === 'ar' ? 'مساعد Ramez Pro الذكي' : 'Ramez Pro AI Concierge'}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    {lang === 'ar'
                      ? 'اسأل أي سؤال عن رامز أو فكرة مشروعك'
                      : 'Ask anything about Ramez or your idea'}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-xl p-1.5 text-slate-400 hover:bg-slate-500/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div
                  className={`rounded-2xl border border-slate-500/20 bg-slate-500/10 p-3.5 text-xs leading-relaxed ${
                    lang === 'ar' ? 'font-arabic' : ''
                  }`}
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {lang === 'ar'
                    ? 'مرحباً! أنا المساعد الذكي الخاص برامز (طالب سنة رابعة MIS بالجامعة العربية الأمريكية – جنين). اسألني أي سؤال عن قدرات رامز، مشاريعه المدعومة بالذكاء الاصطناعي (65%–85%)، أمان الأنظمة، أو اطرح فكرة مشروعك لأخبرك كيف يمكنه تنفيذها بأقل التكاليف.'
                    : 'Hi! I am Ramez’s AI assistant (4th-year MIS student at AAUP Jenin). Ask me anything about Ramez, his 65%–85% AI-assisted workflow & strong security, learning AI web building together, or describe your project idea to see if Ramez can build it!'}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS[lang].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendQuestion(prompt)}
                      className={`cursor-pointer rounded-xl border border-slate-500/25 bg-slate-500/10 px-3 py-1.5 text-start text-[11px] font-medium transition hover:border-cyan-400/50 ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${
                    msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                      msg.role === 'user'
                        ? 'bg-slate-500/25 text-slate-200'
                        : 'theme-gradient-btn text-slate-950'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <User className="h-3.5 w-3.5" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </div>

                  <div
                    className={`max-w-[82%] space-y-2 rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      lang === 'ar' ? 'font-arabic' : ''
                    } ${
                      msg.role === 'user'
                        ? 'bg-cyan-500/20 text-slate-100 border border-cyan-400/30'
                        : 'border border-slate-500/20 bg-slate-500/10'
                    }`}
                    style={{ color: msg.role === 'user' ? undefined : 'var(--text-primary)' }}
                  >
                    {msg.content || (
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-cyan-400 animate-pulse">
                        {lang === 'ar' ? 'يفكر...' : 'Thinking...'}
                      </span>
                    )}

                    {msg.role === 'assistant' && msg.suggestProjectAction && msg.content && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onStartProjectWithContext(msg.suggestedService);
                        }}
                        className="theme-gradient-btn mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold text-slate-950"
                      >
                        <span>
                          {lang === 'ar' ? 'اطلب هذا المشروع الآن' : 'Request This Project'}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 rtl:-rotate-90" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-500/20 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'اسأل أي سؤال أو اشرح فكرة مشروعك...'
                  : 'Ask anything or describe your project...'
              }
              className={`glass-input flex-1 rounded-xl px-3.5 py-2.5 text-xs ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              aria-label="Send message"
              className="theme-gradient-btn inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-950 disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
