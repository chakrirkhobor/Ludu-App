import { memo, useEffect, useRef, useState } from "react";
import { sfxStep } from "@/game/audio";
import {
  COLOR_ORDER,
  HOME,
  SAFE_INDEXES,
  START_INDEX,
  TRACK,
  YARD,
  cellAt,
  routeCells,
  type Cell,
  type Color,
  type MovePlan,
  type Token,
} from "@/game/rules";

const STARS = SAFE_INDEXES.filter(
  (index) => !COLOR_ORDER.some((color) => START_INDEX[color] === index),
);

const ARROW: Record<Color, "e" | "s" | "w" | "n"> = {
  green: "e",
  yellow: "s",
  blue: "w",
  red: "n",
};

function starPath(cx: number, cy: number, r: number): string {
  let d = "";
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.42;
    d += `${i === 0 ? "M" : "L"}${(cx + Math.cos(angle) * radius).toFixed(3)} ${(cy + Math.sin(angle) * radius).toFixed(3)}`;
  }
  return `${d}Z`;
}

function arrowPath(x: number, y: number, dir: "e" | "s" | "w" | "n"): string {
  const s = 0.16;
  const pts = {
    e: [[x + s, y], [x - s, y - s * 0.8], [x - s, y + s * 0.8]],
    w: [[x - s, y], [x + s, y - s * 0.8], [x + s, y + s * 0.8]],
    s: [[x, y + s], [x - s * 0.8, y - s], [x + s * 0.8, y - s]],
    n: [[x, y - s], [x - s * 0.8, y + s], [x + s * 0.8, y + s]],
  }[dir];
  return `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]} L${pts[2][0]} ${pts[2][1]}Z`;
}

function centerOf(cell: Cell): { x: number; y: number } {
  return { x: cell.c + 0.5, y: cell.r + 0.5 };
}

const BoardArt = memo(function BoardArt({
  active,
  seated,
}: {
  active: Color | null;
  seated: readonly Color[];
}) {
  const seatedSet = new Set(seated);
  return (
    <g>
      <rect x={-0.5} y={-0.5} width={16} height={16} rx={0.62} fill="url(#ludo-wood)" />
      <rect
        x={-0.22}
        y={-0.22}
        width={15.44}
        height={15.44}
        rx={0.42}
        fill="none"
        stroke="var(--color-brass)"
        strokeWidth={0.08}
      />
      {COLOR_ORDER.map((color) => (
        <g key={color} opacity={seatedSet.has(color) ? 1 : 0.38}>
          <rect
            x={color === "yellow" || color === "blue" ? 9 : 0}
            y={color === "red" || color === "blue" ? 9 : 0}
            width={6}
            height={6}
            rx={0.35}
            fill={`var(--color-p-${color})`}
          />
          <rect
            x={(color === "yellow" || color === "blue" ? 9 : 0) + 0.55}
            y={(color === "red" || color === "blue" ? 9 : 0) + 0.55}
            width={4.9}
            height={4.9}
            rx={0.45}
            fill="var(--color-ink)"
            opacity={0.16}
          />
          {YARD[color].map(([r, c], index) => (
            <circle
              key={index}
              cx={c + 0.5}
              cy={r + 0.5}
              r={0.42}
              fill="var(--color-ivory)"
              opacity={0.28}
            />
          ))}
          {active === color ? (
            <rect
              x={(color === "yellow" || color === "blue" ? 9 : 0) + 0.08}
              y={(color === "red" || color === "blue" ? 9 : 0) + 0.08}
              width={5.84}
              height={5.84}
              rx={0.4}
              fill="none"
              stroke="var(--color-brass-2)"
              strokeWidth={0.1}
            />
          ) : null}
        </g>
      ))}
      {TRACK.map(([r, c], index) => (
        <rect
          key={index}
          x={c}
          y={r}
          width={1}
          height={1}
          fill="var(--color-ivory)"
          stroke="var(--color-line)"
          strokeWidth={0.04}
        />
      ))}
      {COLOR_ORDER.map((color) =>
        HOME[color].map(([r, c], index) => (
          <rect
            key={`${color}-${index}`}
            x={c}
            y={r}
            width={1}
            height={1}
            fill={`var(--color-p-${color})`}
            stroke="var(--color-line)"
            strokeWidth={0.03}
          />
        )),
      )}
      {COLOR_ORDER.map((color) => {
        const [r, c] = TRACK[START_INDEX[color]];
        return (
          <g key={color}>
            <rect x={c} y={r} width={1} height={1} fill={`var(--color-p-${color})`} />
            <path d={arrowPath(c + 0.5, r + 0.5, ARROW[color])} fill="var(--color-ivory)" opacity={0.9} />
          </g>
        );
      })}
      {COLOR_ORDER.map((color) =>
        HOME[color].map(([r, c], index) =>
          index === 2 ? (
            <path
              key={`${color}-arrow`}
              d={arrowPath(c + 0.5, r + 0.5, ARROW[color])}
              fill="var(--color-ivory)"
              opacity={0.85}
            />
          ) : null,
        ),
      )}
      {STARS.map((index) => {
        const [r, c] = TRACK[index];
        return <path key={index} d={starPath(c + 0.5, r + 0.5, 0.3)} fill="var(--color-brass)" />;
      })}
      <polygon points="6,6 9,6 7.5,7.5" fill="var(--color-p-yellow)" />
      <polygon points="9,6 9,9 7.5,7.5" fill="var(--color-p-blue)" />
      <polygon points="9,9 6,9 7.5,7.5" fill="var(--color-p-red)" />
      <polygon points="6,9 6,6 7.5,7.5" fill="var(--color-p-green)" />
      <circle cx={7.5} cy={7.5} r={0.46} fill="var(--color-ivory)" />
      <circle cx={7.5} cy={7.5} r={0.18} fill="var(--color-brass)" />
      {[
        [-0.18, -0.18],
        [14.88, -0.18],
        [-0.18, 14.88],
        [14.88, 14.88],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={0.16} fill="var(--color-brass-2)" stroke="var(--color-brass)" strokeWidth={0.04} />
      ))}
    </g>
  );
});

function TokenMark({ color }: { color: Color }) {
  if (color === "green") return <circle r={0.09} fill="var(--color-ivory)" />;
  if (color === "yellow") {
    return <rect x={-0.07} y={-0.07} width={0.14} height={0.14} transform="rotate(45)" fill="var(--color-ivory)" />;
  }
  if (color === "blue") return <path d="M0 -0.1 L0.09 0.08 L-0.09 0.08 Z" fill="var(--color-ivory)" />;
  return <rect x={-0.07} y={-0.07} width={0.14} height={0.14} rx={0.02} fill="var(--color-ivory)" />;
}

function pointAlong(points: { x: number; y: number }[], t: number): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1 || t <= 0) return points[0] ?? { x: 0, y: 0 };
  if (t >= 1) return points[points.length - 1] ?? { x: 0, y: 0 };
  const scaled = t * (points.length - 1);
  const index = Math.min(points.length - 2, Math.floor(scaled));
  const local = scaled - index;
  const eased = local < 0.5 ? 2 * local * local : 1 - ((-2 * local + 2) ** 2) / 2;
  const a = points[index];
  const b = points[index + 1];
  if (!a || !b) return points[0] ?? { x: 0, y: 0 };
  const hop = Math.sin(local * Math.PI) * 0.38;
  return { x: a.x + (b.x - a.x) * eased, y: a.y + (b.y - a.y) * eased - hop };
}

export function Board({
  tokens,
  legal,
  plan,
  active,
  seated,
  interactive,
  sound,
  names,
  onPick,
  onDone,
}: {
  tokens: readonly Token[];
  legal: readonly string[];
  plan: MovePlan | null;
  active: Color | null;
  seated: readonly Color[];
  interactive: boolean;
  sound: boolean;
  names: Record<Color, string>;
  onPick: (id: string) => void;
  onDone: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const planKey = plan ? `${plan.tokenId}:${plan.from}:${plan.to}` : "";

  const soundRef = useRef(sound);
  soundRef.current = sound;

  useEffect(() => {
    if (!plan) {
      setProgress(0);
      return;
    }
    const token = tokens.find((item) => item.id === plan.tokenId);
    const steps = Math.max(
      1,
      (token ? routeCells(token.color, plan.from, plan.to, token.n).length : 2) - 1,
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 40 : Math.min(1500, Math.max(280, steps * 125));
    let frame = 0;
    let lastStep = -1;
    const start = performance.now();
    let cancelled = false;
    const tick = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - start) / duration);
      setProgress(t);
      const step = Math.floor(t * steps);
      if (soundRef.current && step !== lastStep) {
        lastStep = step;
        sfxStep();
      }
      if (t < 1) frame = requestAnimationFrame(tick);
      else doneRef.current();
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [planKey]);

  const moving = tokens.find((token) => token.id === plan?.tokenId);
  const route =
    plan && moving ? routeCells(moving.color, plan.from, plan.to, moving.n).map(centerOf) : [];

  const resting = tokens.map((token) => {
    if (plan && token.id === plan.tokenId) {
      return { token, at: pointAlong(route, progress), moving: true };
    }
    return { token, at: centerOf(cellAt(token.color, token.pos, token.n)), moving: false };
  });

  const stacks = new Map<string, number>();
  for (const item of resting) {
    if (item.moving) continue;
    const key = `${item.at.x.toFixed(2)},${item.at.y.toFixed(2)}`;
    stacks.set(key, (stacks.get(key) ?? 0) + 1);
  }
  const seen = new Map<string, number>();

  return (
    <div className="board-frame">
      <svg viewBox="-0.72 -0.72 16.44 16.44" role="img" aria-label="Ludu board">
        <defs>
          <linearGradient id="ludo-wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6a3d28" />
            <stop offset="1" stopColor="#3a2116" />
          </linearGradient>
          <filter id="pawn" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="0.05" stdDeviation="0.045" floodColor="#1a120c" floodOpacity="0.4" />
          </filter>
        </defs>
        <BoardArt active={active} seated={seated} />
        {resting
          .slice()
          .sort((a, b) => Number(a.token.color === active) - Number(b.token.color === active) || Number(a.moving) - Number(b.moving))
          .map(({ token, at, moving: isMoving }) => {
            const key = `${at.x.toFixed(2)},${at.y.toFixed(2)}`;
            const count = stacks.get(key) ?? 1;
            const index = seen.get(key) ?? 0;
            if (!isMoving) seen.set(key, index + 1);
            const spread = !isMoving && count > 1 ? (index - (count - 1) / 2) * 0.16 : 0;
            const canPick = interactive && legal.includes(token.id);
            return (
              <g
                key={token.id}
                data-testid={`token-${token.id}`}
                transform={`translate(${at.x + spread} ${at.y})`}
                role={canPick ? "button" : undefined}
                tabIndex={canPick ? 0 : undefined}
                aria-label={canPick ? names[token.color] : undefined}
                onPointerDown={(event) => {
                  if (!canPick) return;
                  event.preventDefault();
                  event.stopPropagation();
                  onPick(token.id);
                }}
                onKeyDown={(event) => {
                  if (!canPick) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPick(token.id);
                  }
                }}
              >
                {canPick ? (
                  <circle className="ludo-legal" r={0.52} fill="none" stroke="var(--color-ink)" strokeWidth={0.06} />
                ) : null}
                <g filter="url(#pawn)">
                  <circle r={0.36} fill={`var(--color-p-${token.color}-deep)`} />
                  <circle r={0.28} fill={`var(--color-p-${token.color})`} />
                  <circle cy={-0.08} r={0.14} fill="var(--color-ivory)" opacity={0.28} />
                  <TokenMark color={token.color} />
                </g>
                {canPick ? <circle r={0.55} fill="transparent" /> : null}
              </g>
            );
          })}
      </svg>
    </div>
  );
}
