import React from 'react';

interface PlantaSosLogoProps {
  className?: string;
  size?: number; // Size of the leaf icon container
  variant?: 'horizontal' | 'vertical' | 'icon-only' | 'app-icon';
  showTagline?: boolean;
  tagline?: string;
}

/**
 * Planta SOS Official Brand Logo
 * 
 * Palette:
 * - Verde Floresta: #1F4D3A (Primary, "Planta", dark leaves)
 * - Verde Natural: #6B8F6B (Secondary, lighter leaf)
 * - Terracota: #C45A3C (Highlight, "SOS", accent)
 * - Off-white: #F8F5EE (Icon background)
 * 
 * Typography:
 * - Títulos / Logotipo: Lora (serif)
 * - Apoio / Tagline: Montserrat (sans-serif)
 */
export const PlantaSosLogo: React.FC<PlantaSosLogoProps> = ({
  className = '',
  size = 42,
  variant = 'horizontal',
  showTagline = false,
  tagline = 'PLANTAS BEM, DIAS MELHORES',
}) => {
  // Botanical Symbol (Two minimalist organic leaves)
  const LeafIcon = (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Left / Smaller Leaf (Verde Natural #6B8F6B) */}
      <path
        d="M51 76C48 64 34 50 25 43C21 54 24 67 33 74C40 80 48 78 51 76Z"
        fill="#6B8F6B"
      />
      {/* Right / Larger Main Leaf (Verde Floresta #1F4D3A) */}
      <path
        d="M50 86C50 86 52 56 64 36C75 18 84 12 84 12C84 12 85 28 80 46C74 65 59 81 50 86Z"
        fill="#1F4D3A"
      />
      {/* Organic Center stem / curve */}
      <path
        d="M48 88C50 78 55 64 64 50C71 39 78 28 84 12"
        stroke="#1F4D3A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );

  // App Icon variant (Rounded off-white container with two leaves)
  if (variant === 'app-icon') {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-[#F8F5EE] border border-[#E7DFCE] rounded-2xl p-2 flex items-center justify-center shadow-xs shrink-0 ${className}`}
      >
        {LeafIcon}
      </div>
    );
  }

  // Icon only variant
  if (variant === 'icon-only') {
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative flex items-center justify-center shrink-0 ${className}`}
      >
        {LeafIcon}
      </div>
    );
  }

  // Vertical Stacked variant
  if (variant === 'vertical') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <div style={{ width: size, height: size }} className="mb-2">
          {LeafIcon}
        </div>
        <div className="flex flex-col items-center leading-none">
          <span className="font-serif font-semibold text-[#1F4D3A] tracking-tight text-2xl">
            Planta
          </span>
          <span className="font-serif font-bold text-[#C45A3C] tracking-wide text-2xl mt-0.5">
            SOS
          </span>
          {showTagline && (
            <span className="font-sans text-[9px] font-semibold text-[#6B8F6B] tracking-[0.22em] uppercase mt-2">
              {tagline}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Default Horizontal variant
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Icon with smooth off-white container */}
      <div
        style={{ width: size, height: size }}
        className="bg-[#F8F5EE] border border-[#E8DFC9] rounded-xl p-1.5 flex items-center justify-center shadow-2xs shrink-0"
      >
        {LeafIcon}
      </div>

      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className="font-serif font-semibold text-[#1F4D3A] tracking-tight text-xl sm:text-2xl">
            Planta
          </span>
          <span className="font-serif font-bold text-[#C45A3C] tracking-wide text-xl sm:text-2xl">
            SOS
          </span>
        </div>
        {showTagline && (
          <span className="font-sans text-[8.5px] font-semibold text-[#6B8F6B] tracking-[0.18em] uppercase mt-1">
            {tagline}
          </span>
        )}
      </div>
    </div>
  );
};
