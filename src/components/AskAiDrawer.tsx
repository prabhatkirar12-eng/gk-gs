import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  BookOpen,
  GitBranch,
  HelpCircle,
  Lightbulb,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { LectureDeck, LectureSlide } from '../types/lecture';

export interface AskAiSlideContext {
  lectureNumber: number;
  hindiTitle: string;
  subject: string;
  hindiSubject: string;
  slideNumber: number;
  topic: string;
  title: string;
  subtitle?: string;
  points?: string[];
  keyHighlight?: string;
  examTip?: string;
}

export type AskAiMode = 'explain' | 'connect' | 'mcq' | 'trick' | 'custom';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface AskAiDrawerProps {
  open: boolean;
  onClose: () => void;
  slideContext: AskAiSlideContext | null;
  presetQuestion?: string | null;
  onConsumePreset?: () => void;
}

export function buildSlideContext(
  deck: LectureDeck | null,
  slide: LectureSlide | null
): AskAiSlideContext | null {
  if (!deck || !slide) return null;
  return {
    lectureNumber: deck.lectureNumber,
    hindiTitle: deck.hindiTitle,
    subject: deck.subject,
    hindiSubject: deck.hindiSubject,
    slideNumber: slide.slideNumber,
    topic: slide.topic,
    title: slide.title,
    subtitle: slide.subtitle,
    points: slide.points,
    keyHighlight: slide.keyHighlight,
    examTip: slide.examTip,
  };
}

const QUICK_PROMPTS: {
  mode: AskAiMode;
  labelHindi: string;
  questionText: string;
  contextualQuestionText: string;
  icon: typeof BookOpen;
}[] = [
  {
    mode: 'explain',
    labelHindi: 'आसान बोलचाल हिंदी में समझाएँ',
    questionText:
      'SSC और RRB NTPC के लिए किसी ज़रूरी GK/GS टॉपिक को एकदम आसान बोलचाल की हिंदी में समझाएँ।',
    contextualQuestionText:
      'इस स्लाइड की बातें एकदम आसान बोलचाल की हिंदी में उदाहरण के साथ समझाएँ।',
    icon: BookOpen,
  },
  {
    mode: 'connect',
    labelHindi: 'दूसरे टॉपिक से जुड़ाव',
    questionText: 'इतिहास, भूगोल और संविधान के मुख्य टॉपिक आपस में कैसे जुड़े हैं?',
    contextualQuestionText:
      'यह स्लाइड दूसरे विषयों और पेपर के सवालों से कैसे जुड़ती है?',
    icon: GitBranch,
  },
  {
    mode: 'mcq',
    labelHindi: '5-विकल्प पोस्टमार्टम सवाल',
    questionText:
      'RRB NTPC स्तर का 1 पोस्टमार्टम स्टाइल PYQ दें जिसमें 1 सही और बाकी 4 विकल्प किससे जुड़े हैं यह भी लिखा हो।',
    contextualQuestionText:
      'इस स्लाइड पर 5 विकल्पों वाला 1 पोस्टमार्टम PYQ बनाएँ और सभी 5 विकल्प समझाएँ।',
    icon: HelpCircle,
  },
  {
    mode: 'trick',
    labelHindi: 'याद करने की आसान ट्रिक',
    questionText: 'नदियाँ, अनुच्छेद या युद्ध याद रखने की मज़ेदार हिंदी ट्रिक बताएँ।',
    contextualQuestionText: 'इस स्लाइड के तथ्य याद रखने की आसान ट्रिक बताएँ।',
    icon: Lightbulb,
  },
];

export function AskAiDrawer({
  open,
  onClose,
  slideContext,
  presetQuestion,
  onConsumePreset,
}: AskAiDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<{
    text: string;
    mode: AskAiMode;
  } | null>(null);
  const [attachSlideContext, setAttachSlideContext] = useState(true);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
    }
  }, [open]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  const sendPrompt = async (
    textToSend: string,
    mode: AskAiMode = 'custom',
    isRetry = false
  ) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const pairedHistory: { role: 'user' | 'model'; text: string }[] = [];
    for (const m of messagesRef.current) {
      if (pairedHistory.length === 0) {
        if (m.role === 'user') pairedHistory.push({ role: m.role, text: m.text });
      } else {
        const prev = pairedHistory[pairedHistory.length - 1];
        if (prev.role !== m.role) pairedHistory.push({ role: m.role, text: m.text });
      }
    }
    if (pairedHistory.length > 0 && pairedHistory[pairedHistory.length - 1].role === 'user') {
      pairedHistory.pop();
    }

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    }
    setErrorMsg(null);
    setLastFailedPrompt(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMsg(
        'आप अभी ऑफ़लाइन हैं — AI शिक्षक के लिए इंटरनेट ज़रूरी है, लेकिन आपके सेव किए गए 34 लेक्चर और PYQ बिना इंटरनेट काम कर रहे हैं।'
      );
      setLastFailedPrompt({ text: trimmed, mode });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          mode,
          history: pairedHistory.slice(-8),
          slideContext: attachSlideContext && slideContext ? slideContext : undefined,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        answer?: string;
        error?: string;
      };

      if (!res.ok || !payload.answer) {
        throw new Error(payload.error || 'AI से जवाब मिलने में दिक्कत आई।');
      }

      const aiMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: payload.answer,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'AI अनुरोध असफल रहा। कृपया फिर से कोशिश करें।';
      setErrorMsg(msg);
      setLastFailedPrompt({ text: trimmed, mode });
    } finally {
      setLoading(false);
    }
  };

  const sendPromptRef = useRef(sendPrompt);
  useEffect(() => {
    sendPromptRef.current = sendPrompt;
  });

  useEffect(() => {
    if (open && presetQuestion && presetQuestion.trim()) {
      const q = presetQuestion.trim();
      onConsumePreset?.();
      void sendPromptRef.current(q, 'explain');
    }
  }, [open, presetQuestion, onConsumePreset]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#25151E]/45 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="AI हिंदी शिक्षक"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            className="w-full max-w-xl bg-[#F8F3F5] h-full flex flex-col shadow-2xl border-l border-[#E6CFD7]"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-[#E6CFD7] flex items-start justify-between gap-4 shrink-0">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <motion.span
                    whileHover={{ rotate: 12, scale: 1.08 }}
                    className="w-8 h-8 rounded-xl clay-btn-primary inline-flex items-center justify-center shrink-0"
                  >
                    <Sparkles className="w-4 h-4 text-[#25151E]" />
                  </motion.span>
                  <h2 className="font-hindi text-lg sm:text-xl font-extrabold text-[#25151E]">
                    AI शिक्षक · आसान हिंदी मदद
                  </h2>
                </div>
                <p className="font-hindi text-xs text-[#513342]">
                  कोई भी स्लाइड, मुश्किल शब्द या PYQ एकदम सरल बोलचाल की हिंदी में समझें
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {messages.length > 0 && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => {
                      setMessages([]);
                      setErrorMsg(null);
                      setLastFailedPrompt(null);
                    }}
                    title="चैट साफ़ करें"
                    aria-label="चैट साफ़ करें"
                    className="clay-btn-soft p-2 text-[#513342] hover:text-[#25151E] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={onClose}
                  aria-label="बंद करें"
                  className="clay-btn-soft p-2 text-[#25151E] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Active Slide Context Bar */}
            {slideContext && (
              <div className="px-5 sm:px-6 pt-3 pb-2 shrink-0">
                <div className="clay-inset px-4 py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-hindi text-[11px] font-bold text-[#C82962] font-mono-num">
                      लेक्चर {String(slideContext.lectureNumber).padStart(2, '0')} · स्लाइड{' '}
                      {slideContext.slideNumber}
                    </p>
                    <p className="font-hindi text-xs font-bold text-[#25151E] truncate">
                      {slideContext.title}
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setAttachSlideContext((v) => !v)}
                    className={`px-3 py-1.5 font-hindi text-[11px] font-bold shrink-0 cursor-pointer transition-colors ${
                      attachSlideContext ? 'clay-btn-primary' : 'clay-btn-soft text-[#513342]'
                    }`}
                  >
                    {attachSlideContext ? 'स्लाइड जुड़ी है' : 'स्लाइड जोड़ें'}
                  </motion.button>
                </div>
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
              {messages.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  className="clay-card p-5 space-y-4"
                >
                  <p className="font-hindi text-sm font-bold text-[#25151E]">
                    नीचे किसी बटन पर क्लिक करें या अपना सवाल पूछें:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {QUICK_PROMPTS.map((qp, idx) => {
                      const Icon = qp.icon;
                      const text =
                        slideContext && attachSlideContext
                          ? qp.contextualQuestionText
                          : qp.questionText;
                      return (
                        <motion.button
                          key={qp.mode}
                          type="button"
                          disabled={loading}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.24, delay: idx * 0.05 }}
                          whileHover={{ y: -2, scale: 1.015 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => void sendPrompt(text, qp.mode)}
                          className="clay-btn-soft px-3.5 py-2.5 text-left font-hindi text-xs font-bold text-[#25151E] flex items-center gap-2 cursor-pointer"
                        >
                          <Icon className="w-4 h-4 text-[#C82962] shrink-0" />
                          <span>{qp.labelHindi}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className={
                      msg.role === 'user'
                        ? 'ml-8 clay-btn-primary px-4 py-3 text-[#25151E]'
                        : 'mr-4 clay-card px-4 py-3.5 text-[#25151E]'
                    }
                  >
                    <p className="font-hindi text-[10px] font-extrabold text-[#C82962] mb-1">
                      {msg.role === 'user' ? 'आपका सवाल' : 'AI शिक्षक'}
                    </p>
                    <div className="font-hindi text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {msg.text}
                    </div>
                  </motion.div>
                ))
              )}

              <AnimatePresence>
                {loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    className="mr-4 clay-card px-4 py-3.5 flex items-center gap-3"
                  >
                    <motion.span
                      animate={{ rotate: [0, 180, 360] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                      className="inline-flex shrink-0"
                    >
                      <Sparkles className="w-4 h-4 text-[#C82962]" />
                    </motion.span>
                    <span className="font-hindi text-xs font-semibold text-[#513342]">
                      आसान हिंदी में जवाब तैयार हो रहा है...
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="rounded-2xl border border-[#E8C59B] bg-[#FFF5E8] p-3.5 flex items-center justify-between gap-3 text-xs text-[#25151E]"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <AlertCircle className="w-4 h-4 text-[#9A4A0D] shrink-0 mt-0.5" />
                      <span className="font-hindi">{errorMsg}</span>
                    </div>
                    {lastFailedPrompt && (
                      <motion.button
                        type="button"
                        disabled={loading}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          void sendPrompt(lastFailedPrompt.text, lastFailedPrompt.mode, true)
                        }
                        className="clay-btn-soft px-3 py-1.5 font-hindi text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        दोबारा भेजें
                      </motion.button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={listEndRef} />
            </div>

            {/* Quick Chips Strip when chat has started */}
            {messages.length > 0 && (
              <div className="px-5 sm:px-6 py-2 border-t border-[#E6CFD7]/70 flex items-center gap-2 overflow-x-auto shrink-0">
                {QUICK_PROMPTS.map((qp) => {
                  const text =
                    slideContext && attachSlideContext
                      ? qp.contextualQuestionText
                      : qp.questionText;
                  return (
                    <motion.button
                      key={qp.mode}
                      type="button"
                      disabled={loading}
                      whileHover={{ y: -1, scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => void sendPrompt(text, qp.mode)}
                      className="clay-btn-soft px-3 py-1.5 font-hindi text-[11px] font-bold text-[#25151E] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {qp.labelHindi}
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendPrompt(input, 'custom');
              }}
              className="p-4 sm:p-5 border-t border-[#E6CFD7] bg-[#F8F3F5] flex items-end gap-3 shrink-0"
            >
              <textarea
                ref={inputRef}
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendPrompt(input, 'custom');
                  }
                }}
                placeholder="अपना सवाल आसान हिंदी में लिखें... (Enter दबाएँ)"
                aria-label="AI शिक्षक सवाल बॉक्स"
                className="flex-1 clay-inset px-4 py-2.5 font-hindi text-sm text-[#25151E] placeholder:text-[#6E4A5C] resize-none focus:outline-2 focus:outline-[#C82962]"
              />
              <motion.button
                type="submit"
                disabled={loading || !input.trim()}
                whileHover={loading || !input.trim() ? undefined : { scale: 1.04, y: -1 }}
                whileTap={loading || !input.trim() ? undefined : { scale: 0.95 }}
                className="clay-btn-primary px-4 py-3 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                पूछें
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
