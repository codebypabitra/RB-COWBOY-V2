import React from 'react';
import { ASSETS } from '../lib/assets';

interface RobomaniaLogoProps {
  variant?: 'hero' | 'compact' | 'sponsor';
  className?: string;
}

/**
 * Official ROBOMANIA logo component backed by ASSETS.logo.
 */
export default function RobomaniaLogo({
  variant = 'compact',
  className = '',
}: RobomaniaLogoProps) {
  if (variant === 'hero') {
    return (
      <div className={`pointer-events-none select-none mx-auto flex flex-col items-center justify-center ${className}`}>
        <img
          src={ASSETS.logo}
          alt="ROBOMANIA 2K27"
          width={1920}
          height={560}
          className="block h-36 w-auto max-w-[92vw] object-contain sm:h-48 md:h-60 lg:h-[210px] drop-shadow-[0_10px_0_rgba(0,0,0,0.35)]"
        />
      </div>
    );
  }

  if (variant === 'sponsor') {
    return (
      <div className={`pointer-events-none select-none flex flex-col items-center text-center ${className}`}>
        <img
          src={ASSETS.logo}
          alt="ROBOMANIA 2K27 Sponsorship"
          width={1920}
          height={560}
          className="block h-auto w-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
        />
        <span className="mt-1.5 inline-block border-2 border-black bg-[#262522] px-3 py-1 font-['Press_Start_2P',monospace] text-[clamp(0.55rem,1.4vw,1rem)] tracking-[0.14em] text-[#ffd56b] shadow-[inset_2px_2px_0_#5e5b52,0_3px_0_#000] [text-shadow:2px_2px_0_#000]">
          SPONSORSHIP
        </span>
      </div>
    );
  }

  return (
    <div className={`pointer-events-none select-none inline-flex items-center ${className}`}>
      <img
        src={ASSETS.logo}
        alt="ROBOMANIA 2K27"
        width={1920}
        height={560}
        className="block h-9 w-auto object-contain drop-shadow-[0_4px_0_rgba(0,0,0,0.45)] sm:h-11"
      />
    </div>
  );
}
