interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  columns,
}: SegmentedControlProps<T>) {
  const gridClass =
    columns === 4
      ? 'grid-cols-4'
      : columns === 3
        ? 'grid-cols-3'
        : columns === 2
          ? 'grid-cols-2'
          : 'grid-flow-col auto-cols-fr';

  return (
    <fieldset className="space-y-1.5 border-0 p-0">
      <legend className="text-xs font-medium text-[var(--ink-primary)]">{label}</legend>
      <div
        role="radiogroup"
        aria-label={label}
        className={`grid gap-1 rounded-[var(--radius-control)] bg-[var(--bg-surface-muted)] p-1 ${gridClass}`}
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={`min-h-10 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs font-medium transition-colors sm:min-h-8 ${
                active
                  ? 'border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                  : 'border border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
