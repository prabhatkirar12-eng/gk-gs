import { BarChart3, BookOpen, Compass, Home, Layers, Sparkles } from 'lucide-react';
import type { AppView } from './TopBar';

interface AndroidBottomNavProps {
  activeView: AppView;
  accentHex: string;
  constrainedDesktopPreview: boolean;
  onNavigate: (view: AppView) => void;
  onOpenAskAi: () => void;
}

const ITEMS: { id: AppView; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'होम', icon: Home },
  { id: 'lectures', label: 'लेक्चर', icon: Layers },
  { id: 'atlas', label: 'एटलस', icon: Compass },
  { id: 'viewer', label: 'पढ़ें', icon: BookOpen },
  { id: 'progress', label: 'प्रगति', icon: BarChart3 },
];

export function AndroidBottomNav({
  activeView,
  accentHex,
  constrainedDesktopPreview,
  onNavigate,
  onOpenAskAi,
}: AndroidBottomNavProps) {
  return (
    <nav
      aria-label="Android थंब नेविगेशन"
      className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
    >
      <div
        className={`pointer-events-auto mx-auto h-16 bg-[#FCF8F9]/95 backdrop-blur-md border-t border-[#E6CFD7] grid grid-cols-5 items-center px-1 shadow-lg ${
          constrainedDesktopPreview
            ? 'max-w-[460px] rounded-t-2xl border-x'
            : 'w-full'
        }`}
      >
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                active ? 'font-extrabold' : 'text-[#513342] font-semibold'
              }`}
              style={active ? { color: accentHex } : undefined}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="font-hindi text-[11px] leading-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenAskAi}
          className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl font-semibold transition-colors cursor-pointer"
          style={{ color: accentHex }}
        >
          <Sparkles className="w-5 h-5 shrink-0" />
          <span className="font-hindi text-[11px] leading-tight whitespace-nowrap">
            AI शिक्षक
          </span>
        </button>
      </div>
    </nav>
  );
}
