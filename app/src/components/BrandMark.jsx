import { useId } from "react";

// Brand mark, also used as the favicon (public/favicon.svg).
const DARK = {"B": "#1F1611", "C": "#B86F2E", "H": "#F1C98B"};
const LIGHT = {"B": "#F7F1EA", "C": "#B86F2E", "H": "#1F1611"};

export default function BrandMark({ light, className = "h-9 w-9" }) {
  const c = light ? LIGHT : DARK;
  const id = `m${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
<path d="M32 2l27 15.5v29L32 62 5 46.5v-29z" fill={c.B} />
<path d="M18 28h24v7a12 12 0 0 1-24 0z" fill={c.C} />
<path d="M42 30.5h3.5a4.5 4.5 0 0 1 0 9H41" fill="none" stroke={c.C} strokeWidth="3" strokeLinecap="round" />
<path d="M25 13.5c-2.2 3.2 2.2 4.8 0 8M32 12c-2.2 3.2 2.2 4.8 0 8" fill="none" stroke={c.H} strokeWidth="2.6" strokeLinecap="round" />
<path d="M17 51h26" stroke={c.H} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
