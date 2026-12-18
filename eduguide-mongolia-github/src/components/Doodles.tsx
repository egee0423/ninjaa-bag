import React from 'react';

interface DoodleProps {
  className?: string;
}

/**
 * Hand-drawn ink-and-fill vector doodle library (Open Doodles / Notion sketch aesthetic).
 * Crisp dark ink lines (#111B33) paired with offset vibrant spot fills (#2563EB, #FF6B4A, #FFD43B, #0CA678).
 */

export const HandUnderlineDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-3' }) => (
  <svg viewBox="0 0 220 16" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 11.5C52 4.2 146 3.5 216 9.5"
      stroke="#FF6B4A"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    <path
      d="M28 14C86 9.8 158 9.2 204 12.6"
      stroke="#FFD43B"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

export const CampusFriendsDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 540 360"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hand-drawn doodle of students planning university and scholarships together"
  >
    {/* Soft organic sketch background blobs */}
    <path
      d="M72 288C34 246 42 156 96 106C150 56 268 42 356 64C444 86 508 148 494 226C480 304 396 322 288 320C180 318 110 330 72 288Z"
      fill="#EFF5FF"
    />
    <circle cx="430" cy="96" r="36" fill="#FFF3BF" />
    <circle cx="98" cy="264" r="32" fill="#FFE8E0" />
    <circle cx="290" cy="78" r="22" fill="#D3F9D8" />

    {/* Playful background doodle marks: clouds, stars, paper plane flight trail */}
    <path
      d="M78 92C78 83 86 78 94 80C98 71 112 70 118 79C126 78 134 84 134 92C134 98 129 102 122 102H88C82 102 78 98 78 92Z"
      fill="#FFFFFF"
      stroke="#111B33"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M174 86C222 52 308 56 368 88"
      stroke="#2563EB"
      strokeWidth="2.2"
      strokeDasharray="6 7"
      strokeLinecap="round"
    />
    {/* Flying paper plane */}
    <g transform="translate(364 62) rotate(-14)">
      <path d="M0 18L42 4L14 34L11 22L0 18Z" fill="#FF6B4A" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M42 4L11 22" stroke="#111B33" strokeWidth="2.2" strokeLinecap="round" />
    </g>

    {/* Sketchy sparkles */}
    <path d="M452 148L455 158L465 161L455 164L452 174L449 164L439 161L449 158L452 148Z" fill="#FFD43B" stroke="#111B33" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M68 164L70 171L77 173L70 175L68 182L66 175L59 173L66 171L68 164Z" fill="#0CA678" stroke="#111B33" strokeWidth="1.6" strokeLinejoin="round" />

    {/* Ground baseline */}
    <path d="M48 306H492" stroke="#111B33" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M90 318H210M318 318H438" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="10 10" />

    {/* Left Student Doodle (with beanie, hoodie & notebook) */}
    <g>
      {/* Body/Hoodie */}
      <path
        d="M116 306L122 222C124 198 142 184 166 184H178C202 184 218 200 220 224L224 306"
        fill="#2563EB"
        stroke="#111B33"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Hoodie pocket & collar */}
      <path d="M150 184L172 204L192 184" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M148 256H196L200 282H144L148 256Z" fill="#1D4ED8" stroke="#111B33" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Neck & Head */}
      <rect x="162" y="164" width="20" height="22" rx="8" fill="#FFE3C8" stroke="#111B33" strokeWidth="2.6" />
      <circle cx="172" cy="144" r="28" fill="#FFE3C8" stroke="#111B33" strokeWidth="2.8" />
      {/* Stylish Coral Beanie */}
      <path
        d="M144 136C146 112 160 104 174 104C190 104 202 114 202 136H144Z"
        fill="#FF6B4A"
        stroke="#111B33"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <rect x="140" y="130" width="66" height="12" rx="6" fill="#FF876C" stroke="#111B33" strokeWidth="2.6" />
      {/* Happy face */}
      <circle cx="164" cy="148" r="2.6" fill="#111B33" />
      <circle cx="184" cy="148" r="2.6" fill="#111B33" />
      <path d="M167 158C171 163 179 163 183 158" stroke="#111B33" strokeWidth="2.5" strokeLinecap="round" />
      {/* Arm holding open sketchbook */}
      <path d="M214 214C236 220 250 232 254 246" stroke="#111B33" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M222 232L272 222L280 264L230 274L222 232Z" fill="#FFD43B" stroke="#111B33" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M234 242L262 236M237 254L265 248" stroke="#111B33" strokeWidth="2.2" strokeLinecap="round" />
    </g>

    {/* Right Student Doodle (holding laptop & wearing grad cap / glasses) */}
    <g>
      {/* Body/Sweater */}
      <path
        d="M316 306L322 224C324 198 342 184 368 184H380C406 184 422 200 426 226L432 306"
        fill="#0CA678"
        stroke="#111B33"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sweater stripes */}
      <path d="M326 238H422M322 256H426" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      {/* Hair back */}
      <path
        d="M342 146C334 156 332 182 344 192H404C414 182 414 154 404 144"
        fill="#111B33"
      />
      {/* Neck & Head */}
      <rect x="364" y="164" width="20" height="22" rx="8" fill="#FFE3C8" stroke="#111B33" strokeWidth="2.6" />
      <circle cx="374" cy="144" r="28" fill="#FFE3C8" stroke="#111B33" strokeWidth="2.8" />
      {/* Hair bangs */}
      <path d="M348 138C358 122 386 122 400 138C392 114 356 112 348 138Z" fill="#111B33" />
      {/* Round glasses */}
      <circle cx="364" cy="147" r="7.5" fill="#FFFFFF" fillOpacity="0.6" stroke="#111B33" strokeWidth="2.3" />
      <circle cx="383" cy="147" r="7.5" fill="#FFFFFF" fillOpacity="0.6" stroke="#111B33" strokeWidth="2.3" />
      <path d="M371.5 147H375.5" stroke="#111B33" strokeWidth="2.3" />
      <circle cx="364" cy="147" r="2" fill="#111B33" />
      <circle cx="383" cy="147" r="2" fill="#111B33" />
      <path d="M367 160C371 164 378 164 381 160" stroke="#111B33" strokeWidth="2.4" strokeLinecap="round" />
      {/* Graduation Cap tilted playfully */}
      <g transform="translate(342 94) rotate(-8)">
        <path d="M0 18L36 4L72 18L36 32L0 18Z" fill="#111B33" stroke="#111B33" strokeWidth="2" strokeLinejoin="round" />
        <path d="M62 21V36" stroke="#FFD43B" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="62" cy="38" r="4" fill="#FFD43B" stroke="#111B33" strokeWidth="1.8" />
      </g>
      {/* Laptop held in front */}
      <g transform="translate(268 236)">
        <rect x="0" y="0" width="84" height="54" rx="8" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.8" />
        <rect x="8" y="8" width="68" height="38" rx="4" fill="#DBEAFE" stroke="#111B33" strokeWidth="2" />
        <path d="M18 36V26M30 36V18M42 36V22M54 36V14" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
        <path d="M-8 54H92L86 64H-2L-8 54Z" fill="#CBD5E1" stroke="#111B33" strokeWidth="2.6" strokeLinejoin="round" />
      </g>
    </g>

    {/* Speech bubble with lightbulb idea between them */}
    <g transform="translate(230 112)">
      <path
        d="M12 0H76C82.6 0 88 5.4 88 12V48C88 54.6 82.6 60 76 60H34L18 74V60H12C5.4 60 0 54.6 0 48V12C0 5.4 5.4 0 12 0Z"
        fill="#FFFFFF"
        stroke="#111B33"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Lightbulb inside */}
      <path
        d="M44 12C35.7 12 29 18.5 29 26.5C29 31.8 32 36.3 36.4 38.7V43H51.6V38.7C56 36.3 59 31.8 59 26.5C59 18.5 52.3 12 44 12Z"
        fill="#FFD43B"
        stroke="#111B33"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M38 48H50" stroke="#111B33" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M44 21V31M39 26H49" stroke="#111B33" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  </svg>
);

export const CareerCompassDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 360 230"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hand-drawn career compass and majors doodle"
  >
    <rect width="360" height="230" fill="#F8FAFF" />
    <circle cx="180" cy="118" r="76" fill="#EBF3FF" />
    <circle cx="72" cy="64" r="24" fill="#FFE8E0" />
    <circle cx="292" cy="166" r="28" fill="#D3F9D8" />

    {/* Orbit dashed ring */}
    <circle cx="180" cy="118" r="88" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 8" />

    {/* Central Hand-Drawn Compass */}
    <circle cx="180" cy="118" r="52" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.8" />
    <circle cx="180" cy="118" r="42" stroke="#DCE4F2" strokeWidth="2" strokeDasharray="4 4" />
    {/* Compass needle */}
    <path d="M180 76L194 118L180 126L166 118L180 76Z" fill="#FF6B4A" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M180 160L194 118L180 110L166 118L180 160Z" fill="#2563EB" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
    <circle cx="180" cy="118" r="7" fill="#FFD43B" stroke="#111B33" strokeWidth="2.4" />

    {/* Floating Mini Doodles: Code window (top-left) */}
    <g transform="translate(36 42) rotate(-7)">
      <rect width="66" height="46" rx="8" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.5" />
      <path d="M0 14H66" stroke="#111B33" strokeWidth="2.2" />
      <circle cx="10" cy="7" r="2.2" fill="#FF6B4A" />
      <circle cx="18" cy="7" r="2.2" fill="#FFD43B" />
      <circle cx="26" cy="7" r="2.2" fill="#0CA678" />
      <path d="M18 26L12 31L18 36M48 26L54 31L48 36M36 24L30 38" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Flask (top-right) */}
    <g transform="translate(262 34) rotate(8)">
      <path d="M18 4H34M22 4V20L8 46C6 50 9 54 14 54H38C43 54 46 50 44 46L30 20V4" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 38H38L42 47C43 49 41 51 38 51H14C11 51 9 49 10 47L14 38Z" fill="#0CA678" />
      <circle cx="22" cy="44" r="2.5" fill="#FFFFFF" />
      <circle cx="31" cy="46" r="2" fill="#FFFFFF" />
    </g>

    {/* Art Palette / Star (bottom-left) */}
    <g transform="translate(44 152) rotate(6)">
      <path d="M28 6C13 6 4 16 4 28C4 40 14 48 26 48C31 48 34 45 34 41C34 38 36 36 39 36H44C50 36 54 31 54 25C54 14 42 6 28 6Z" fill="#FFD43B" stroke="#111B33" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="18" cy="22" r="4" fill="#FF6B4A" stroke="#111B33" strokeWidth="1.6" />
      <circle cx="30" cy="17" r="4" fill="#2563EB" stroke="#111B33" strokeWidth="1.6" />
      <circle cx="42" cy="24" r="4" fill="#0CA678" stroke="#111B33" strokeWidth="1.6" />
    </g>

    {/* Graduation Starburst (bottom-right) */}
    <g transform="translate(274 148)">
      <path d="M22 2L27 16L42 18L30 27L34 42L22 33L10 42L14 27L2 18L17 16L22 2Z" fill="#FFD43B" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
    </g>
  </svg>
);

export const EyeshTrophyDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 360 230"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hand-drawn exam score growth and trophy doodle"
  >
    <rect width="360" height="230" fill="#FFFDF7" />
    <circle cx="184" cy="120" r="78" fill="#FFF3BF" />
    <circle cx="76" cy="166" r="28" fill="#EBF3FF" />
    <circle cx="294" cy="64" r="24" fill="#FFE8E0" />

    {/* Rising Bar Chart Card */}
    <g transform="translate(52 62)">
      <rect width="154" height="118" rx="14" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.8" />
      <path d="M22 96H134" stroke="#111B33" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="30" y="64" width="20" height="32" rx="4" fill="#DBEAFE" stroke="#111B33" strokeWidth="2.2" />
      <rect x="62" y="46" width="20" height="50" rx="4" fill="#2563EB" stroke="#111B33" strokeWidth="2.2" />
      <rect x="94" y="24" width="20" height="72" rx="4" fill="#0CA678" stroke="#111B33" strokeWidth="2.2" />
      {/* Upward sketchy arrow */}
      <path d="M24 54C46 46 74 30 116 14" stroke="#FF6B4A" strokeWidth="3" strokeLinecap="round" />
      <path d="M104 12L118 13L112 26" stroke="#FF6B4A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Trophy Doodle */}
    <g transform="translate(226 62)">
      <path
        d="M16 12H72V44C72 60 60 72 44 72C28 72 16 60 16 44V12Z"
        fill="#FFD43B"
        stroke="#111B33"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path d="M16 22H4C4 38 10 46 18 46" stroke="#111B33" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72 22H84C84 38 78 46 70 46" stroke="#111B33" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 72V94" stroke="#111B33" strokeWidth="3" strokeLinecap="round" />
      <rect x="22" y="94" width="44" height="14" rx="5" fill="#2563EB" stroke="#111B33" strokeWidth="2.6" />
      <path d="M44 26L48 36L58 37L50 43L52 53L44 48L36 53L38 43L30 37L40 36L44 26Z" fill="#FFFFFF" stroke="#111B33" strokeWidth="2" strokeLinejoin="round" />
    </g>

    {/* Confetti & Pencil */}
    <path d="M214 40L224 46M294 42L286 52M312 128L324 122" stroke="#FF6B4A" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="240" cy="40" r="4" fill="#2563EB" />
    <circle cx="316" cy="94" r="4.5" fill="#0CA678" />
    <circle cx="44" cy="48" r="4" fill="#FFD43B" stroke="#111B33" strokeWidth="1.6" />
  </svg>
);

export const CampusBuildingDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 360 230"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hand-drawn university campus building and trees doodle"
  >
    <rect width="360" height="230" fill="#F5FBF8" />
    <circle cx="294" cy="54" r="24" fill="#FFD43B" />
    {/* Clouds */}
    <path d="M44 56C44 49 51 45 58 47C62 39 74 39 79 47C86 46 92 51 92 57C92 62 88 65 82 65H52C47 65 44 61 44 56Z" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.3" strokeLinejoin="round" />

    {/* Ground */}
    <path d="M28 190H332" stroke="#111B33" strokeWidth="2.8" strokeLinecap="round" />

    {/* Main Classical + Modern University Building */}
    <g transform="translate(88 58)">
      {/* Side wings */}
      <rect x="0" y="54" width="44" height="78" fill="#EBF3FF" stroke="#111B33" strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="140" y="54" width="44" height="78" fill="#EBF3FF" stroke="#111B33" strokeWidth="2.6" strokeLinejoin="round" />
      {/* Center Hall */}
      <rect x="38" y="34" width="108" height="98" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.8" strokeLinejoin="round" />
      {/* Roof Pediment */}
      <path d="M28 36L92 4L156 36H28Z" fill="#2563EB" stroke="#111B33" strokeWidth="2.8" strokeLinejoin="round" />
      <circle cx="92" cy="22" r="6" fill="#FFD43B" stroke="#111B33" strokeWidth="2" />
      {/* Flag on top */}
      <path d="M92 4V-14" stroke="#111B33" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M92 -14L112 -8L92 -2Z" fill="#FF6B4A" stroke="#111B33" strokeWidth="2" strokeLinejoin="round" />
      {/* Columns */}
      <rect x="50" y="48" width="12" height="84" fill="#F8FAFC" stroke="#111B33" strokeWidth="2.2" />
      <rect x="122" y="48" width="12" height="84" fill="#F8FAFC" stroke="#111B33" strokeWidth="2.2" />
      {/* Arch Door */}
      <path d="M76 132V98C76 89 83 82 92 82C101 82 108 89 108 98V132H76Z" fill="#FF6B4A" stroke="#111B33" strokeWidth="2.6" />
      {/* Windows */}
      <rect x="14" y="70" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#111B33" strokeWidth="2" />
      <rect x="14" y="100" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#111B33" strokeWidth="2" />
      <rect x="154" y="70" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#111B33" strokeWidth="2" />
      <rect x="154" y="100" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#111B33" strokeWidth="2" />
      <rect x="78" y="52" width="28" height="18" rx="3" fill="#DBEAFE" stroke="#111B33" strokeWidth="2" />
    </g>

    {/* Sketchy Trees */}
    <g transform="translate(36 122)">
      <path d="M22 68V42" stroke="#111B33" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="22" cy="28" r="20" fill="#0CA678" stroke="#111B33" strokeWidth="2.6" />
      <path d="M14 26C17 20 24 18 28 22" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </g>
    <g transform="translate(284 128)">
      <path d="M20 62V38" stroke="#111B33" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="20" cy="24" r="18" fill="#51CF66" stroke="#111B33" strokeWidth="2.6" />
    </g>
  </svg>
);

export const GlobalScholarshipDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 360 230"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hand-drawn global scholarship globe and paper airplane doodle"
  >
    <rect width="360" height="230" fill="#FFF8F5" />
    <circle cx="176" cy="118" r="78" fill="#FFE8E0" />
    <circle cx="292" cy="164" r="24" fill="#EBF3FF" />
    <circle cx="64" cy="60" r="22" fill="#FFF3BF" />

    {/* Flight loop trail */}
    <path
      d="M52 162C88 194 176 202 238 156C276 128 286 82 264 56"
      stroke="#2563EB"
      strokeWidth="2.4"
      strokeDasharray="6 7"
      strokeLinecap="round"
    />

    {/* Hand-Drawn Globe */}
    <g transform="translate(114 58)">
      <circle cx="62" cy="62" r="54" fill="#DBEAFE" stroke="#111B33" strokeWidth="2.8" />
      {/* Continents */}
      <path
        d="M34 36C44 28 62 28 68 38C74 48 64 56 54 62C44 68 34 62 28 52C24 44 28 40 34 36Z"
        fill="#0CA678"
        stroke="#111B33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M78 52C92 48 106 58 104 72C102 86 86 94 74 86C66 80 68 56 78 52Z"
        fill="#0CA678"
        stroke="#111B33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Latitude & Longitude lines */}
      <ellipse cx="62" cy="62" rx="28" ry="54" stroke="#111B33" strokeWidth="1.6" strokeDasharray="4 5" />
      <path d="M10 62H114" stroke="#111B33" strokeWidth="1.6" strokeDasharray="4 5" />
    </g>

    {/* Paper Plane */}
    <g transform="translate(242 26) rotate(12)">
      <path d="M0 24L54 6L22 44L16 29L0 24Z" fill="#FF6B4A" stroke="#111B33" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M54 6L16 29" stroke="#111B33" strokeWidth="2.2" strokeLinecap="round" />
    </g>

    {/* Graduation Cap (top-left) */}
    <g transform="translate(46 44) rotate(-14)">
      <path d="M0 16L32 4L64 16L32 28L0 16Z" fill="#111B33" stroke="#111B33" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M14 21V34C14 34 22 40 32 40C42 40 50 34 50 34V21" fill="#2563EB" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M56 18V32" stroke="#FFD43B" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="56" cy="34" r="3.5" fill="#FFD43B" stroke="#111B33" strokeWidth="1.6" />
    </g>

    {/* Passport / Ticket Card (bottom-right) */}
    <g transform="translate(254 134) rotate(8)">
      <rect width="54" height="66" rx="8" fill="#2563EB" stroke="#111B33" strokeWidth="2.6" />
      <circle cx="27" cy="30" r="12" stroke="#FFD43B" strokeWidth="2.2" />
      <path d="M16 52H38" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </svg>
);

export const StudyDeskDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 360 230"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hand-drawn student study desk with laptop, coffee, and headphones doodle"
  >
    <rect width="360" height="230" fill="#F6F9FE" />
    <circle cx="182" cy="116" r="76" fill="#EBF3FF" />
    <circle cx="66" cy="164" r="24" fill="#D3F9D8" />
    <circle cx="300" cy="64" r="22" fill="#FFF3BF" />

    {/* Open Laptop */}
    <g transform="translate(106 46)">
      <rect x="8" y="0" width="132" height="86" rx="10" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.8" />
      <rect x="18" y="10" width="112" height="66" rx="5" fill="#EFF6FF" stroke="#111B33" strokeWidth="2" />
      {/* Progress bars & donut on screen */}
      <circle cx="48" cy="43" r="18" stroke="#2563EB" strokeWidth="6" strokeDasharray="82 32" />
      <rect x="78" y="24" width="40" height="8" rx="4" fill="#0CA678" />
      <rect x="78" y="39" width="32" height="8" rx="4" fill="#FF6B4A" />
      <rect x="78" y="54" width="42" height="8" rx="4" fill="#FFD43B" />
      {/* Keyboard deck */}
      <path d="M0 86H148L158 112H-10L0 86Z" fill="#E2E8F0" stroke="#111B33" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M22 96H126M34 104H114" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />
    </g>

    {/* Headphones (left) */}
    <g transform="translate(30 98) rotate(-14)">
      <path d="M12 40V26C12 12 23 2 36 2C49 2 60 12 60 26V40" stroke="#111B33" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="4" y="34" width="16" height="28" rx="8" fill="#0CA678" stroke="#111B33" strokeWidth="2.6" />
      <rect x="52" y="34" width="16" height="28" rx="8" fill="#0CA678" stroke="#111B33" strokeWidth="2.6" />
    </g>

    {/* Iced Coffee / Matcha Cup (right) */}
    <g transform="translate(278 106) rotate(6)">
      <path d="M18 0L24 24" stroke="#FF6B4A" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M6 22H46L41 78C40.5 82 37 85 33 85H19C15 85 11.5 82 11 78L6 22Z" fill="#D3F9D8" stroke="#111B33" strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="2" y="16" width="48" height="8" rx="4" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.4" />
      <rect x="14" y="42" width="10" height="10" rx="2" fill="#FFFFFF" stroke="#111B33" strokeWidth="1.8" />
      <rect x="27" y="54" width="10" height="10" rx="2" fill="#FFFFFF" stroke="#111B33" strokeWidth="1.8" />
    </g>

    {/* Sticky Note & Star */}
    <g transform="translate(46 36) rotate(-8)">
      <rect width="42" height="42" rx="4" fill="#FFD43B" stroke="#111B33" strokeWidth="2.4" />
      <path d="M10 15H32M10 24H26M10 33H22" stroke="#111B33" strokeWidth="2.2" strokeLinecap="round" />
    </g>
    <path d="M294 52L297 60L305 63L297 66L294 74L291 66L283 63L291 60L294 52Z" fill="#FF6B4A" stroke="#111B33" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const MajorsRocketDoodle: React.FC<DoodleProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 360 210"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hand-drawn career launch rocket and diploma doodle"
  >
    <rect width="360" height="210" fill="#F8FAFF" />
    <circle cx="180" cy="108" r="74" fill="#EBF3FF" />
    <circle cx="290" cy="62" r="22" fill="#FFF3BF" />
    <circle cx="74" cy="150" r="24" fill="#FFE8E0" />

    {/* Dotted launch path */}
    <path d="M74 176C116 144 146 116 184 82" stroke="#FF6B4A" strokeWidth="2.6" strokeDasharray="6 7" strokeLinecap="round" />

    {/* Sketchy Rocket */}
    <g transform="translate(158 34) rotate(35)">
      <path d="M24 0C42 18 46 44 46 68H2C2 44 6 18 24 0Z" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M24 0C32 9 37 18 40 28H8C11 18 16 9 24 0Z" fill="#FF6B4A" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="24" cy="44" r="9" fill="#2563EB" stroke="#111B33" strokeWidth="2.4" />
      <path d="M2 52L-12 72H2V52Z" fill="#FFD43B" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M46 52L60 72H46V52Z" fill="#FFD43B" stroke="#111B33" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M16 68C16 80 24 88 24 88C24 88 32 80 32 68" fill="#FF6B4A" stroke="#111B33" strokeWidth="2.2" strokeLinejoin="round" />
    </g>

    {/* Diploma Scroll (left) */}
    <g transform="translate(46 60) rotate(-10)">
      <rect width="74" height="32" rx="16" fill="#FFFFFF" stroke="#111B33" strokeWidth="2.6" />
      <rect x="28" y="-2" width="16" height="36" rx="3" fill="#0CA678" stroke="#111B33" strokeWidth="2.2" />
      <path d="M32 34L26 48L36 42L46 48L40 34" fill="#0CA678" stroke="#111B33" strokeWidth="2.2" strokeLinejoin="round" />
    </g>

    {/* Stars */}
    <path d="M286 52L289 61L298 64L289 67L286 76L283 67L274 64L283 61L286 52Z" fill="#FFD43B" stroke="#111B33" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M274 144L276 151L283 153L276 155L274 162L272 155L265 153L272 151L274 144Z" fill="#0CA678" stroke="#111B33" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
