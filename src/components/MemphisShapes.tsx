export function SquiggleSvg({ className = '', color = '#FF6B81' }: { className?: string; color?: string }) {
  return (
    <svg
      viewBox="0 0 120 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 18C14 4 24 4 34 14C44 24 54 24 64 14C74 4 84 4 94 14C102 22 110 22 116 12"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ZigzagSvg({ className = '', color = '#FFE45E' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 110 34" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 27L22 7L39 27L56 7L73 27L90 7L105 24"
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TriangleSvg({ className = '', color = '#63C5DA' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 60 60" fill="none" aria-hidden="true" className={className}>
      <polygon
        points="30,6 54,50 6,50"
        fill={color}
        stroke="#24243A"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SemicircleSvg({ className = '', color = '#B8A1FF' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 80 46" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6 40A34 34 0 0 1 74 40Z"
        fill={color}
        stroke="#24243A"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SunburstSvg({ className = '', color = '#FFE45E' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
      <circle cx="40" cy="40" r="18" fill={color} stroke="#24243A" strokeWidth="4" />
      <path d="M40 6V16M40 64V74M6 40H16M64 40H74M16 16L23 23M57 57L64 64M64 16L57 23M23 57L16 64" stroke="#24243A" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function EditorialImage({
  src,
  alt,
  className = '',
  fallbackBg = 'bg-[#FFE45E]',
  fallbackLabel = 'Style Inspiration',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackBg?: string;
  fallbackLabel?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${fallbackBg} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
        onError={(e) => {
          const target = e.currentTarget;
          target.style.display = 'none';
          const fallback = target.nextElementSibling as HTMLElement | null;
          if (fallback) fallback.style.display = 'flex';
        }}
      />
      <div
        className="hidden absolute inset-0 items-center justify-center p-4 text-center font-display font-bold text-[#24243A]"
        aria-hidden="true"
      >
        {fallbackLabel}
      </div>
    </div>
  );
}
