import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  BookOpen,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LectureDeck, LectureSlide } from '../types/lecture';
import type { SubjectTheme } from '../utils/subjectTheme';

interface SlideStorytellerBarProps {
  deck: LectureDeck;
  slide: LectureSlide;
  easyHindiMode: boolean;
  theme: SubjectTheme;
}

interface CachedStoryEntry {
  storyScript: string;
  memoryHook: string;
  audioUrl: string | null;
}

function base64ToWavUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function SlideStorytellerBar({
  deck,
  slide,
  easyHindiMode,
  theme,
}: SlideStorytellerBarProps) {
  const cacheKey = `${deck.lectureNumber}-${slide.slideNumber}-${easyHindiMode ? 'easy' : 'raw'}`;
  const cacheRef = useRef<Map<string, CachedStoryEntry>>(new Map());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeRequestKeyRef = useRef<string>('');

  const [status, setStatus] = useState<'idle' | 'scripting' | 'voicing' | 'ready' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [storyScript, setStoryScript] = useState<string>('');
  const [memoryHook, setMemoryHook] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showScript, setShowScript] = useState(true);
  const [webSpeechPlaying, setWebSpeechPlaying] = useState(false);

  // Stop any playing audio cleanly when switching slides
  useEffect(() => {
    activeRequestKeyRef.current = cacheKey;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setWebSpeechPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);

    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setStoryScript(cached.storyScript);
      setMemoryHook(cached.memoryHook);
      setAudioUrl(cached.audioUrl);
      setStatus(cached.audioUrl ? 'ready' : 'idle');
    } else {
      setStoryScript('');
      setMemoryHook('');
      setAudioUrl(null);
      setStatus('idle');
    }
  }, [cacheKey]);

  // Revoke object URLs only on unmount
  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      for (const item of cache.values()) {
        if (item.audioUrl) {
          URL.revokeObjectURL(item.audioUrl);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, audioUrl]);

  const startStoryteller = async () => {
    const requestKey = cacheKey;
    activeRequestKeyRef.current = requestKey;
    setErrorMsg(null);

    const existing = cacheRef.current.get(requestKey);
    if (existing?.audioUrl) {
      setStoryScript(existing.storyScript);
      setMemoryHook(existing.memoryHook);
      setAudioUrl(existing.audioUrl);
      setStatus('ready');
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.playbackRate = playbackRate;
          audioRef.current.play().catch(() => {});
        }
      }, 60);
      return;
    }

    try {
      let nextScript = existing?.storyScript ?? '';
      let nextHook = existing?.memoryHook ?? '';

      if (!nextScript) {
        setStatus('scripting');
        const scriptRes = await fetch('/api/slide-storyteller/script', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slideContext: {
              lectureNumber: deck.lectureNumber,
              hindiTitle: deck.hindiTitle,
              subject: deck.subject,
              hindiSubject: deck.hindiSubject,
              slideNumber: slide.slideNumber,
              topic: slide.topic,
              title: slide.title,
              subtitle: slide.subtitle,
              points: slide.points,
              table: slide.table,
              timeline: slide.timeline,
              personalities: slide.personalities,
              keyHighlight: slide.keyHighlight,
              examTip: slide.examTip,
              pyqs: slide.pyqs,
            },
          }),
        });

        const scriptData = (await scriptRes.json().catch(() => ({}))) as {
          storyScript?: string;
          memoryHook?: string;
          error?: string;
        };

        if (!scriptRes.ok || !scriptData.storyScript) {
          throw new Error(
            scriptData.error || 'कहानी स्क्रिप्ट बनाने में समस्या आई। कृपया पुनः प्रयास करें।'
          );
        }

        if (activeRequestKeyRef.current !== requestKey) return;
        nextScript = scriptData.storyScript;
        nextHook = scriptData.memoryHook ?? '';
        setStoryScript(nextScript);
        setMemoryHook(nextHook);
        setShowScript(true);
        cacheRef.current.set(requestKey, {
          storyScript: nextScript,
          memoryHook: nextHook,
          audioUrl: null,
        });
      }

      setStatus('voicing');
      const audioRes = await fetch('/api/slide-storyteller/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: nextScript }),
      });

      const audioData = (await audioRes.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!audioRes.ok || !audioData.audioBase64) {
        throw new Error(
          audioData.error || 'भारतीय हिंदी महिला आवाज़ ऑडियो तैयार नहीं हो पाया।'
        );
      }

      const wavUrl = base64ToWavUrl(audioData.audioBase64, audioData.mimeType || 'audio/wav');
      if (activeRequestKeyRef.current !== requestKey) {
        URL.revokeObjectURL(wavUrl);
        return;
      }

      cacheRef.current.set(requestKey, {
        storyScript: nextScript,
        memoryHook: nextHook,
        audioUrl: wavUrl,
      });

      setAudioUrl(wavUrl);
      setStatus('ready');
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.playbackRate = playbackRate;
          audioRef.current.play().catch(() => {});
        }
      }, 80);
    } catch (err: unknown) {
      if (activeRequestKeyRef.current !== requestKey) return;
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'AI स्टोरीटेलर चलाने में दिक्कत आई। कृपया दोबारा कोशिश करें।';
      setErrorMsg(msg);
      setStatus('error');
    }
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.playbackRate = playbackRate;
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const handleOfflineWebSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (webSpeechPlaying) {
      synth.cancel();
      setWebSpeechPlaying(false);
      return;
    }

    const partsText = [
      slide.title,
      ...(slide.points ?? []),
      slide.keyHighlight ?? '',
      slide.examTip ?? '',
    ]
      .filter(Boolean)
      .join('। ');

    if (!partsText) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(partsText);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.96;
    utterance.pitch = 1.1;
    const voices = synth.getVoices();
    const hindiFemale =
      voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith('hi') &&
          /(female|woman|lekha|kalpana|swara|heera|google हिन्दी)/i.test(v.name)
      ) ?? voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (hindiFemale) {
      utterance.voice = hindiFemale;
    }
    utterance.onend = () => setWebSpeechPlaying(false);
    utterance.onerror = () => setWebSpeechPlaying(false);
    setWebSpeechPlaying(true);
    synth.speak(utterance);
  };

  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  const isBusy = status === 'scripting' || status === 'voicing';

  return (
    <div
      className="rounded-2xl border p-3.5 sm:p-4 space-y-3"
      style={{
        backgroundColor: theme.softHex,
        borderColor: theme.borderHex,
      }}
    >
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        />
      )}

      {/* Top Row: Storyteller Identity + Primary Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p
            className="font-hindi text-xs font-extrabold inline-flex items-center gap-1.5"
            style={{ color: theme.accentHex }}
          >
            <Headphones className="w-3.5 h-3.5" />
            AI स्टोरीटेलर · भारतीय हिंदी महिला आवाज़
          </p>
          <p className="font-hindi text-xs text-[#513342]">
            इस स्लाइड के सभी बिंदु कहानी के अंदाज़ में आसान हिंदी में सुनें
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {status !== 'ready' ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={startStoryteller}
              className="clay-btn-primary min-h-[40px] px-4 py-2 font-hindi text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-65"
            >
              {isBusy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {status === 'scripting'
                    ? 'कहानी तैयार हो रही है...'
                    : 'महिला आवाज़ बन रही है...'}
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  कहानी सुनें (महिला आवाज़)
                </>
              )}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={togglePlayPause}
                className="clay-btn-primary min-h-[40px] px-4 py-2 font-hindi text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    रोकें
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    सुनें
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (audioRef.current) {
                    audioRef.current.currentTime = 0;
                    audioRef.current.play().catch(() => {});
                  }
                }}
                aria-label="कहानी दोबारा शुरू से सुनें"
                className="clay-btn-soft min-h-[40px] px-3 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                दोबारा
              </button>

              <button
                type="button"
                onClick={() => setShowScript((v) => !v)}
                className="clay-btn-soft min-h-[40px] px-3 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                {showScript ? 'स्क्रिप्ट छिपाएँ' : 'स्क्रिप्ट पढ़ें'}
              </button>
            </div>
          )}

          {isOffline && (
            <button
              type="button"
              onClick={handleOfflineWebSpeech}
              className="clay-btn-soft min-h-[40px] px-3 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {webSpeechPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              {webSpeechPlaying ? 'ऑफ़लाइन आवाज़ रोकें' : 'ऑफ़लाइन पढ़कर सुनाएँ'}
            </button>
          )}
        </div>
      </div>

      {/* Audio Timeline & Speed Controls */}
      {status === 'ready' && audioUrl && (
        <div className="rounded-xl bg-white/85 border border-[#DFC7D0] px-3.5 py-2.5 flex flex-wrap items-center gap-3">
          <span className="font-mono-num text-xs font-bold text-[#513342] whitespace-nowrap">
            {formatSeconds(currentTime)} / {formatSeconds(duration)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, duration || 1)}
            step={0.25}
            value={Math.min(currentTime, Math.max(1, duration || 1))}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (audioRef.current) {
                audioRef.current.currentTime = t;
              }
              setCurrentTime(t);
            }}
            aria-label="कहानी ऑडियो प्रगति"
            className="flex-1 min-w-[120px] accent-[#B82D5B] cursor-pointer"
          />
          <div className="flex items-center gap-1 shrink-0" role="group" aria-label="आवाज़ की गति चुनें">
            {[0.9, 1, 1.25, 1.4].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setPlaybackRate(rate)}
                className={`px-2 py-1 rounded-lg font-mono-num text-[11px] font-bold cursor-pointer transition-colors ${
                  playbackRate === rate
                    ? 'bg-[#25151E] text-white'
                    : 'bg-[#F3E9ED] text-[#513342] hover:bg-[#E8D9E0]'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error State (explicit upstream error + retry) */}
      {status === 'error' && errorMsg && (
        <div className="rounded-xl bg-[#FFF0F2] border border-[#E58D9D] px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
            <p className="font-hindi text-xs sm:text-sm font-medium text-[#7F1D1D]">{errorMsg}</p>
          </div>
          <button
            type="button"
            onClick={startStoryteller}
            className="clay-btn-soft min-h-[36px] px-3 py-1.5 font-hindi text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            पुनः प्रयास करें
          </button>
        </div>
      )}

      {/* Story Script Read-Along Box */}
      <AnimatePresence>
        {storyScript && showScript && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-white/95 border border-[#DFC7D0] p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p
                className="font-hindi text-xs font-extrabold inline-flex items-center gap-1.5"
                style={{ color: theme.accentHex }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                कहानी स्क्रिप्ट (सभी बिंदुओं का आसान सार)
              </p>
            </div>
            <p className="font-hindi text-sm sm:text-[15px] text-[#25151E] leading-[1.85] whitespace-pre-line">
              {storyScript}
            </p>
            {memoryHook && (
              <p className="font-hindi text-xs sm:text-sm font-bold text-[#3C280B] bg-[#FFF7E2] border border-[#E7C97B] rounded-xl px-3 py-2">
                याद करने का सूत्र: {memoryHook}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
