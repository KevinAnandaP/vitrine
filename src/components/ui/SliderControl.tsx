import { useId } from 'react';

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  defaultValue?: number;
  formatValue?: (val: number) => string;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
}

export function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  defaultValue,
  formatValue,
  onChange,
  onCommit,
}: SliderControlProps) {
  const id = useId();
  const display = formatValue ? formatValue(value) : `${value.toFixed(step < 1 ? (step < 0.1 ? 2 : 1) : 0)}${unit}`;
  const isModified = defaultValue !== undefined && Math.abs(value - defaultValue) > 0.001;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-[var(--ink-primary)]">
          {label}
        </label>
        <div className="flex items-center gap-2">
          {isModified && defaultValue !== undefined && (
            <button
              type="button"
              onClick={() => {
                onChange(defaultValue);
                onCommit?.(defaultValue);
              }}
              className="text-[11px] text-[var(--ink-secondary)] underline decoration-[var(--border-control)] underline-offset-2 hover:text-[var(--ink-primary)]"
            >
              Reset
            </button>
          )}
          <span className="font-mono-num text-xs text-[var(--ink-secondary)]">{display}</span>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        onPointerUp={(e) => onCommit?.(parseFloat((e.target as HTMLInputElement).value))}
        onKeyUp={(e) => onCommit?.(parseFloat((e.target as HTMLInputElement).value))}
        className="vitrine-range h-6 w-full appearance-none bg-transparent accent-[var(--accent)]"
      />
    </div>
  );
}
