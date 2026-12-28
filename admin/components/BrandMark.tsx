export function BrandMark({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="4.5" r="2.2" />
      <path d="M12 6.7V21.5" />
      <path d="M5 12H2.5a9.5 9.5 0 0 0 19 0H19" />
      <path d="M8 10h8" />
    </svg>
  );
}
