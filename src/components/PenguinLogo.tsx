interface PenguinLogoProps {
  className?: string;
}

export function PenguinLogo({ className = "h-10 w-10" }: PenguinLogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-stone-900 p-1.5 shadow-sm ring-1 ring-stone-800 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Wings */}
        <path
          d="M14 34C10 38 9 45 12 49C15 51 19 48 21 43"
          fill="#292524"
          stroke="#44403c"
          strokeWidth="1.5"
        />
        <path
          d="M50 34C54 38 55 45 52 49C49 51 45 48 43 43"
          fill="#292524"
          stroke="#44403c"
          strokeWidth="1.5"
        />
        {/* Body */}
        <ellipse cx="32" cy="36" rx="18" ry="21" fill="#0c0a09" />
        {/* Head */}
        <circle cx="32" cy="20" r="13.5" fill="#0c0a09" />
        {/* White Belly */}
        <ellipse cx="32" cy="39" rx="11.5" ry="15" fill="#faf8f4" />
        {/* White Face Patches */}
        <ellipse cx="26.5" cy="21" rx="5" ry="5.8" fill="#faf8f4" />
        <ellipse cx="37.5" cy="21" rx="5" ry="5.8" fill="#faf8f4" />
        {/* Eyes */}
        <circle cx="27" cy="20.5" r="2.2" fill="#1c1917" />
        <circle cx="37" cy="20.5" r="2.2" fill="#1c1917" />
        <circle cx="27.8" cy="19.6" r="0.8" fill="#ffffff" />
        <circle cx="37.8" cy="19.6" r="0.8" fill="#ffffff" />
        {/* Beak (Warm Amber) */}
        <path d="M27.5 24.5L32 30.5L36.5 24.5C34 23.2 30 23.2 27.5 24.5Z" fill="#f59e0b" />
        {/* Feet */}
        <ellipse cx="24" cy="56" rx="5.5" ry="2.8" fill="#d97706" />
        <ellipse cx="40" cy="56" rx="5.5" ry="2.8" fill="#d97706" />
        {/* Mini Book Accent */}
        <path
          d="M25 43.5C27.5 42.3 30 42.5 32 44C34 42.5 36.5 42.3 39 43.5V50C36.5 48.8 34 49 32 50.5C30 49 27.5 48.8 25 50V43.5Z"
          fill="#d97706"
          stroke="#fef3c7"
          strokeWidth="1"
        />
        <line x1="32" y1="44" x2="32" y2="50.5" stroke="#fef3c7" strokeWidth="1" />
      </svg>
    </span>
  );
}
