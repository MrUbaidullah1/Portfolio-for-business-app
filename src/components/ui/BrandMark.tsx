export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const text = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={`${box} shrink-0`}
      >
        <rect width="32" height="32" rx="8" fill="#0284C7" />
        <rect x="9.5" y="9" width="4" height="14" rx="1.5" fill="white" />
        <path
          d="M15.5 9H19.5C21.1569 9 22.5 10.3431 22.5 12C22.5 13.6569 21.1569 15 19.5 15H15.5V9Z"
          fill="#BAE6FD"
        />
        <path
          d="M15.5 17H20.5C22.1569 17 23.5 18.3431 23.5 20C23.5 21.6569 22.1569 23 20.5 23H15.5V17Z"
          fill="white"
        />
      </svg>
      <span className={`${text} font-bold tracking-tight text-slate-900 dark:text-white`}>
        BizFlow
      </span>
    </span>
  );
}
