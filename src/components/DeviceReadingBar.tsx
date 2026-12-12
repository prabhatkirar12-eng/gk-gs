import { Laptop, MonitorSmartphone, Smartphone, Type } from 'lucide-react';
import type {
  DeviceReadingMode,
  EffectiveDeviceLayout,
  ReadingFontScale,
  ReadingPreferences,
  ReadingTone,
} from '../utils/readingLayout';

interface DeviceReadingBarProps {
  preferences: ReadingPreferences;
  effectiveLayout: EffectiveDeviceLayout;
  onChangeDeviceMode: (mode: DeviceReadingMode) => void;
  onChangeFontScale: (scale: ReadingFontScale) => void;
  onChangeReadingTone: (tone: ReadingTone) => void;
}

const DEVICE_OPTIONS: {
  id: DeviceReadingMode;
  label: string;
  icon: typeof Smartphone;
}[] = [
  { id: 'auto', label: 'ऑटो', icon: MonitorSmartphone },
  { id: 'android', label: 'Android व्यू', icon: Smartphone },
  { id: 'laptop', label: 'Laptop व्यू', icon: Laptop },
];

const FONT_OPTIONS: { id: ReadingFontScale; label: string; aria: string }[] = [
  { id: 'normal', label: 'अ', aria: 'सामान्य अक्षर साइज' },
  { id: 'large', label: 'अ+', aria: 'बड़ा अक्षर साइज' },
  { id: 'xlarge', label: 'अ++', aria: 'सबसे बड़ा अक्षर साइज' },
];

const TONE_OPTIONS: { id: ReadingTone; label: string; swatch: string }[] = [
  { id: 'warm', label: 'क्ले', swatch: '#F8F3F5' },
  { id: 'paper', label: 'कागज़', swatch: '#FBF7EE' },
  { id: 'contrast', label: 'कॉन्ट्रास्ट', swatch: '#F4F6F9' },
];

export function DeviceReadingBar({
  preferences,
  effectiveLayout,
  onChangeDeviceMode,
  onChangeFontScale,
  onChangeReadingTone,
}: DeviceReadingBarProps) {
  const isAndroidFrame = effectiveLayout === 'android';

  return (
    <div
      className={`w-full mx-auto px-3 sm:px-8 pt-3 ${
        isAndroidFrame ? 'max-w-[460px]' : 'max-w-[1280px]'
      }`}
    >
      <div className="clay-card px-2.5 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2">
        {/* Device Layout Switcher: Auto / Android First / Laptop */}
        <div
          role="group"
          aria-label="डिवाइस लेआउट चुनें"
          className="flex items-center gap-1 p-1 clay-inset rounded-xl"
        >
          {DEVICE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = preferences.deviceMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeDeviceMode(opt.id)}
                className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#25151E] shadow-sm'
                    : 'text-[#513342] hover:text-[#25151E]'
                }`}
              >
                <Icon
                  className="w-3.5 h-3.5 shrink-0"
                  style={active ? { color: 'var(--theme-accent)' } : undefined}
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Reading Comfort Controls: Text Scale + Eye-Comfort Surface */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap">
          <div
            role="group"
            aria-label="अक्षर का साइज चुनें"
            className="flex items-center gap-0.5 sm:gap-1 p-1 clay-inset rounded-xl"
          >
            <Type className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#6E4A5C] ml-1 mr-0.5 shrink-0" aria-hidden="true" />
            {FONT_OPTIONS.map((opt) => {
              const active = preferences.fontScale === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-label={opt.aria}
                  aria-pressed={active}
                  onClick={() => onChangeFontScale(opt.id)}
                  className={`min-w-[28px] sm:min-w-[34px] min-h-[32px] sm:min-h-[34px] px-1.5 sm:px-2 rounded-lg font-hindi text-[11px] sm:text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#25151E] shadow-sm'
                      : 'text-[#513342] hover:text-[#25151E]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="पढ़ने की थीम चुनें"
            className="flex items-center gap-0.5 sm:gap-1 p-1 clay-inset rounded-xl"
          >
            {TONE_OPTIONS.map((opt) => {
              const active = preferences.readingTone === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeReadingTone(opt.id)}
                  className={`min-h-[32px] sm:min-h-[34px] px-2 sm:px-2.5 py-1 rounded-lg font-hindi text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#25151E] shadow-sm'
                      : 'text-[#513342] hover:text-[#25151E]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-[#C8B2BA] shrink-0"
                    style={{ backgroundColor: opt.swatch }}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
