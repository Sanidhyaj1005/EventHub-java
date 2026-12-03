import React from 'react';

interface EventHubLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const EventHubLogo: React.FC<EventHubLogoProps> = ({
  size = 'md',
  showText = false,
  className = '',
}) => {
  const sizeMap = {
    sm: { box: 'w-10 h-10', svg: 28, text: 'text-base' },
    md: { box: 'w-14 h-14', svg: 42, text: 'text-xl' },
    lg: { box: 'w-20 h-20', svg: 56, text: 'text-2xl' },
    xl: { box: 'w-28 h-28', svg: 76, text: 'text-4xl' },
  };

  const { box, svg, text } = sizeMap[size];

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      {/* 3D Illuminated Emblem Container */}
      <div
        className={`${box} rounded-2xl bg-[#090D18] border border-[#3B4C7A]/50 shadow-[0_12px_32px_rgba(30,58,138,0.35),0_0_24px_rgba(168,85,247,0.22)] flex items-center justify-center relative overflow-hidden group transition-all duration-300 hover:scale-105 hover:shadow-[0_16px_40px_rgba(59,130,246,0.45),0_0_32px_rgba(217,70,239,0.3)]`}
      >
        {/* Soft Radial Neon Glow in Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(56,189,248,0.35),transparent_65%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_70%,rgba(217,70,239,0.3),transparent_65%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08)_0%,transparent_100%)] pointer-events-none" />

        <svg
          width={svg}
          height={svg}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10"
        >
          <defs>
            {/* Outer Blue to Magenta Gradient */}
            <linearGradient id="ehNeonGrad" x1="10%" y1="15%" x2="90%" y2="85%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="30%" stopColor="#60A5FA" />
              <stop offset="60%" stopColor="#818CF8" />
              <stop offset="85%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>

            {/* Right 'H' Stem Gradient */}
            <linearGradient id="ehStemGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="40%" stopColor="#D946EF" />
              <stop offset="80%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>

            {/* Inner Waveform & Nodes Gradient */}
            <linearGradient id="ehWaveGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#F43F5E" />
            </linearGradient>

            {/* Bevel Glow Filter */}
            <filter id="ehSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#818CF8" floodOpacity="0.8" />
            </filter>
            
            {/* Core Light Filter */}
            <filter id="ehCoreGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Stylized Outer Tube - 'E' & 'H' Loop */}
          <path
            d="M60 22C38 22 24 36 24 58C24 80 38 96 60 96C68 96 74 93 78 88C80 85 78 82 74 82C70 82 66 84 60 84C44 84 34 72 34 58C34 44 44 32 60 32C72 32 79 40 79 52C79 58 74 62 68 62C60 62 56 56 56 52C56 48 59 45 61 43C62 42 61 40 59 41C53 45 49 51 49 57C49 66 56 72 66 72C77 72 87 64 87 52C87 35 77 22 60 22Z"
            fill="url(#ehNeonGrad)"
            filter="url(#ehSoftGlow)"
          />

          {/* 3D Highlight Curve for Gloss */}
          <path
            d="M60 25C40 25 27 38 27 58C27 70 34 81 44 87C41 84 37 76 37 58C37 42 46 30 60 30C70 30 76 37 77 48C79 42 75 25 60 25Z"
            fill="white"
            fillOpacity="0.25"
          />

          {/* Right Upright Stem of 'H' with curved hook */}
          <path
            d="M78 60C84 57 89 50 91 43C92 39 94 39.5 94 43V90C94 93 98 93 98 90V34C98 27 92 26 89 30C85 34 82 42 80 50C78 55 73 59 69 61C68 61.5 68.5 63 70 63C73 63 76 62 78 60Z"
            fill="url(#ehStemGrad)"
            filter="url(#ehSoftGlow)"
          />

          {/* Right 'H' Solid Vertical Pillar */}
          <path
            d="M91 35C91 29 89 27 86 27C83 27 82 29 83 33C85 41 87 52 87 66V90C87 93 91 93 91 90V35Z"
            fill="url(#ehStemGrad)"
          />

          {/* INNER ELEMENTS: Location Pin + Nodes + Pulse Waveform */}

          {/* Pulse ECG Line */}
          <path
            d="M44 58H50L53 50L56 64L60 54L63 60H70"
            stroke="url(#ehWaveGrad)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#ehCoreGlow)"
          />

          {/* Location Pin */}
          <path
            d="M52 42C52 38 55 35 59 35C63 35 66 38 66 42C66 47 59 53 59 53C59 53 52 47 52 42Z"
            fill="#38BDF8"
            filter="url(#ehCoreGlow)"
          />
          <circle cx="59" cy="42" r="2" fill="#090D18" />

          {/* Network Node 1 */}
          <circle cx="41" cy="67" r="3.2" fill="#38BDF8" filter="url(#ehCoreGlow)" />
          {/* Network Node 2 */}
          <circle cx="52" cy="74" r="2.8" fill="#818CF8" filter="url(#ehCoreGlow)" />

          {/* Connecting Arc Path between nodes */}
          <path
            d="M41 67C43 72 47 74 52 74"
            stroke="url(#ehWaveGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Sparkle Flares */}
          {/* Top-Right Sparkle */}
          <path
            d="M96 24L97.5 28.5L102 30L97.5 31.5L96 36L94.5 31.5L90 30L94.5 28.5L96 24Z"
            fill="#FFFFFF"
            opacity="0.95"
          />
          {/* Bottom-Right Sub-Sparkle */}
          <circle cx="106" cy="98" r="1.5" fill="#C084FC" opacity="0.8" />
        </svg>
      </div>

      {showText && (
        <span
          className={`font-black tracking-tight bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#EC4899] bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(99,102,241,0.35)] ${text}`}
        >
          EventHub
        </span>
      )}
    </div>
  );
};

