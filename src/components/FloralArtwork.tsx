export function FloralGarlandTop() {
  return (
    <svg
      className="hero-floral-top"
      viewBox="0 0 360 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Delicate sage garden vines & leaves */}
      <path
        d="M36 88C84 44 136 28 180 28C224 28 276 44 324 88"
        stroke="#8B9C81"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.75"
      />
      <ellipse cx="78" cy="62" rx="14" ry="6" transform="rotate(-32 78 62)" fill="#A9B89F" opacity="0.75" />
      <ellipse cx="114" cy="44" rx="15" ry="6.5" transform="rotate(-18 114 44)" fill="#8B9C81" opacity="0.7" />
      <ellipse cx="282" cy="62" rx="14" ry="6" transform="rotate(32 282 62)" fill="#A9B89F" opacity="0.75" />
      <ellipse cx="246" cy="44" rx="15" ry="6.5" transform="rotate(18 246 44)" fill="#8B9C81" opacity="0.7" />
      <ellipse cx="148" cy="36" rx="12" ry="5" transform="rotate(12 148 36)" fill="#B6C4AD" opacity="0.8" />
      <ellipse cx="212" cy="36" rx="12" ry="5" transform="rotate(-12 212 36)" fill="#B6C4AD" opacity="0.8" />

      {/* Lavender-blush sprigs */}
      <circle cx="96" cy="46" r="5" fill="#DDD0E5" />
      <circle cx="102" cy="39" r="4" fill="#E8DFEE" />
      <circle cx="264" cy="46" r="5" fill="#DDD0E5" />
      <circle cx="258" cy="39" r="4" fill="#E8DFEE" />

      {/* Center dusty-pink garden rose */}
      <g transform="translate(180 34)">
        <circle cx="0" cy="0" r="19" fill="#E4BCC6" />
        <circle cx="-6" cy="-4" r="11" fill="#D59DAB" />
        <circle cx="7" cy="-3" r="11" fill="#D59DAB" />
        <circle cx="0" cy="6" r="11" fill="#C98A9B" />
        <circle cx="0" cy="0" r="9" fill="#BD7B8D" />
        <path
          d="M-4 -1C-3 -5 4 -5 5 -1C6 3 1 6 -3 4C-6 2 -5 -2 -1 -3"
          stroke="#FFFDF9"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>

      {/* Left & Right ivory ranunculus blooms */}
      <g transform="translate(132 42)">
        <circle cx="0" cy="0" r="13" fill="#FFFDF9" stroke="#E6D8C7" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="8" fill="#F5EADF" />
        <circle cx="0" cy="0" r="4" fill="#DFC8AD" />
      </g>
      <g transform="translate(228 42)">
        <circle cx="0" cy="0" r="13" fill="#FFFDF9" stroke="#E6D8C7" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="8" fill="#F5EADF" />
        <circle cx="0" cy="0" r="4" fill="#DFC8AD" />
      </g>

      {/* Small dusty pink & buttercream buds */}
      <circle cx="64" cy="70" r="7" fill="#E2B6C2" />
      <circle cx="64" cy="70" r="3" fill="#FFFDF9" opacity="0.7" />
      <circle cx="296" cy="70" r="7" fill="#E2B6C2" />
      <circle cx="296" cy="70" r="3" fill="#FFFDF9" opacity="0.7" />
      <circle cx="156" cy="54" r="4.5" fill="#F0E2BE" />
      <circle cx="204" cy="54" r="4.5" fill="#F0E2BE" />
    </svg>
  );
}

export function FairyGardenMeadowDivider() {
  return (
    <div className="garden-divider" aria-hidden="true">
      <svg
        viewBox="0 0 640 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax meet"
      >
        {/* Warm beige-blush meadow hills */}
        <path
          d="M0 128C110 92 220 98 320 106C420 98 530 92 640 128H0Z"
          fill="#EFE5D8"
        />
        <path
          d="M0 128C150 106 270 112 390 104C490 98 570 108 640 128H0Z"
          fill="#E8D8DC"
          opacity="0.65"
        />

        {/* Soft foliage stems */}
        <path d="M120 118C124 94 134 80 142 70" stroke="#8B9C81" strokeWidth="2" strokeLinecap="round" />
        <path d="M210 116C206 94 198 82 190 74" stroke="#8B9C81" strokeWidth="2" strokeLinecap="round" />
        <path d="M430 116C434 94 444 82 452 74" stroke="#8B9C81" strokeWidth="2" strokeLinecap="round" />
        <path d="M520 118C516 94 506 80 498 70" stroke="#8B9C81" strokeWidth="2" strokeLinecap="round" />

        {/* Left dusty-pink fairy toadstool */}
        <g transform="translate(154 64)">
          <path d="M12 32C12 32 10 52 8 56H28C26 52 24 32 24 32H12Z" fill="#FAF3E8" stroke="#D8C6B2" strokeWidth="1.4" />
          <path d="M0 32C0 14 9 4 18 4C27 4 36 14 36 32C28 35 8 35 0 32Z" fill="#DCAAB6" stroke="#C58898" strokeWidth="1.3" />
          <circle cx="11" cy="18" r="2.6" fill="#FFFDF9" opacity="0.9" />
          <circle cx="24" cy="16" r="2.2" fill="#FFFDF9" opacity="0.9" />
          <circle cx="18" cy="25" r="1.8" fill="#FFFDF9" opacity="0.85" />
        </g>

        {/* Center-right larger fairy toadstool */}
        <g transform="translate(442 54)">
          <path d="M15 38C15 38 13 62 11 66H35C33 62 31 38 31 38H15Z" fill="#FAF3E8" stroke="#D8C6B2" strokeWidth="1.4" />
          <path d="M0 38C0 16 11 4 23 4C35 4 46 16 46 38C36 42 10 42 0 38Z" fill="#D59DAB" stroke="#BC7C8D" strokeWidth="1.4" />
          <circle cx="14" cy="21" r="3.2" fill="#FFFDF9" opacity="0.9" />
          <circle cx="31" cy="19" r="2.6" fill="#FFFDF9" opacity="0.9" />
          <circle cx="23" cy="30" r="2.2" fill="#FFFDF9" opacity="0.85" />
        </g>

        {/* Center ivory floral cluster (inspired by tiered floral garden table) */}
        <g transform="translate(320 96)">
          <ellipse cx="-32" cy="8" rx="14" ry="6" transform="rotate(-14 -32 8)" fill="#9CAE91" opacity="0.8" />
          <ellipse cx="32" cy="8" rx="14" ry="6" transform="rotate(14 32 8)" fill="#9CAE91" opacity="0.8" />
          <circle cx="-18" cy="4" r="11" fill="#FFFDF9" stroke="#E2D3C2" strokeWidth="1.2" />
          <circle cx="18" cy="4" r="11" fill="#FFFDF9" stroke="#E2D3C2" strokeWidth="1.2" />
          <circle cx="0" cy="-2" r="14" fill="#D9A3B1" />
          <circle cx="0" cy="-2" r="7" fill="#C48494" />
          <circle cx="-30" cy="-4" r="6" fill="#DFD2E6" />
          <circle cx="30" cy="-4" r="6" fill="#DFD2E6" />
          <circle cx="-8" cy="-14" r="4.5" fill="#F2E4C2" />
          <circle cx="9" cy="-14" r="4.5" fill="#F2E4C2" />
        </g>

        {/* Wildflowers scattered across meadow */}
        <circle cx="92" cy="108" r="6" fill="#FFFDF9" />
        <circle cx="92" cy="108" r="2.5" fill="#E6D09F" />
        <circle cx="248" cy="104" r="5.5" fill="#E4BAC4" />
        <circle cx="392" cy="104" r="5.5" fill="#E4BAC4" />
        <circle cx="548" cy="108" r="6" fill="#FFFDF9" />
        <circle cx="548" cy="108" r="2.5" fill="#E6D09F" />
      </svg>
    </div>
  );
}

export function WaxSealRoseIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="11" stroke="currentColor" strokeWidth="1.8" opacity="0.9" />
      <path
        d="M18 11C14 11 12 14 12 17.5C12 21.5 15.5 24 19 23.5C22.5 23 24.5 19.5 23.5 16.5C22.5 13.5 19 13 17 15C15.5 16.5 16 19.5 18.5 19.5C20 19.5 20.5 18 19.5 17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
