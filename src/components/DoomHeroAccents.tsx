import { motion, useReducedMotion } from 'motion/react';

export function DoomHeroAccents() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="doom-accents" aria-hidden="true">
      {/* 1. Upper-Right: Doctor Doom Metallic Mask & Arcane Seal (no text) */}
      <motion.div
        className="doom-mask-emblem"
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg
          viewBox="0 0 180 180"
          fill="none"
          className="doom-rune-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="90"
            cy="90"
            r="82"
            stroke="url(#doomRingGrad)"
            strokeWidth="1"
            strokeDasharray="16 7 4 7"
            opacity="0.5"
          />
          <circle
            cx="90"
            cy="90"
            r="68"
            stroke="#dbd8cc"
            strokeWidth="0.75"
            strokeDasharray="2 6"
            opacity="0.3"
          />
          <polygon
            points="90,18 152,54 152,126 90,162 28,126 28,54"
            stroke="#1d761c"
            strokeWidth="1"
            opacity="0.55"
          />
          <defs>
            <linearGradient id="doomRingGrad" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2ea043" />
              <stop offset="0.5" stopColor="#dbd8cc" />
              <stop offset="1" stopColor="#1d761c" />
            </linearGradient>
          </defs>
        </svg>

        {/* Centered Iconic Metallic Mask */}
        <svg
          viewBox="0 0 80 96"
          fill="none"
          className="doom-mask-center-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="doomHood" x1="40" y1="4" x2="40" y2="92" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1e3820" />
              <stop offset="1" stopColor="#09110a" />
            </linearGradient>
            <linearGradient id="doomSteel" x1="40" y1="18" x2="40" y2="82" gradientUnits="userSpaceOnUse">
              <stop stopColor="#edeae0" />
              <stop offset="0.45" stopColor="#a7a59b" />
              <stop offset="1" stopColor="#4c4d49" />
            </linearGradient>
          </defs>

          {/* Deep Emerald Hood */}
          <path
            d="M40 4L70 22V64L40 92L10 64V22L40 4Z"
            fill="url(#doomHood)"
            stroke="#1d761c"
            strokeWidth="1.5"
          />
          {/* Sculpted Titanium Faceplate */}
          <path
            d="M40 16L60 28V57L40 80L20 57V28L40 16Z"
            fill="url(#doomSteel)"
            stroke="#dbd8cc"
            strokeWidth="1.1"
          />
          {/* Center Cheek & Forehead Contour */}
          <path d="M40 16V42M24 37L40 43L56 37" stroke="#3c3d3a" strokeWidth="1.4" />
          {/* Glowing Emerald Eyes */}
          <path d="M25 42L35 44.5L33 47L24 44.5Z" fill="#2ea043" />
          <path d="M55 42L45 44.5L47 47L56 44.5Z" fill="#2ea043" />
          {/* Armored Mouth Grille */}
          <rect x="30" y="56" width="20" height="14" rx="2" fill="#232523" stroke="#585855" strokeWidth="1" />
          <line x1="34" y1="56" x2="34" y2="70" stroke="#7a7972" strokeWidth="1.1" />
          <line x1="38" y1="56" x2="38" y2="70" stroke="#7a7972" strokeWidth="1.1" />
          <line x1="42" y1="56" x2="42" y2="70" stroke="#7a7972" strokeWidth="1.1" />
          <line x1="46" y1="56" x2="46" y2="70" stroke="#7a7972" strokeWidth="1.1" />
          <line x1="30" y1="63" x2="50" y2="63" stroke="#585855" strokeWidth="1" />
        </svg>
      </motion.div>

      {/* 2. Lower-Right: Stylized Anime Doctor Doom Character (no text) */}
      <motion.div
        className="doom-anime-wrap"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 0.92, y: 0 }}
        transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <img
          src="/doom-anime.png"
          alt=""
          className="doom-anime-img"
          draggable={false}
          loading="eager"
          decoding="async"
        />
      </motion.div>
    </div>
  );
}
