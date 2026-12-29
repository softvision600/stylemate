import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { authFetch } from '../lib/firebase';

export function AuthImage({
  imageId,
  alt,
  className = '',
  fallbackLabel = 'Uploaded Photo',
}: {
  imageId: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setObjectUrl(null);
    setFailed(false);

    if (!imageId) {
      setFailed(true);
      return;
    }

    (async () => {
      try {
        const res = await authFetch(`/api/images/${encodeURIComponent(imageId)}/file`);
        if (!res.ok) {
          if (active) setFailed(true);
          return;
        }
        const blob = await res.blob();
        createdUrl = URL.createObjectURL(blob);
        if (active) setObjectUrl(createdUrl);
      } catch {
        if (active) setFailed(true);
      }
    })();

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [imageId]);

  if (failed || !objectUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#FFF9F0] memphis-dot-grid-soft text-[#24243A]/60 p-4 text-center ${className}`}
      >
        <ImageIcon className="w-6 h-6 text-[#24243A]/45" />
        <span className="text-xs font-medium leading-tight">
          {failed ? fallbackLabel : 'Loading photo...'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={objectUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-cover ${className}`}
    />
  );
}
