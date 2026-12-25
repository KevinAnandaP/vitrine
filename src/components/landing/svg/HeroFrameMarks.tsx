/** Hairline corner viewfinder brackets echoing Vitrine's in-studio export crop marks. */
export function HeroFrameMarks() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -inset-2.5 hidden sm:block">
      <svg className="absolute top-0 left-0 h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path d="M1 12V1H12" stroke="var(--border-control)" strokeWidth="1.5" />
      </svg>
      <svg className="absolute top-0 right-0 h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path d="M19 12V1H8" stroke="var(--border-control)" strokeWidth="1.5" />
      </svg>
      <svg className="absolute bottom-0 left-0 h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path d="M1 8V19H12" stroke="var(--border-control)" strokeWidth="1.5" />
      </svg>
      <svg className="absolute right-0 bottom-0 h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path d="M19 8V19H8" stroke="var(--border-control)" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
