import { useEffect, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import type { Job } from "./main";
import { ring, sectors } from "./layout";

function edge(side: number, r: number, t: number) {
  const corners = ring(r);
  const [x, y] = corners[side];
  const [u, v] = corners[(side + 1) % 8];
  return [x + (u - x) * t, y + (v - y) * t];
}
const blocks = sectors.flatMap((levels, side) =>
  levels.flatMap((list, level) => {
    const ids = list.split(" ");
    const inner = level ? 0 : 14,
      outer = level ? 13 : 28;
    return ids.map((id, i) => {
      const start = i / ids.length,
        end = (i + 1) / ids.length;
      const points = [
        edge(side, inner, start),
        edge(side, outer, start),
        edge(side, outer, end),
        edge(side, inner, end),
      ];
      const [x, y] = edge(side, (inner + outer) / 2, (start + end) / 2);
      return { id, x, y, level, points: points.join(" ") };
    });
  }),
);

export default function Plan({ j }: { j: Job }) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFull(false);
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);
  const route = j.route.map(([x, , z]) => [x, z].join(",")).join(" ");
  const [x, , y] = j.route[0];
  return (
    <div className={"map plan" + (full ? " full" : "")}>
      <svg
        viewBox="-116 -106 208 212"
        role="img"
        aria-label={`Blockplan mit Beispielweg von der VIP-Brücke über die ${j.steps[0]} zu Block ${j.block}`}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="6"
        fontWeight="650"
        fill="#263e58"
      >
        <polygon points={ring(36).join(" ")} fill="#dbe4ef" />
        <polygon points={ring(0).join(" ")} fill="white" />
        {blocks.map((b) => (
          <polygon
            key={b.id}
            points={b.points}
            fill={
              b.id === j.block ? "#facc15" : b.level ? "#e1ebf6" : "#b3c9df"
            }
            stroke="white"
            strokeWidth="1"
          />
        ))}
        <rect x="-28" y="-47" width="56" height="94" rx="26" fill="#f3e4db" />
        <rect x="-22" y="-36" width="44" height="72" rx="2" fill="#73b68a" />
        <g stroke="white" strokeWidth=".7" fill="none">
          <path d="M-20 -33H20V33H-20Z M-20 0H20 M-11 -33V-23H11V-33 M-11 33V23H11V33" />
          <circle r="6" />
        </g>
        <text y="-52">Nordkurve</text>
        <text y="52">Südkurve</text>
        <text transform="translate(-34 0) rotate(-90)">Haupttribüne</text>
        <text transform="translate(34 0) rotate(90)">Gegentribüne</text>
        <rect x="-109" y="-22" width="21" height="44" rx="3" fill="white" />
        <text x="-99">VIP</text>
        <path d="M-88 0H-68" stroke="#99aec6" strokeWidth="10" />
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(-78 ${30 * d})`}>
            <rect x="-6" y="-14" width="12" height="28" fill="white" />
            <path
              d="M0 -14V14"
              stroke="#91aac4"
              strokeDasharray="1 2"
              strokeWidth="12"
            />
            <text x="-16" fontSize="5.4">
              {d === 1 ? "Süd-" : "Nord-"}
              <tspan x="-16" dy="6">
                treppe
              </tspan>
            </text>
          </g>
        ))}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={route} stroke="white" strokeWidth="4.3" />
          <polyline points={route} stroke="#e63642" strokeWidth="2.4" />
        </g>
        <circle
          cx={x}
          cy={y}
          r="4.4"
          fill="#2563eb"
          stroke="white"
          strokeWidth="1.5"
        />
        {blocks.map((b) => (
          <text
            key={b.id}
            x={b.x}
            y={b.y}
            fontSize={b.id === j.block ? 7 : 5.8}
            fontWeight={b.id === j.block ? 850 : 620}
            stroke={b.id === j.block ? "#facc15" : "none"}
            strokeWidth="2.3"
            paintOrder="stroke"
          >
            {b.id}
          </text>
        ))}
      </svg>
      <button
        aria-label={full ? "Verkleinern" : "Vollbild"}
        onClick={() => setFull(!full)}
      >
        {full ? <Minimize /> : <Maximize />}
      </button>
      <div className="plan-key">
        <span>Start</span>
        <span>Beispielroute</span>
        <span>Block {j.block}</span>
      </div>
    </div>
  );
}
