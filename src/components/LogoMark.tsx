/** The logo mark alone: a cobalt tile with a white "a" and a kesar dot (same as public/icon-light.svg). */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
      <rect width="100" height="100" rx="26" fill="#2346E0" />
      <circle cx="46" cy="54" r="21" fill="none" stroke="#FFFFFF" strokeWidth="11" />
      <rect x="62" y="20" width="11" height="68" rx="5.5" fill="#FFFFFF" />
      <circle cx="67.5" cy="28" r="4.5" fill="#FF8A00" />
    </svg>
  );
}
