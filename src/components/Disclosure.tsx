import type { ReactNode } from "react";

interface DisclosureProps {
  label: string;
  children: ReactNode;
  className?: string;
}

// Native show/hide, so it works from the keyboard and with find-in-page
const Disclosure = ({ label, children, className = "" }: DisclosureProps) => (
  <details className={`group ${className}`}>
    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-sm text-sm font-medium text-accent hover:text-ink transition-colors [&::-webkit-details-marker]:hidden">
      {label}
      <svg
        className="h-4 w-4 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </summary>
    {children}
  </details>
);

export default Disclosure;
