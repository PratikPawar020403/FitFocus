import React from "react";

export const SproutPebbleIllustration: React.FC<{ className?: string }> = ({
  className = "w-full max-w-[260px] h-auto mx-auto",
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 360 150"
    className={className}
    fill="none"
  >
    <defs>
      <filter id="sprout-grain-empty" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="2"
          result="noise"
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.15  0 0 0 0 0.14  0 0 0 0 0.1  0 0 0 0.08 0"
          in="noise"
          result="tintedNoise"
        />
        <feComposite
          in="tintedNoise"
          in2="SourceGraphic"
          operator="in"
          result="maskedNoise"
        />
        <feBlend in="SourceGraphic" in2="maskedNoise" mode="normal" />
      </filter>
    </defs>

    <g filter="url(#sprout-grain-empty)">
      <path
        d="M78,96 C72,62 114,34 166,38 C218,42 252,70 244,102 C236,128 192,136 144,132 C104,129 82,120 78,96 Z"
        fill="#F2C14E"
        opacity="0.32"
      />
      <path
        d="M108,116 C106,96 138,84 176,86 C214,88 238,102 234,120 C230,134 196,138 164,136 C132,134 110,130 108,116 Z"
        fill="#8FAC52"
      />
      <path
        d="M114,118 C134,110 198,110 228,120 C220,132 192,136 164,135 C136,134 118,128 114,118 Z"
        fill="#738F3F"
        opacity="0.65"
      />
      <path
        d="M238,114 C240,102 258,98 268,106 C276,114 272,128 258,130 C244,132 236,124 238,114 Z"
        fill="#C96D4B"
        opacity="0.88"
      />
      <path
        d="M84,118 C86,108 98,104 106,110 C112,116 108,128 96,129 C86,130 82,124 84,118 Z"
        fill="#4967AC"
        opacity="0.78"
      />
      <path
        d="M170,102 C170,82 169,62 172,44"
        stroke="#25472F"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M170,68 C148,66 130,52 132,38 C148,36 166,48 170,68 Z"
        fill="#7B9949"
      />
      <path
        d="M170,68 C154,60 142,50 135,41"
        stroke="#25472F"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M171,54 C192,48 210,32 204,18 C188,20 172,34 171,54 Z"
        fill="#9AB55C"
      />
      <path
        d="M171,54 C184,44 194,34 201,23"
        stroke="#25472F"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  </svg>
);
