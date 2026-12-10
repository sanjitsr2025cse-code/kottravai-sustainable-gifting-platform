import { useLayoutEffect, useRef, useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading,
  fetchPriority = 'auto',
}: SafeImageProps) {
  const resolvedLoading = loading ?? (fetchPriority === 'high' ? 'eager' : 'lazy');
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
      setFailed(false);
      return;
    }
    setLoaded(false);
    setFailed(!src);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-surface-container border border-outline-variant flex flex-col items-center justify-center p-4 text-center gap-2"
      >
        <span
          className="material-symbols-outlined text-error text-title-lg"
          aria-hidden="true"
        >
          broken_image
        </span>
        <span className="font-body text-body-sm text-on-surface-variant line-clamp-2 max-w-[200px]">
          {alt || 'Image failed to load'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-surface-container"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={resolvedLoading}
        fetchPriority={fetchPriority}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          console.error(`Failed to load image asset: ${src}`);
          setFailed(true);
        }}
        className={`${className} transition-opacity duration-150 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
