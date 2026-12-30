export default function BrandLogo({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="10" fill="#1982D8" />
      <rect x="9" y="9" width="9.5" height="9.5" rx="2.5" fill="white" />
      <rect x="21.5" y="9" width="9.5" height="9.5" rx="2.5" fill="white" fillOpacity="0.55" />
      <rect x="9" y="21.5" width="9.5" height="9.5" rx="2.5" fill="white" fillOpacity="0.55" />
      <rect x="21.5" y="21.5" width="9.5" height="9.5" rx="2.5" fill="white" />
    </svg>
  );
}
