import { useId } from "react";

/**
 * Ink-drawn moth/butterfly: thin veined wings with soft "ink blot" eyespots.
 * Drawn as the left half and mirrored, so it is always symmetric.
 */
export function Butterfly({ className, blots = true }: { className?: string; blots?: boolean }) {
  const id = useId().replace(/:/g, "");

  const half = (
    <g>
      {/* Upper wing */}
      <path d="M100 62 C 86 40, 58 10, 26 8 C 8 7, 2 26, 8 44 C 15 62, 46 70, 100 66 Z" />
      {/* Lower wing */}
      <path d="M100 70 C 76 72, 44 82, 34 102 C 26 120, 40 134, 58 130 C 78 125, 94 100, 100 76 Z" />
      {/* Veins */}
      <path d="M100 63 C 80 50, 52 26, 26 10" />
      <path d="M100 64 C 76 54, 42 40, 10 30" />
      <path d="M100 65 C 74 60, 40 56, 8 46" />
      <path d="M100 66 C 80 64, 52 66, 30 66" />
      <path d="M100 72 C 82 82, 58 100, 42 122" />
      <path d="M100 73 C 86 90, 72 110, 60 129" />
      <path d="M100 71 C 78 78, 52 90, 34 104" />
      {blots && (
        <>
          <circle cx="36" cy="30" r="7" fill="currentColor" stroke="none" filter={`url(#blur-${id})`} />
          <circle cx="52" cy="112" r="6" fill="currentColor" stroke="none" filter={`url(#blur-${id})`} />
        </>
      )}
    </g>
  );

  return (
    <svg
      viewBox="0 0 200 140"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <defs>
        <filter id={`blur-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      {half}
      <g transform="translate(200 0) scale(-1 1)">{half}</g>
      {/* Body */}
      <path d="M100 52 C 103 58, 103 88, 100 104 C 97 88, 97 58, 100 52 Z" fill="currentColor" />
      <path d="M99 53 C 94 44, 88 40, 82 39 M101 53 C 106 44, 112 40, 118 39" strokeWidth="1" />
    </svg>
  );
}
