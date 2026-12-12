import { motion } from 'motion/react';

interface ClayToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  id?: string;
  accentHex?: string;
}

export function ClayToggle({ checked, onChange, label, id, accentHex }: ClayToggleProps) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <motion.button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        data-checked={checked ? 'true' : 'false'}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => onChange(!checked)}
        className="clay-toggle-track shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B82D5B]"
        style={
          checked && accentHex
            ? {
                background: `linear-gradient(145deg, ${accentHex} 0%, ${accentHex}dd 100%)`,
              }
            : undefined
        }
      >
        <motion.span
          className="clay-toggle-thumb"
          animate={{ x: checked ? 26 : 0, scale: checked ? 1.04 : 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 28 }}
        />
      </motion.button>
      <motion.span
        key={label}
        initial={{ opacity: 0.7, y: -2 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="font-hindi text-xs font-bold text-[#25151E] whitespace-nowrap select-none"
      >
        {label}
      </motion.span>
    </div>
  );
}
