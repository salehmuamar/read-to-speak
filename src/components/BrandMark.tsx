interface BrandMarkProps {
  className?: string;
}

/**
 * Minimalist geometric mark representing Read -> Speak:
 * an open book page flowing into three calm soundwave bars.
 */
export function BrandMark({ className = "h-10 w-10" }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-[#0f6b64] p-2 text-white ring-1 ring-[#0b534d]/20 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Minimal open book page */}
        <path
          d="M5 9.5C5 8.1 6.1 7 7.5 7H12C14.2 7 16 8.8 16 11V24C14.6 22.7 12.9 22 11 22H7.5C6.1 22 5 20.9 5 19.5V9.5Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Soundwave rising from the book spine (Read -> Speak) */}
        <line x1="20.5" y1="11.5" x2="20.5" y2="20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24.5" y1="8.5" x2="24.5" y2="23.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="28.5" y1="13" x2="28.5" y2="19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.82" />
      </svg>
    </span>
  );
}
