import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#7C7E8B]/20 bg-white transition-colors dark:border-slate-800 dark:bg-[#0F172A]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#7C7E8B] sm:flex-row sm:px-6 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <BrandLogo className="h-5 w-5 shrink-0" />
          <span className="font-medium text-[#2B2D38] dark:text-slate-200">My Tools Hub</span>
        </div>

        <a
          href="https://www.linkedin.com/in/sriram011/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#7C7E8B] transition-colors hover:text-[#1982D8] dark:text-slate-400 dark:hover:text-[#60A5FA]"
        >
          <span>Sriram Mulukuntla</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
          >
            <rect width="24" height="24" rx="4" fill="#0A66C2" />
            <path
              fill="#FFFFFF"
              d="M7.5 18.5H5V9.8h2.5v8.7zM6.25 8.75a1.45 1.45 0 1 1 0-2.9 1.45 1.45 0 0 1 0 2.9zM19 18.5h-2.5v-4.3c0-1.03-.02-2.35-1.43-2.35-1.43 0-1.65 1.12-1.65 2.28v4.37H11V9.8h2.4v1.19h.03c.33-.63 1.15-1.3 2.37-1.3 2.54 0 3.2 1.67 3.2 3.84v4.97z"
            />
          </svg>
        </a>
      </div>
    </footer>
  );
}
