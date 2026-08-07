import React from 'react';

interface ItapurangaLogoProps {
  className?: string;
  size?: number;
  showTitle?: boolean;
}

export const ItapurangaLogo: React.FC<ItapurangaLogoProps> = ({
  className = "w-12 h-12",
  size,
  showTitle = false,
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`} style={size ? { width: size, height: size } : undefined}>
      <svg
        viewBox="0 0 500 450"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm shrink-0"
      >
        <defs>
          {/* Shield Gradient */}
          <linearGradient id="shieldGrad" x1="250" y1="10" x2="250" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#31aae2" />
            <stop offset="50%" stopColor="#1a93d0" />
            <stop offset="100%" stopColor="#087cb8" />
          </linearGradient>

          {/* Banner Gradient */}
          <linearGradient id="bannerGrad" x1="50" y1="230" x2="450" y2="430" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0088cc" />
            <stop offset="50%" stopColor="#25b2f0" />
            <stop offset="100%" stopColor="#0077ba" />
          </linearGradient>

          {/* Shield Gloss Overlay */}
          <linearGradient id="glossGrad" x1="150" y1="10" x2="350" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* LEFT FLANK: Rice Stalk & Grains */}
        <g id="rice-stalk">
          {/* Rice Leaves */}
          <path d="M 120 320 C 70 250 40 180 45 160 C 75 220 110 270 160 320 Z" fill="#1b7a3e" />
          <path d="M 140 330 C 90 220 70 120 75 110 C 95 180 120 250 180 340 Z" fill="#156432" />
          <path d="M 160 340 C 110 180 95 60 100 50 C 115 140 135 230 200 350 Z" fill="#0d4e25" />

          {/* Rice Grains */}
          <g fill="#dfb350">
            <ellipse cx="90" cy="180" rx="6" ry="12" transform="rotate(-25 90 180)" />
            <ellipse cx="80" cy="150" rx="6" ry="12" transform="rotate(-20 80 150)" />
            <ellipse cx="85" cy="120" rx="6" ry="12" transform="rotate(-15 85 120)" />
            <ellipse cx="98" cy="95" rx="6" ry="12" transform="rotate(-10 98 95)" />

            <ellipse cx="102" cy="170" rx="6" ry="12" transform="rotate(15 102 170)" />
            <ellipse cx="96" cy="138" rx="6" ry="12" transform="rotate(10 96 138)" />
            <ellipse cx="102" cy="108" rx="6" ry="12" transform="rotate(5 102 108)" />
            <ellipse cx="110" cy="80" rx="6" ry="12" transform="rotate(0 110 80)" />
          </g>
        </g>

        {/* RIGHT FLANK: Corn Stalk & Cob */}
        <g id="corn-stalk">
          {/* Corn Leaves */}
          <path d="M 380 320 C 430 250 460 180 455 160 C 425 220 390 270 340 320 Z" fill="#1b7a3e" />
          <path d="M 360 330 C 410 220 430 120 425 110 C 405 180 380 250 320 340 Z" fill="#156432" />

          {/* Corn Cob */}
          <g id="corn-cob">
            {/* Husk / Palha */}
            <path d="M 370 120 C 350 70 335 30 330 20 C 350 50 380 90 410 120 Z" fill="#c39d53" />
            {/* Grain Cob */}
            <path d="M 370 120 C 380 80 410 60 415 80 C 410 110 390 130 370 120 Z" fill="#dda842" stroke="#a37622" strokeWidth="2" />
          </g>
        </g>

        {/* MAIN SHIELD */}
        <g id="shield">
          {/* Outer White Border Shield */}
          <path
            d="M 145 10 L 355 10 C 355 10 365 200 355 250 C 340 310 270 365 250 375 C 230 365 160 310 145 250 C 135 200 145 10 145 10 Z"
            fill="#ffffff"
            stroke="#1a8ecb"
            strokeWidth="3"
          />

          {/* Inner Blue Shield */}
          <path
            d="M 152 18 L 348 18 C 348 18 357 195 348 243 C 334 298 268 350 250 360 C 232 350 166 298 152 243 C 143 195 152 18 152 18 Z"
            fill="url(#shieldGrad)"
          />

          {/* Gloss Overlay */}
          <path
            d="M 152 18 L 348 18 C 348 18 300 150 250 180 C 200 150 152 18 152 18 Z"
            fill="url(#glossGrad)"
          />

          {/* Top Text inside Shield: 06 de Jan. 1954 */}
          <text
            x="250"
            y="52"
            fill="#ffffff"
            fontSize="28"
            fontWeight="bold"
            fontFamily="sans-serif"
            textAnchor="middle"
            letterSpacing="1"
          >
            06 de Jan.1954
          </text>

          <line x1="172" y1="62" x2="328" y2="62" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.8" />

          {/* Horizontal Middle Divider Line in Shield */}
          <line x1="160" y1="195" x2="340" y2="195" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.6" />

          {/* SHIELD SYMBOLS - TOP ROW */}
          {/* Top Left: Tree (Árvore) */}
          <g id="tree" transform="translate(172, 85)">
            {/* Trunk */}
            <path d="M 18 45 L 26 45 L 28 25 L 16 25 Z" fill="#7a4718" />
            {/* Canopy */}
            <path d="M 22 5 C 10 5 2 15 5 28 C 8 38 36 38 39 28 C 42 15 34 5 22 5 Z" fill="#a4d137" stroke="#568213" strokeWidth="1.5" />
          </g>

          {/* Top Right: Sprout/Leaf (Muda / Folha de Café) */}
          <g id="sprout" transform="translate(235, 90)">
            <path d="M 45 40 L 45 25" stroke="#a2d62d" strokeWidth="4" strokeLinecap="round" />
            <path d="M 45 25 C 20 10 10 20 20 30 C 30 38 45 25 45 25 Z" fill="#b1e03a" stroke="#5a8c14" strokeWidth="1" />
            <path d="M 45 25 C 70 10 80 20 70 30 C 60 38 45 25 45 25 Z" fill="#b1e03a" stroke="#5a8c14" strokeWidth="1" />
          </g>

          {/* SHIELD SYMBOLS - BOTTOM ROW */}
          {/* Palm Trees (Palmeiras / Guarirobas) */}
          <g id="palm-left" transform="translate(175, 202)">
            <path d="M 18 60 L 22 60 L 21 28 L 19 28 Z" fill="#d0ea5a" />
            {/* Leaves */}
            <path d="M 20 28 C 5 15 -5 30 5 35 M 20 28 C 35 15 45 30 35 35 M 20 28 C 20 8 10 5 5 12 M 20 28 C 20 8 30 5 35 12" stroke="#b0dc2f" strokeWidth="3" fill="none" />
          </g>

          <g id="palm-right" transform="translate(280, 202)">
            <path d="M 18 60 L 22 60 L 21 28 L 19 28 Z" fill="#d0ea5a" />
            {/* Leaves */}
            <path d="M 20 28 C 5 15 -5 30 5 35 M 20 28 C 35 15 45 30 35 35 M 20 28 C 20 8 10 5 5 12 M 20 28 C 20 8 30 5 35 12" stroke="#b0dc2f" strokeWidth="3" fill="none" />
          </g>

          {/* Bull Head (Cabeça de Boi / Pecuária) */}
          <g id="bull-head" transform="translate(212, 215)">
            {/* Horns */}
            <path d="M 12 15 C -2 -5 8 -15 22 5 Z" fill="#8c5123" />
            <path d="M 64 15 C 78 -5 68 -15 54 5 Z" fill="#8c5123" />
            {/* Head */}
            <path d="M 20 10 L 56 10 L 50 65 L 26 65 Z" fill="#a05822" stroke="#5e2f0a" strokeWidth="1.5" />
            {/* Snout & Eyes */}
            <ellipse cx="28" cy="28" rx="3" ry="2" fill="#3a1a04" />
            <ellipse cx="48" cy="28" rx="3" ry="2" fill="#3a1a04" />
            <rect x="30" y="52" width="16" height="10" rx="3" fill="#6e3710" />
          </g>
        </g>

        {/* BOTTOM RIBBON / BANNER (Listel) */}
        <g id="ribbon">
          {/* Left Ribbon Tail */}
          <path d="M 10 270 L 60 225 L 85 270 L 45 320 Z" fill="#0077b6" />
          {/* Right Ribbon Tail */}
          <path d="M 490 270 L 440 225 L 415 270 L 455 320 Z" fill="#0077b6" />

          {/* Main Blue Curved Banner */}
          <path
            d="M 35 275 C 150 390 350 390 465 275 L 500 320 C 360 460 140 460 0 320 Z"
            fill="url(#bannerGrad)"
            stroke="#005b8e"
            strokeWidth="2"
          />

          {/* Curved Text Path for "ITAPURANGA-GO" */}
          <path id="ribbonTextPath" d="M 45 315 C 150 415 350 415 455 315" fill="none" />

          <text fill="#ffffff" fontWeight="900" fontSize="38" fontFamily="Arial, sans-serif" letterSpacing="3">
            <textPath href="#ribbonTextPath" startOffset="50%" textAnchor="middle">
              ITAPURANGA-GO
            </textPath>
          </text>
        </g>
      </svg>

      {showTitle && (
        <div className="flex flex-col">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-900 leading-tight">
            Câmara Municipal
          </span>
          <span className="text-[10px] sm:text-xs font-bold text-blue-700 uppercase tracking-widest">
            Itapuranga - GO
          </span>
        </div>
      )}
    </div>
  );
};
