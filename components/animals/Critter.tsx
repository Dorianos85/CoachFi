import type { ReactNode } from "react";

export type Animal = "squirrel" | "bee" | "beaver" | "camel";
type Props = { animal: Animal; className?: string };

const ink = "#391f32";
const cream = "#fff2ce";

function Sticker({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      className={className}
      fill={ink}
      stroke={ink}
      strokeWidth="3.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

function Eyes({ x, y, gap = 14 }: { x: number; y: number; gap?: number }) {
  return (
    <g stroke="none">
      {[-gap, gap].map(dx => (
        <g key={dx} transform={`translate(${x + dx} ${y})`}>
          <ellipse cx={dx < 0 ? -6 : 6} cy="9" rx="6.5" ry="3.5" fill="#ff8275" />
          <ellipse rx="7.5" ry="9.5" fill="white" />
          <ellipse rx="6.5" ry="8.5" fill={ink} />
          <circle cx="-2" cy="-3.5" r="2.8" fill="white" />
          <circle cx="2.5" cy="3" r="1.4" fill="#ffd797" />
        </g>
      ))}
    </g>
  );
}

function Squirrel() {
  return (
    <>
      {/* Curled brush behind the raised paw */}
      <path fill="#de5027" d="M56 87Q42 74 61 54C36 32 55 5 75 6L68 11C96 7 104 40 85 48C72 54 62 37 74 31C61 31 60 49 81 56C105 64 95 100 56 87Z" />
      <path fill="#ff983f" stroke="none" d="M60 25Q72 10 87 22Q95 29 89 39Q84 16 60 25M75 61Q95 64 87 78Q86 68 75 61" />
      <path fill="#fc7934" d="M25 67Q11 56 6 65T19 83Q16 94 32 93L52 92Q70 95 63 81Q79 70 72 61T53 67Z" />
      <ellipse cx="41" cy="80" rx="14" ry="12" stroke="none" fill={cream} />
      <path fill="#ffb167" d="M13 95Q9 84 22 83Q32 83 32 95ZM50 95Q48 83 60 83Q72 85 68 95Z" />
      <g transform="rotate(-7 40 44)">
        <path fill="#ff8638" d="M15 33Q7 21 17 7L19 13L23 10L32 23Q39 20 47 23Q50 11 56 8L57 13L63 9Q69 23 62 35Q82 51 66 64C54 77 19 75 9 60Q0 46 15 33Z" />
        <path fill="#be4131" stroke="none" d="M18 29L18 17L27 25ZM52 24L60 17L59 29Z" />
        <path fill={cream} stroke="none" d="M9 49Q19 37 38 53Q55 39 70 49C74 77 9 79 9 49" />
        <path fill="#ffca70" stroke="none" d="M25 34Q31 23 46 27Q33 28 25 34" />
        <Eyes x={39} y={44} />
        <path d="M35 53Q39 51 43 53L39 56Z" strokeWidth="2" />
        <path d="M32 58Q39 66 46 58" fill="none" strokeWidth="3" />
      </g>
    </>
  );
}

function Bee() {
  return (
    <>
      <path fill="#a2e8ff" d="M38 61C1 6-14 68 25 68C-1 75 23 97 38 61ZM62 61C99 6 114 68 75 68C101 75 77 97 62 61Z" />
      <path fill="none" stroke="white" d="M10 55Q8 40 21 48M90 55Q92 40 79 48" />
      <path d="M39 32Q39 12 27 10M61 32Q61 12 73 10" fill="none" />
      <circle cx="26" cy="10" r="4" />
      <circle cx="74" cy="10" r="4" />
      <path d="M43 86L50 96L57 86Z" />
      <path fill="#ffba25" d="M26 56C19 95 72 107 75 56Z" />
      <path d="M28 70Q50 81 73 70L70 79Q50 89 30 79Z" stroke="none" />
      <g transform="rotate(6 50 42)">
        <path fill="#ffda40" d="M50 20C90 19 99 72 50 71C1 72 10 19 50 20Z" />
        <path d="M29 36Q35 26 49 26" fill="none" stroke="#fff499" strokeWidth="5" />
        <Eyes x={50} y={45} gap={16} />
        <path d="M43 54Q50 57 57 54C54 66 46 66 43 54Z" strokeWidth="2" />
        <path d="M47 60Q49 57 53 60Q50 64 47 60" fill="#ff8189" stroke="none" />
      </g>
      <ellipse cx="29" cy="68" rx="6" ry="8" transform="rotate(-32 29 68)" />
      <ellipse cx="71" cy="68" rx="6" ry="8" transform="rotate(32 71 68)" />
    </>
  );
}

function Beaver() {
  return (
    <>
      <path d="M36 87C1 98-6 59 12 52C27 46 27 72 36 87Z" fill="#875153" />
      <path d="M9 61L24 74M7 72L18 82M8 73L20 60M16 82L29 69" strokeWidth="2.6" fill="none" />
      <path d="M26 57Q14 91 37 92H74Q95 88 82 57Z" fill="#ad6132" />
      <ellipse cx="55" cy="80" rx="19" ry="12" fill="#ffc985" stroke="none" />
      <path d="M24 95Q20 82 35 83Q45 84 43 95ZM67 95Q65 82 77 83Q90 83 87 95Z" fill="#834438" />
      <circle cx="28" cy="24" r="13" fill="#c47b40" />
      <circle cx="82" cy="24" r="13" fill="#c47b40" />
      <path d="M25 24Q22 18 30 21M80 21Q87 18 85 24" fill="none" stroke="#723934" />
      <path d="M21 39Q23 19 45 16L41 9Q51 9 56 14L62 7L63 16Q86 19 89 40C110 77 1 85 21 39Z" fill="#cf8448" />
      <path d="M29 35Q32 23 46 22Q39 24 29 35" fill="#fcb875" stroke="none" />
      <Eyes x={55} y={39} gap={17} />
      <path d="M44 56L46 71Q55 74 64 71L66 56Z" fill="white" strokeWidth="3" />
      <path d="M55 60V71" strokeWidth="2" />
      <path d="M55 57C45 70 29 55 43 48Q55 42 67 48C81 55 65 70 55 57Z" fill={cream} strokeWidth="2.6" />
      <path d="M47 46Q55 41 63 46Q55 59 47 46Z" strokeWidth="2" />
      <path d="M51 46L55 45" stroke="#ffba9a" strokeWidth="2" />
      <path d="M26 64C22 83 48 87 43 70Q41 66 36 67M84 64C88 83 62 87 67 70Q69 66 74 67" fill="#ad6132" />
    </>
  );
}

function Camel() {
  return (
    <>
      <path fill="#d88a39" d="M41 94Q35 64 53 64C65 65 63 47 74 48Q92 49 93 71L91 94H80L77 83H63L61 94Z" />
      <path fill="#ee4664" d="M61 62Q72 62 78 54Q85 63 91 61L92 72Q77 82 60 72Z" strokeWidth="3" />
      <path d="M69 66L76 71L84 64" fill="none" stroke="#ffdd6b" />
      <path d="M22 51Q24 70 18 83Q17 91 27 91L28 96H39L42 87L45 96H56L58 53" fill="#f0ad50" />
      <path d="M21 72L55 77L36 89Z" fill="#22c8c0" strokeWidth="3" />
      <g transform="rotate(-6 41 42)">
        <path fill="#f6af4a" d="M21 25Q4 10 6 24Q7 36 17 36Q10 59 40 65Q71 60 64 36Q76 35 76 21Q75 13 61 25Q56 17 48 17Q58 8 45 8L37 13L33 5Q24 7 30 18Q24 19 21 25Z" />
        <path d="M10 24L15 29M71 24L66 29" stroke="#d57249" strokeWidth="3" />
        <Eyes x={41} y={35} gap={13} />
        <path d="M23 30L19 26M59 30L63 26" strokeWidth="3" />
        <path fill="#ffe2a6" d="M12 56Q13 42 30 43L41 46L52 43Q71 42 70 57C70 79 12 79 12 56Z" />
        <path d="M28 51L32 54M54 51L50 54" strokeWidth="4.5" />
        <path d="M29 60Q41 69 53 60" strokeWidth="3" fill="none" />
      </g>
    </>
  );
}

const characters = { squirrel: Squirrel, bee: Bee, beaver: Beaver, camel: Camel };

export function Critter({ animal, className }: Props) {
  const Character = characters[animal];
  return <Sticker className={className}><Character /></Sticker>;
}

const treats: Record<Animal, ReactNode> = {
  squirrel: (
    <g transform="rotate(15 50 50)">
      <path d="M49 32Q49 4 85 5Q80 33 49 32Z" fill="#98de4a" />
      <path d="M49 34L38 15M49 32L67 18" />
      <path d="M50 95C-8 84 5 25 50 26C95 25 108 84 50 95Z" fill="#db7532" />
      <path d="M48 91Q78 69 72 41Q100 71 48 91" fill="#ad4529" stroke="none" />
      <path d="M16 46Q25 23 50 26Q74 24 84 46Q51 35 16 46Z" fill="#ffcb7a" />
      <path d="M26 64Q25 56 32 52" stroke={cream} strokeWidth="8" fill="none" />
    </g>
  ),
  bee: (
    <>
      <path d="M50 5C43 23 14 42 14 61A36 34 0 0 0 86 61C86 42 57 23 50 5Z" fill="#ffbd13" />
      <path d="M25 73Q67 91 74 46Q91 87 49 90Q33 89 25 73" fill="#ff8019" stroke="none" />
      <path d="M29 57Q30 49 43 36" stroke="#fff8b6" strokeWidth="9" fill="none" />
      <path d="M71 9L75 21L87 25L75 29L71 41L67 29L55 25L67 21Z" fill="#fff9cd" strokeWidth="3" />
    </>
  ),
  beaver: (
    <>
      <path d="M9 78L41 44L33 18L43 14L52 35L73 11L87 24L64 47L85 44L87 55L53 61L24 92Z" fill="#bc6b39" />
      <path d="M54 40L75 18M26 71L44 51" fill="none" stroke="#ffc384" strokeWidth="5" />
      <path d="M48 45Q8 47 8 11Q43 10 48 45Z" fill="#90db44" />
      <path d="M53 59Q96 52 95 85Q64 93 53 59Z" fill="#8cde49" />
      <path d="M23 25L46 43M56 60L77 73" fill="none" stroke="#41672e" strokeWidth="4" />
      <ellipse cx="17" cy="85" rx="11" ry="7" transform="rotate(44 17 85)" fill="#ffda87" />
    </>
  ),
  camel: (
    <g transform="rotate(27 50 50)">
      <path d="M52 22Q48 14 56 5" fill="none" strokeWidth="8" />
      <path d="M75 38C75 16 30 8 25 39C20 63 17 95 48 95Q83 95 75 38Z" fill="#ba4636" />
      <path d="M67 33Q67 49 58 66Q55 79 39 89Q81 96 67 33" fill="#832e32" stroke="none" />
      <path d="M32 24Q51 8 70 24L59 25L53 33L44 26Z" fill="#fbb738" />
      <path d="M35 56Q35 43 40 38" stroke="#ffbd80" fill="none" strokeWidth="8" />
      <path d="M55 40Q54 59 43 71" fill="none" stroke="#76252d" strokeWidth="4" />
    </g>
  ),
};

export function Food({ animal, className }: Props) {
  return <Sticker className={className}><g strokeWidth="5">{treats[animal]}</g></Sticker>;
}
