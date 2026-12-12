import { useId } from "react";

type Props = { animal: "squirrel" | "bee" | "beaver" | "camel" };

const colors = {
  squirrel: ["#ffe4be", "#fff7cd", "#eed9aa", "#c5d998", "#92ba80", "#608e72"],
  bee: ["#bcebe7", "#fff9e2", "#dbd8ee", "#d0e499", "#9dce8f", "#62a98b"],
  beaver: ["#cadffa", "#f0efff", "#c4cced", "#a9cacf", "#81b7b2", "#548a92"],
  camel: ["#ffd7bc", "#fff3c7", "#f5c2a0", "#f3ca8d", "#efa877", "#ce7964"],
};

function Cloud({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      fill="white" opacity=".58"
      d="M0 30Q4 19 24 20C21 3 48 -4 57 13C73 -14 106 7 103 20Q125 17 130 30Q80 35 0 30Z"
    />
  );
}

function Pine({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill="#64879a" d="M-5 0L0 -120L5 0Z" />
      <path fill="#71aaa8" d="M0 -155Q-8 -123 -30 -96L-16 -99Q-22 -80 -39 -60L-22 -64L-49 -24Q-20 -13 0 -21Q20 -13 49 -24L22 -64L39 -60Q22 -80 16 -99L30 -96Q8 -123 0 -155Z" />
      <path fill="#55899d" opacity=".55" d="M0 -155Q8 -123 30 -96L16 -99Q22 -80 39 -60L22 -64L49 -24Q20 -13 0 -21L13 -32L0 -31Z" />
    </g>
  );
}

function Palm() {
  return (
    <g>
      <path fill="#ae735b" d="M-13 0Q-5 -93 32 -144L40 -142Q12 -80 12 0Z" />
      <path fill="none" stroke="#e9a363" strokeWidth="5" d="M-9 -24L10 -30M-3 -57L13 -62M9 -91L22 -94M20 -118L29 -121" />
      <g transform="translate(36 -141)">
        {[-92, -56, -24, 9, 48, 83].map((angle, i) => (
          <path key={angle} transform={`rotate(${angle})`} fill={i % 2 ? "#438f7b" : "#71b28b"}
            d="M0 0Q-26 -45 -3 -79L-1 -65L4 -74Q18 -49 12 -32L8 -37Q12 -16 0 0Z" />
        ))}
        <circle cx="-4" cy="3" r="9" fill="#915347" />
        <circle cx="7" cy="9" r="7" fill="#c5714e" />
      </g>
    </g>
  );
}

function Oak() {
  return (
    <g>
      <path fill="#b77e56" d="M-22 420Q29 328 13 201L-20 142V52L33 141Q31 75 13 -15H90L69 104Q106 95 132 46Q133 107 65 134Q31 371 107 422Z" />
      <path stroke="#e1ac6c" strokeWidth="9" strokeLinecap="round" fill="none" d="M44 101Q54 151 38 216M44 286Q45 331 58 365" />
      <path fill="#e69f56" d="M0 184Q52 187 49 143Q96 156 112 102Q164 119 171 70Q226 82 245 -10H-20Z" />
      <path fill="#f3bf60" d="M0 137Q34 151 53 89Q92 110 107 64Q152 77 165 30Q220 66 284 -9H0Z" />
      <path fill="#ffda77" d="M0 72Q43 93 60 39Q118 55 145 -8H0Z" />
      <path fill="#d77e4c" d="M16 116Q8 91 38 90Q39 114 16 116M69 121Q61 97 91 96Q92 119 69 121M124 54Q107 37 130 27Q147 39 124 54" />
    </g>
  );
}

function Blossom({ x, y, size, pink }: { x: number; y: number; size: number; pink: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-12 95Q-18 29 0 0" fill="none" stroke="#57907b" strokeWidth="5" />
      <path fill="#5fa884" d="M-14 65Q-45 60 -49 31Q-20 35 -14 65M-13 53Q22 57 26 26Q-1 24 -13 53" />
      {[0, 60, 120, 180, 240, 300].map(angle => (
        <ellipse key={angle} transform={`rotate(${angle})`} cx="0" cy="-15" rx="10" ry="15" fill={pink ? "#ffa9b7" : "#fff8de"} />
      ))}
      <circle r="12" fill="#e7904c" />
      <circle cy="-2" r="10" fill="#ffcf54" />
    </g>
  );
}

/** Leave the middle of the scene quiet so objects stay easy to track. */
export function Habitat({ animal }: Props) {
  const id = useId().replace(/:/g, "");
  const [sky, light, peaks, far, near, edge] = colors[animal];
  return (
    <svg aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 900 450" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".75" stopColor={light} />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H900V450H0Z" />
      <g transform="translate(742 87)" fill="#fffbd7">
        <circle r="76" opacity=".23" />
        <circle r="58" opacity=".46" />
        <circle r="43" />
      </g>
      <Cloud x={99} y={84} size={1.25} />
      <Cloud x={364} y={28} size={.7} />
      <Cloud x={686} y={102} size={1.4} />
      <path fill={peaks} opacity=".65" d="M0 182Q60 94 174 205T338 238Q405 201 524 264Q592 288 690 212T900 166V450H0Z" />
      <path fill={far} d="M0 220Q93 203 216 280T491 304Q576 263 676 270T900 216V450H0Z" />
      <path fill={near} d="M0 305Q139 269 321 331T622 345Q780 302 900 304V450H0Z" />
      {animal === "squirrel" && (
        <>
          <path fill="#fcdeb0" d="M454 356Q387 340 306 325Q407 338 482 352C606 377 376 389 649 450H313C254 394 615 389 454 356" />
          <Oak />
          <g transform="translate(900 -30) scale(-.92 1.07)"><Oak /></g>
        </>
      )}
      {animal === "bee" && (
        <>
          <path fill="#faeeab" opacity=".8" d="M0 266Q66 241 172 271T311 313Q201 296 129 311T0 339Z" />
          <path fill="#ead7f3" d="M900 214Q853 221 781 259T627 310Q713 293 791 303T900 284Z" />
          <Blossom x={47} y={296} size={1.55} pink />
          <Blossom x={120} y={356} size={1} pink={false} />
          <Blossom x={837} y={306} size={1.4} pink={false} />
          <Blossom x={889} y={282} size={1.8} pink />
        </>
      )}
      {animal === "beaver" && (
        <>
          <path d="M0 295L114 127L151 174L217 84L365 299Z" fill="#a7bbd9" />
          <path d="M114 127L146 168L113 155L81 175ZM217 84L276 170L226 145L211 166L182 147L152 174Z" fill="#f5f8ff" />
          <path d="M0 315Q200 295 409 330T900 313V450H0Z" fill="#93d6df" />
          <path stroke="#d4f7f1" strokeWidth="5" strokeLinecap="round" d="M170 341H222M237 341H247M112 364H170M661 366H708M724 366H750M588 389H640" />
          <Pine x={124} y={342} size={1.05} />
          <Pine x={45} y={368} size={1.65} />
          <Pine x={785} y={333} size={.85} />
          <Pine x={872} y={373} size={1.8} />
        </>
      )}
      {animal === "camel" && (
        <>
          <path d="M0 288Q152 272 319 331Q156 296 0 365ZM900 208Q832 219 730 295Q817 255 900 265Z" fill="#ffd899" />
          <path d="M0 343Q109 320 257 361Q293 378 214 391L0 420Z" fill="#86d5ce" />
          <path stroke="#d2f6db" strokeWidth="4" strokeLinecap="round" d="M32 355H87M100 355H111M155 371H212" />
          <g transform="translate(29 345)"><Palm /></g>
          <g transform="translate(94 341) scale(.57)"><Palm /></g>
          <g transform="translate(894 377) scale(-.9 .9)"><Palm /></g>
        </>
      )}
      <path fill={edge} d="M0 343Q100 357 182 396T472 427Q713 426 798 380Q858 354 900 362V450H0Z" />
      {[0, 1].map(side => (
        <g key={side} transform={side ? "translate(900 0) scale(-1 1)" : undefined}>
          <path fill={near} d="M75 441Q25 413 25 379Q68 382 75 441M75 441Q64 380 96 367Q116 401 75 441M77 444Q112 402 160 411Q143 446 77 444" />
          <path fill={far} d="M133 437Q141 414 168 421Q160 440 133 437M164 445Q189 418 214 436Q192 453 164 445" />
          <circle fill={light} cx="35" cy="412" r="6" />
          <circle fill={light} cx="20" cy="422" r="4" />
        </g>
      ))}
    </svg>
  );
}

/** The collection target, drawn separately from the scenery for positioning. */
export function Stash({ animal }: Props) {
  return (
    <svg aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 96 96" stroke="#653e32" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="48" cy="85" rx="45" ry="8" fill="#253b48" opacity=".22" stroke="none" />
      {animal === "squirrel" && (
        <>
          <path fill="#b67545" d="M19 18H76L74 43L87 35L92 44L76 60Q77 75 90 83Q76 90 60 83L47 89L32 83Q18 89 6 84Q20 76 19 18Z" />
          <path fill="#f5c584" d="M19 18Q29 2 76 10Q87 26 43 27Q19 27 19 18Z" />
          <ellipse cx="49" cy="17" rx="16" ry="4" fill="none" stroke="#c7844b" />
          <ellipse cx="46" cy="52" rx="22" ry="24" fill="#e9a660" />
          <ellipse cx="46" cy="52" rx="17" ry="19" fill="#452b33" />
          <path fill="#90cd64" d="M74 37Q64 19 89 15Q93 34 74 37Z" />
          <path fill="none" d="M31 70L25 79M68 35L69 43M61 74L65 82" />
        </>
      )}
      {animal === "bee" && (
        <>
          <path fill="#fba72a" d="M26 27Q24 11 47 10Q70 10 69 27Z" />
          <rect x="17" y="23" width="62" height="19" rx="10" fill="#ffcf45" />
          <rect x="10" y="37" width="76" height="20" rx="10" fill="#ffd94b" />
          <rect x="7" y="52" width="82" height="21" rx="11" fill="#ffbb27" />
          <rect x="10" y="68" width="76" height="17" rx="8" fill="#f69525" />
          <path fill="#543033" d="M33 73V58C33 38 63 38 63 58V73Z" />
          <path stroke="#fff4a8" strokeWidth="4" d="M28 29H42M20 44H27M39 17H48" />
        </>
      )}
      {animal === "beaver" && (
        <>
          <path fill="#ac7049" d="M7 79Q18 23 48 22Q78 23 89 79Z" />
          <path fill="#563334" d="M32 78V67C32 45 64 45 64 67V78Z" />
          <path d="M9 65L52 22M40 23L86 67M9 76L36 48M61 50L87 79M23 33L77 44M27 44L68 30" strokeWidth="11" />
          <path d="M9 65L52 22M40 23L86 67M9 76L36 48M61 50L87 79M23 33L77 44M27 44L68 30" stroke="#dba065" strokeWidth="6" />
          <path fill="#72cfdd" stroke="#346480" d="M4 78Q17 71 30 78T58 78T92 78L88 86Q51 93 7 86Z" />
          <path stroke="#f8ffff" strokeWidth="3" d="M22 82H30M51 85H63" />
        </>
      )}
      {animal === "camel" && (
        <>
          <path fill="#f6b355" d="M12 41L20 80Q48 92 76 80L84 41Z" />
          <path fill="#ffdc8c" fillRule="evenodd" d="M8 40C8 24 88 24 88 40C88 58 8 58 8 40ZM16 40C16 50 80 50 80 40C80 30 16 30 16 40Z" />
          <ellipse cx="48" cy="40" rx="32" ry="7" fill="#613834" />
          <path fill="none" strokeWidth="8" d="M20 40C20 -3 76 -3 76 40" />
          <path fill="none" stroke="#f2bc6e" strokeWidth="3" d="M20 40C20 -3 76 -3 76 40" />
          <path fill="#2caaa1" d="M15 56Q48 65 81 56L78 69Q48 79 18 69Z" />
          <path stroke="#ffedaa" strokeWidth="3" fill="none" d="M23 63L31 69L39 66L48 71L57 66L65 69L73 63" />
        </>
      )}
    </svg>
  );
}
