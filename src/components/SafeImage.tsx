import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SafeImage({ src, alt, className = 'w-full h-full object-cover' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-surface-container via-surface-container-low to-surface-container-high flex flex-col items-center justify-center p-4 text-center"
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mb-2 opacity-75"
        >
          <circle cx="18" cy="18" r="16.5" stroke="#704B37" strokeWidth="1.25" />
          <path
            d="M18 7C14.5 12 14.5 20 18 29C21.5 20 21.5 12 18 7Z"
            stroke="#8A3286"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 18.5C13.5 15.5 22.5 15.5 26.5 18.5"
            stroke="#B76E4D"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="font-headline text-body-sm text-on-surface-variant line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
