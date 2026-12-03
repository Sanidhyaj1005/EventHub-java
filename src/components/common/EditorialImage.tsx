import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackTitle?: string;
  fallbackGradient?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = 'relative w-full h-full overflow-hidden',
  fallbackTitle,
  fallbackGradient = 'from-[#153E35] via-[#1F5347] to-[#B54723]',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`${containerClassName} bg-gradient-to-br ${fallbackGradient}`}>
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={className}
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-5 text-center text-white/95"
          role="img"
          aria-label={alt}
        >
          <Calendar className="w-7 h-7 mb-2 text-[#F5DDD3] opacity-90" />
          <span className="text-xs sm:text-sm font-semibold tracking-tight leading-snug line-clamp-2 max-w-[220px]">
            {fallbackTitle || alt}
          </span>
        </div>
      )}
    </div>
  );
};
