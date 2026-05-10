import { useMemo, useState } from 'react';
import { Chip } from '../ui/Chip';

interface SuggestionPickerProps {
  suggestions: string[];
  onSelectionChange: (selected: string[]) => void;
  className?: string;
}

const PRESET_ICONS = ['✨', '🎨', '📸', '🌟', '💫', '🎭', '🖼️', '🌈'];

function shuffleAndPick<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function SuggestionPicker({ suggestions, onSelectionChange, className }: SuggestionPickerProps) {
  const displayed = useMemo(() => shuffleAndPick(suggestions, 4), [suggestions]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggle = (suggestion: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(suggestion)) {
        next.delete(suggestion);
      } else {
        next.add(suggestion);
      }
      onSelectionChange(Array.from(next));
      return next;
    });
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2">
        {displayed.map((suggestion, i) => {
          const isSelected = selected.has(suggestion);
          const icon = isSelected ? '✓' : PRESET_ICONS[i % PRESET_ICONS.length];
          return (
            <Chip
              key={suggestion}
              selected={isSelected}
              onClick={() => toggle(suggestion)}
              icon={<span>{icon}</span>}
            >
              {suggestion}
            </Chip>
          );
        })}
      </div>
    </div>
  );
}
