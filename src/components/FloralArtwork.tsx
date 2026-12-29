export function WaxSealCrownIcon() {
  return (
    <svg className="seal-crown" viewBox="0 0 64 44" fill="none" aria-hidden="true">
      <path
        d="M8 34L4 12L19 22L32 6L45 22L60 12L56 34H8Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M10 39H54" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32" cy="5" r="2.5" fill="currentColor" />
      <circle cx="4" cy="10" r="2" fill="currentColor" />
      <circle cx="60" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}

export function FloralCornerSprig({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      className={`floral-corner floral-corner-${side}`}
      viewBox="0 0 150 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Sage botanical leaves */}
      <path d="M12 18C38 22 68 38 96 64" stroke="#8C9E82" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d="M18 14C24 44 38 78 62 108" stroke="#8C9E82" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="64" cy="30" rx="14" ry="5.5" transform="rotate(-18 64 30)" fill="#A8B79E" opacity="0.78" />
      <ellipse cx="94" cy="48" rx="13" ry="5" transform="rotate(14 94 48)" fill="#8C9E82" opacity="0.65" />
      <ellipse cx="32" cy="68" rx="14" ry="5.5" transform="rotate(64 32 68)" fill="#A8B79E" opacity="0.78" />
      <ellipse cx="52" cy="96" rx="12" ry="4.8" transform="rotate(42 52 96)" fill="#8C9E82" opacity="0.65" />

      {/* Dusty-pink garden rose */}
      <g transform="translate(36 36)">
        <circle cx="0" cy="0" r="20" fill="#E3BAC5" />
        <circle cx="-6" cy="-4" r="11" fill="#D59DAB" />
        <circle cx="7" cy="-3" r="11" fill="#D59DAB" />
        <circle cx="0" cy="7" r="11" fill="#C78899" />
        <circle cx="0" cy="0" r="8.5" fill="#B97688" />
        <path
          d="M-4 -1C-3 -5 4 -5 5 -1C6 3 1 6 -3 4C-6 2 -5 -2 -1 -3"
          stroke="#FFFDF9"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>

      {/* Ivory white ranunculus */}
      <g transform="translate(74 28)">
        <circle cx="0" cy="0" r="12" fill="#FFFDF9" stroke="#E5D7C6" strokeWidth="1.3" />
        <circle cx="0" cy="0" r="7" fill="#F5EADF" />
        <circle cx="0" cy="0" r="3.5" fill="#DFC7AC" />
      </g>

      {/* Lower dusty-blush & lavender buds */}
      <g transform="translate(28 78)">
        <circle cx="0" cy="0" r="11" fill="#FFFDF9" stroke="#E5D7C6" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="6" fill="#E8C7D0" />
      </g>
      <circle cx="58" cy="64" r="6.5" fill="#DDD0E5" />
      <circle cx="104" cy="30" r="5" fill="#F0E2BE" />
      <circle cx="44" cy="112" r="5" fill="#E4BAC4" />
    </svg>
  );
}

export function PrincessTiaraWithFlorals() {
  return (
    <svg
      className="tiara-svg"
      viewBox="0 0 280 104"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldGrad" x1="50" y1="10" x2="230" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C98E" />
          <stop offset="50%" stopColor="#C89B54" />
          <stop offset="100%" stopColor="#EED7A2" />
        </linearGradient>
        <linearGradient id="gemGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2D7DF" />
          <stop offset="100%" stopColor="#C48294" />
        </linearGradient>
      </defs>

      {/* Delicate floral sprigs cradling the tiara */}
      <ellipse cx="44" cy="72" rx="13" ry="5" transform="rotate(-24 44 72)" fill="#A8B79E" opacity="0.8" />
      <ellipse cx="236" cy="72" rx="13" ry="5" transform="rotate(24 236 72)" fill="#A8B79E" opacity="0.8" />
      <circle cx="34" cy="64" r="9" fill="#E2B6C2" />
      <circle cx="34" cy="64" r="4.5" fill="#C9889A" />
      <circle cx="246" cy="64" r="9" fill="#E2B6C2" />
      <circle cx="246" cy="64" r="4.5" fill="#C9889A" />
      <circle cx="52" cy="58" r="6" fill="#FFFDF9" stroke="#E5D7C6" strokeWidth="1.1" />
      <circle cx="228" cy="58" r="6" fill="#FFFDF9" stroke="#E5D7C6" strokeWidth="1.1" />
      <circle cx="22" cy="75" r="4" fill="#DDD0E5" />
      <circle cx="258" cy="75" r="4" fill="#DDD0E5" />

      {/* Princess Tiara */}
      <path d="M56 78C84 66 196 66 224 78" stroke="url(#goldGrad)" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M64 74C72 50 94 48 104 60C112 34 130 20 140 16C150 20 168 34 176 60C186 48 208 50 216 74"
        stroke="url(#goldGrad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M90 68C98 52 116 50 124 62" stroke="url(#goldGrad)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M190 68C182 52 164 50 156 62" stroke="url(#goldGrad)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M140 26L147 40L140 54L133 40L140 26Z" fill="url(#gemGrad)" stroke="url(#goldGrad)" strokeWidth="1.6" />
      <circle cx="140" cy="13" r="4" fill="url(#goldGrad)" />
      <circle cx="102" cy="42" r="3" fill="url(#gemGrad)" stroke="url(#goldGrad)" strokeWidth="1.2" />
      <circle cx="178" cy="42" r="3" fill="url(#gemGrad)" stroke="url(#goldGrad)" strokeWidth="1.2" />
      <circle cx="72" cy="54" r="2.5" fill="url(#goldGrad)" />
      <circle cx="208" cy="54" r="2.5" fill="url(#goldGrad)" />

      {/* Twinkling stars */}
      <path d="M48 30L50 24L52 30L58 32L52 34L50 40L48 34L42 32L48 30Z" fill="#D5AD66" opacity="0.85" />
      <path d="M228 24L229.5 19.5L231 24L235.5 25.5L231 27L229.5 31.5L228 27L223.5 25.5L228 24Z" fill="#D5AD66" opacity="0.85" />
    </svg>
  );
}

export function EnchantedFairy() {
  return (
    <svg
      className="fairy-svg"
      viewBox="0 0 110 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wingGrad" x1="10" y1="15" x2="70" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#E3BAC5" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <path d="M52 50C35 28 14 22 14 38C14 50 32 56 50 56Z" fill="url(#wingGrad)" stroke="#C98A9B" strokeWidth="1.4" />
      <path d="M50 58C34 58 22 68 28 78C34 86 48 76 53 62Z" fill="url(#wingGrad)" stroke="#C98A9B" strokeWidth="1.4" />
      <path d="M56 48C66 26 84 18 88 30C90 40 76 50 58 53Z" fill="url(#wingGrad)" stroke="#C98A9B" strokeWidth="1.4" />
      <circle cx="56" cy="36" r="6.5" fill="#B97688" />
      <path d="M55 43C51 50 47 62 43 75C50 77 58 77 65 73C62 61 60 51 58 43Z" fill="#C9889A" />
      <path d="M60 48L79 40" stroke="#B97688" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M78 40L95 27" stroke="#CFA55E" strokeWidth="2" strokeLinecap="round" />
      <path d="M95 19L97 25L103 27L97 29L95 35L93 29L87 27L93 25L95 19Z" fill="#D5AD66" />
      <circle cx="86" cy="18" r="1.8" fill="#D5AD66" />
      <circle cx="101" cy="38" r="1.5" fill="#D59DAB" />
      <circle cx="24" cy="20" r="1.6" fill="#D5AD66" />
    </svg>
  );
}

export function FloralCastleDivider() {
  return (
    <div className="castle-divider" aria-hidden="true">
      <svg
        viewBox="0 0 640 132"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <linearGradient id="castleGrad" x1="320" y1="10" x2="320" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6C2CC" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#F5ECE1" stopOpacity="0.98" />
          </linearGradient>
        </defs>

        {/* Warm beige & dusty-blush rolling hills */}
        <path d="M0 132C100 100 205 106 320 114C435 106 540 100 640 132H0Z" fill="#EFE4D7" />
        <path d="M0 132C140 114 260 120 380 112C490 105 570 116 640 132H0Z" fill="#EBD8DD" opacity="0.72" />

        {/* Fairytale Castle Silhouette */}
        <path
          d="M205 132V82H225V60L236 36L247 60V78H275V56L288 32L301 56V66H309V44L320 18L331 44V66H339V56L352 32L365 56V78H393V60L404 36L415 60V82H435V132H205Z"
          fill="url(#castleGrad)"
          stroke="#D3A2B0"
          strokeWidth="1.4"
        />
        {/* Castle arch door */}
        <path
          d="M306 132V104C306 96 312 90 320 90C328 90 334 96 334 104V132H306Z"
          fill="#FFFDF9"
          stroke="#CFA0AE"
          strokeWidth="1.4"
        />
        {/* Tower flags */}
        <path d="M320 18V10L329 14L320 18Z" fill="#CFA55E" />
        <path d="M288 32V25L296 28.5L288 32Z" fill="#CFA55E" />
        <path d="M352 32V25L360 28.5L352 32Z" fill="#CFA55E" />
        <path d="M236 36V30L243 33L236 36Z" fill="#C9889A" />
        <path d="M404 36V30L411 33L404 36Z" fill="#C9889A" />

        {/* Left lush garden floral bed (dusty pink, ivory, lavender, buttercream & sage) */}
        <g transform="translate(115 112)">
          <ellipse cx="-38" cy="4" rx="16" ry="6" transform="rotate(-16 -38 4)" fill="#8FA185" opacity="0.8" />
          <ellipse cx="34" cy="2" rx="16" ry="6" transform="rotate(18 34 2)" fill="#A5B49B" opacity="0.85" />
          <ellipse cx="0" cy="-12" rx="13" ry="5" transform="rotate(-30 0 -12)" fill="#8FA185" opacity="0.7" />
          <circle cx="-20" cy="4" r="13" fill="#E3BAC5" />
          <circle cx="-20" cy="4" r="6.5" fill="#C48294" />
          <circle cx="8" cy="6" r="12" fill="#FFFDF9" stroke="#E4D6C5" strokeWidth="1.2" />
          <circle cx="8" cy="6" r="5" fill="#F2E4CE" />
          <circle cx="28" cy="10" r="10" fill="#D59DAB" />
          <circle cx="-40" cy="12" r="8.5" fill="#FFFDF9" stroke="#E4D6C5" strokeWidth="1" />
          <circle cx="-2" cy="-6" r="7.5" fill="#DDD0E5" />
          <circle cx="-32" cy="-4" r="5" fill="#F0E2BE" />
          <circle cx="22" cy="-4" r="5.5" fill="#E8C6CF" />
        </g>

        {/* Right lush garden floral bed */}
        <g transform="translate(525 112)">
          <ellipse cx="38" cy="4" rx="16" ry="6" transform="rotate(16 38 4)" fill="#8FA185" opacity="0.8" />
          <ellipse cx="-34" cy="2" rx="16" ry="6" transform="rotate(-18 -34 2)" fill="#A5B49B" opacity="0.85" />
          <ellipse cx="0" cy="-12" rx="13" ry="5" transform="rotate(30 0 -12)" fill="#8FA185" opacity="0.7" />
          <circle cx="20" cy="4" r="13" fill="#E3BAC5" />
          <circle cx="20" cy="4" r="6.5" fill="#C48294" />
          <circle cx="-8" cy="6" r="12" fill="#FFFDF9" stroke="#E4D6C5" strokeWidth="1.2" />
          <circle cx="-8" cy="6" r="5" fill="#F2E4CE" />
          <circle cx="-28" cy="10" r="10" fill="#D59DAB" />
          <circle cx="40" cy="12" r="8.5" fill="#FFFDF9" stroke="#E4D6C5" strokeWidth="1" />
          <circle cx="2" cy="-6" r="7.5" fill="#DDD0E5" />
          <circle cx="32" cy="-4" r="5" fill="#F0E2BE" />
          <circle cx="-22" cy="-4" r="5.5" fill="#E8C6CF" />
        </g>

        {/* Floral garlands hugging the castle base corners */}
        <g transform="translate(218 122)">
          <ellipse cx="-14" cy="0" rx="10" ry="4" transform="rotate(-20 -14 0)" fill="#9CAE91" opacity="0.8" />
          <circle cx="0" cy="0" r="9" fill="#D9A3B1" />
          <circle cx="14" cy="3" r="7.5" fill="#FFFDF9" stroke="#E5D7C6" strokeWidth="1" />
          <circle cx="-10" cy="5" r="6" fill="#DDD0E5" />
        </g>
        <g transform="translate(422 122)">
          <ellipse cx="14" cy="0" rx="10" ry="4" transform="rotate(20 14 0)" fill="#9CAE91" opacity="0.8" />
          <circle cx="0" cy="0" r="9" fill="#D9A3B1" />
          <circle cx="-14" cy="3" r="7.5" fill="#FFFDF9" stroke="#E5D7C6" strokeWidth="1" />
          <circle cx="10" cy="5" r="6" fill="#DDD0E5" />
        </g>
      </svg>
    </div>
  );
}
