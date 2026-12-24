import Image from "next/image";
import type { Entry } from "../portfolio";
import styles from "./gallery-artwork.module.css";

export function GalleryArtwork({ entry }: { entry: Entry }) {
  const { slug, image } = entry;
  return (
    <div className={`entry-cover ${styles.frame} ${styles[slug]}`}>
      {slug === "execution-lab" ? (
        <ExecutionChart />
      ) : slug === "watonomous" ? (
        <RouteMap />
      ) : image ? (
        <div className={styles.window}>
          <Image
            src={image}
            width={1280}
            height={800}
            alt={entry.imageAlt ?? entry.title}
            sizes={
              slug === "coin" || slug === "bankingbench"
                ? "(max-width: 700px) 160vw, 85vw"
                : "(max-width: 700px) 105vw, 55vw"
            }
          />
        </div>
      ) : null}
    </div>
  );
}

function ExecutionChart() {
  // Baseline replay from execution-lab/evidence/CASE_STUDY.md, in basis points.
  const rows = [
    ["Immediate", 1.39],
    ["TWAP", 33.61],
    ["VWAP", 27.65],
  ] as const;
  return (
    <svg
      viewBox="0 0 640 400"
      role="img"
      aria-label="Simulated shortfall for the same buy order. Immediate 1.39, TWAP 33.61, VWAP 27.65 basis points."
    >
      <rect x="46" y="34" width="548" height="332" rx="12" fill="#0c1c30" />
      <g fill="#f2f7ff">
        <text x="82" y="88" fontSize="25" fontWeight="650" letterSpacing="-0.7">
          Execution shortfall
        </text>
        <text x="558" y="88" textAnchor="end" fontSize="15">
          50,000 shares
        </text>
        <path d="M82 112H558" stroke="#35506b" />
        {rows.map(([name, value], i) => (
          <g key={name} transform={`translate(82 ${151 + i * 64})`}>
            <text y="5" fontSize="15" fontWeight="600">
              {name}
            </text>
            <rect
              x="114"
              y="-12"
              width="270"
              height="24"
              rx="3"
              fill="#233b53"
            />
            <rect
              x="114"
              y="-12"
              width={value * 7.5}
              height="24"
              rx="3"
              fill={["#ff9a55", "#83adfc", "#e08ac4"][i]}
            />
            <text x="476" y="5" textAnchor="end" fontSize="16" fontWeight="600">
              {value.toFixed(2)} bps
            </text>
          </g>
        ))}
        <text x="82" y="339" fill="#b6cada" fontSize="14">
          Simulated buy order · 10:00 – 11:00 ET
        </text>
      </g>
    </svg>
  );
}

function RouteMap() {
  return (
    <svg
      viewBox="0 0 640 400"
      fill="none"
      role="img"
      aria-label="Illustration of a robot following a planned path between obstacles"
    >
      <defs>
        <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1.05" fill="#6a8899" opacity=".5" />
        </pattern>
        <linearGradient id="scan" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#8fb4ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#8fb4ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect y="-48" width="640" height="496" fill="url(#grid)" />
      <g strokeLinejoin="round">
        {[24, 4].map((width) => (
          <path
            key={width}
            d="M74 336V56H266M74 206H145M221 56V136H331M331 56H568V338H405V261M340 338H220V256H290M419 56V146H496M490 232H568"
            stroke={width === 4 ? "#a1b7c5" : "#3c5362"}
            strokeWidth={width}
          />
        ))}
      </g>
      <path
        d="M124 285L186 223L222 187H339L396 244"
        stroke="#6f8fd6"
        strokeWidth="4"
        strokeDasharray="4 8"
      />
      <path
        d="M124 286L202 208L224 186H342L400 186L467 186L517 136V99"
        stroke="#8fb4ff"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="124" cy="286" r="8" fill="#8fb4ff" />
      <circle cx="517" cy="99" r="16" stroke="#ffb46c" strokeWidth="2" />
      <circle cx="517" cy="99" r="6" fill="#ffb46c" />
      <path d="M286 186L410 62A175 175 0 0 1 410 310Z" fill="url(#scan)" />
      <g stroke="#8fb4ff" opacity=".5">
        {[53, 89, 125, 161].map((r) => (
          <path
            key={r}
            d={`M${286 + r * 0.707} ${186 - r * 0.707}a${r} ${r} 0 0 1 0 ${r * 1.414}`}
          />
        ))}
      </g>
      <g transform="translate(286 186)">
        <circle r="30" stroke="#fff" opacity=".6" strokeDasharray="3 4" />
        <rect x="-19" y="-13" width="38" height="26" rx="6" fill="white" />
        <path
          d="M-14 -13h10M4 -13h10M-14 13h10M4 13h10"
          stroke="#82a0b0"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="7" r="7" fill="#142839" />
        <circle cx="7" r="3" fill="#8fb4ff" />
      </g>
    </svg>
  );
}
