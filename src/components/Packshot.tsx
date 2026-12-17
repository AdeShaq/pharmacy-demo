/**
 * Drawn packshots, one shape per kind of pack, so the catalogue needs no stock photography
 * and every product page stays a few kilobytes on mobile data.
 */
type Props = { style: string; color: string; brand: string; strength: string; slug?: string; className?: string };

const hex = (c: string) => c.replace("#", "").match(/.{2}/g)!.map((h) => parseInt(h, 16));
const mix = (c: string, to: number[], t: number) =>
  "#" + hex(c).map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, "0")).join("");
const shade = (c: string, t = 0.3) => mix(c, [0, 0, 0], t);
const tint = (c: string, t = 0.55) => mix(c, [255, 255, 255], t);
const lightText = (c: string) => { const [r, g, b] = hex(c); return 0.299 * r + 0.587 * g + 0.114 * b < 170; };

const FONT = "var(--font-public-sans), system-ui, sans-serif";
const fit = (s: string, max: number) => (s.length > 12 ? max * 0.62 : s.length > 8 ? max * 0.8 : max);
const short = (s: string) => s.split(" / ")[0].replace(" per dose", "");

function Label({ x, y, w, brand, strength, on, big = 18 }: { x: number; y: number; w: number; brand: string; strength: string; on: string; big?: number }) {
  const ink = lightText(on) ? "#fff" : "#16202b";
  const s = short(strength);
  return (
    <g fontFamily={FONT} fill={ink} textAnchor="middle">
      <text x={x + w / 2} y={y} fontSize="9.5" fontWeight="700" opacity=".9">{brand}</text>
      {s.length <= 16 && <text x={x + w / 2} y={y + big + 2} fontSize={fit(s, big)} fontWeight="800">{s}</text>}
    </g>
  );
}

export function Packshot({ style, color, brand, strength, slug = "", className = "" }: Props) {
  const dark = shade(color);
  const light = tint(color);
  const white = "#ffffff";
  const edge = "#cdd5d0";
  let body: React.ReactNode;

  switch (style) {
    case "bottle":
      body = <>
        <rect x="60" y="22" width="40" height="24" rx="4" fill={dark} />
        <rect x="65" y="44" width="30" height="12" fill="#eef1ef" stroke={edge} />
        <rect x="40" y="54" width="80" height="126" rx="16" fill={white} stroke={edge} strokeWidth="1.5" />
        <rect x="110" y="62" width="5" height="110" rx="2.5" fill="#eef1ef" />
        <rect x="40" y="84" width="80" height="70" fill={color} />
        <Label x={40} y={106} w={80} brand={brand} strength={strength} on={color} big={16} />
      </>;
      break;
    case "tube":
      body = <>
        <rect x="46" y="18" width="68" height="12" rx="2" fill="#dfe4e1" />
        <path d="M48 30h64l8 118H40z" fill={white} stroke={edge} strokeWidth="1.5" />
        <path d="M45 70h70l3 46H42z" fill={color} />
        <Label x={40} y={88} w={80} brand={brand} strength={strength} on={color} big={16} />
        <path d="M40 148h80l-14 12H54z" fill={light} />
        <rect x="62" y="158" width="36" height="24" rx="4" fill={dark} />
      </>;
      break;
    case "dropper":
      body = <>
        <path d="M76 30h8l6 52H70z" fill={dark} />
        <rect x="64" y="78" width="32" height="14" rx="3" fill={dark} />
        <rect x="52" y="90" width="56" height="90" rx="12" fill={white} stroke={edge} strokeWidth="1.5" />
        <rect x="52" y="112" width="56" height="50" fill={color} />
        <Label x={52} y={130} w={56} brand={brand} strength={strength} on={color} big={14} />
      </>;
      break;
    case "spray":
      body = <>
        <rect x="74" y="22" width="12" height="20" rx="4" fill={dark} />
        <rect x="66" y="40" width="28" height="34" rx="6" fill={dark} />
        <rect x="50" y="72" width="60" height="108" rx="14" fill={white} stroke={edge} strokeWidth="1.5" />
        <rect x="50" y="98" width="60" height="58" fill={color} />
        <Label x={50} y={118} w={60} brand={brand} strength={strength} on={color} big={15} />
      </>;
      break;
    case "pump":
      body = <>
        <rect x="62" y="34" width="46" height="14" rx="4" fill={dark} />
        <rect x="104" y="37" width="20" height="8" rx="3" fill={dark} />
        <rect x="74" y="46" width="14" height="24" fill={dark} />
        <rect x="46" y="68" width="70" height="112" rx="16" fill={white} stroke={edge} strokeWidth="1.5" />
        <rect x="46" y="96" width="70" height="60" fill={color} />
        <Label x={46} y={116} w={70} brand={brand} strength={strength} on={color} big={16} />
      </>;
      break;
    case "tub":
      body = <>
        <rect x="32" y="70" width="96" height="26" rx="6" fill={dark} />
        <rect x="38" y="94" width="84" height="86" rx="12" fill={white} stroke={edge} strokeWidth="1.5" />
        <rect x="38" y="108" width="84" height="56" fill={color} />
        <Label x={38} y={127} w={84} brand={brand} strength={strength} on={color} big={17} />
      </>;
      break;
    case "inhaler":
      body = <>
        <rect x="74" y="20" width="30" height="74" rx="9" fill="#c9d1cc" stroke={edge} />
        <rect x="66" y="58" width="46" height="104" rx="16" fill={color} />
        <rect x="34" y="126" width="50" height="36" rx="10" fill={dark} />
        <rect x="74" y="72" width="30" height="8" rx="4" fill="#fff" opacity=".35" />
      </>;
      break;
    case "pen":
      body = <g transform="rotate(-32 80 100)">
        <rect x="68" y="6" width="26" height="176" rx="12" fill={white} stroke={edge} strokeWidth="1.5" />
        <rect x="68" y="6" width="26" height="46" rx="12" fill={color} />
        <rect x="73" y="92" width="16" height="44" rx="4" fill={light} />
        <rect x="71" y="172" width="20" height="18" rx="5" fill="#8f9a94" />
      </g>;
      break;
    case "sachet":
      body = <>
        <path d="M22 70h70v110H22z" fill={white} stroke={edge} strokeWidth="1.5" />
        <path d="M92 70l14-10v110l-14 10z" fill={dark} />
        <path d="M22 70l14-10h70L92 70z" fill={light} />
        <rect x="22" y="70" width="70" height="30" fill={color} />
        <g transform="rotate(8 118 130)">
          <path d="M92 66h52v112H92z" fill={color} />
          <path d="M92 66l4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5" fill="none" stroke={color} strokeWidth="4" />
          <circle cx="118" cy="104" r="12" fill="#fff" opacity=".9" />
          <Label x={92} y={140} w={52} brand={brand} strength={strength.replace(" sachet", "")} on={color} big={11} />
        </g>
      </>;
      break;
    case "device":
      body = slug.includes("thermometer") ? <>
        <g transform="rotate(-30 80 100)">
          <rect x="68" y="4" width="24" height="170" rx="12" fill={white} stroke={edge} strokeWidth="1.5" />
          <rect x="72" y="40" width="16" height="44" rx="4" fill="#cfe3d9" />
          <text x="80" y="66" fontFamily={FONT} fontSize="9" fontWeight="800" textAnchor="middle" fill="#16202b" transform="rotate(90 80 62)">36.8°</text>
          <circle cx="80" cy="110" r="7" fill={color} />
          <rect x="76" y="168" width="8" height="26" rx="4" fill="#a7b1ab" />
        </g>
      </> : <>
        <rect x="36" y="36" width="88" height="144" rx="20" fill="#f7f8f8" stroke={edge} strokeWidth="1.5" />
        <rect x="48" y="52" width="64" height="46" rx="8" fill="#cfe3d9" />
        <text x="80" y="83" fontFamily={FONT} fontSize="18" fontWeight="800" textAnchor="middle" fill="#16202b">{screenFor(slug)}</text>
        <circle cx="80" cy="134" r="16" fill={color} />
        <circle cx="80" cy="134" r="6" fill="#fff" opacity=".6" />
        <text x="80" y="170" fontFamily={FONT} fontSize="9" fontWeight="700" textAnchor="middle" fill="#4a5866">{brand}</text>
      </>;
      break;
    case "kit":
      body = <>
        <path d="M18 92h112v86H18z" fill={white} stroke={edge} strokeWidth="1.5" />
        <path d="M130 92l14-12v86l-14 12z" fill={dark} />
        <path d="M18 92l14-12h112l-14 12z" fill={light} />
        <rect x="18" y="92" width="112" height="40" fill={color} />
        {slug.includes("first-aid") ? <path d="M66 100h16v8h8v16h-8v8H66v-8h-8v-16h8z" fill="#fff" transform="translate(0 -6) scale(1)" />
          : <Label x={18} y={108} w={112} brand={brand} strength={strength} on={color} big={14} />}
        <rect x="34" y="144" width="80" height="20" rx="10" fill="#eef2ef" stroke={edge} />
        <rect x="80" y="149" width="18" height="10" rx="3" fill={light} />
      </>;
      break;
    default: // box
      body = <>
        <path d="M36 44h80v134H36z" fill={white} stroke={edge} strokeWidth="1.5" />
        <path d="M116 44l16-12v134l-16 12z" fill={dark} />
        <path d="M36 44l16-12h80l-16 12z" fill={light} />
        <rect x="36" y="44" width="80" height="44" fill={color} />
        <Label x={36} y={62} w={80} brand={brand} strength={strength} on={color} big={17} />
        <rect x="36" y="160" width="80" height="18" fill={light} />
        <rect x="46" y="104" width="46" height="5" rx="2.5" fill="#dfe4e1" />
        <rect x="46" y="116" width="32" height="5" rx="2.5" fill="#dfe4e1" />
      </>;
  }

  return (
    <svg viewBox="0 0 160 200" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="188" rx="50" ry="5" fill="#18211d" opacity=".06" />
      {body}
    </svg>
  );
}

function screenFor(slug: string) {
  if (slug.includes("bp")) return "120/80";
  if (slug.includes("gluco")) return "5.4";
  if (slug.includes("oximeter")) return "98%";
  if (slug.includes("nebul")) return "ON";
  return "OK";
}
