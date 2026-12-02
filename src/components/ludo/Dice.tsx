import { useEffect, useRef, useState } from "react";

const PIP_INDEX: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Pips({ n }: { n: number }) {
  const on = new Set(PIP_INDEX[n] ?? PIP_INDEX[1]);
  return (
    <svg className="dice-svg" viewBox="0 0 60 60" aria-hidden>
      {Array.from({ length: 9 }, (_, index) => {
        if (!on.has(index)) return null;
        const col = index % 3;
        const row = Math.floor(index / 3);
        return <circle key={index} cx={12 + col * 18} cy={12 + row * 18} r="6.4" fill="#1c120c" />;
      })}
    </svg>
  );
}

export function Dice({
  value,
  rolling,
  rollId,
  disabled,
  label,
  onRoll,
  onSettled,
}: {
  value: number | null;
  rolling: boolean;
  rollId: number;
  disabled: boolean;
  label: string;
  onRoll: () => void;
  onSettled: () => void;
}) {
  const [face, setFace] = useState(value ?? 5);
  const settled = useRef(onSettled);
  settled.current = onSettled;

  useEffect(() => {
    if (!rolling) {
      if (value) setFace(value);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setInterval(() => {
      setFace(1 + Math.floor(Math.random() * 6));
    }, reduced ? 200 : 70);
    const stop = window.setTimeout(() => {
      window.clearInterval(timer);
      if (value) setFace(value);
      settled.current();
    }, reduced ? 90 : 680);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(stop);
    };
  }, [rolling, rollId, value]);

  return (
    <div className="dice-wrap">
      <button
        type="button"
        className={rolling ? "dice dice-roll" : "dice"}
        data-testid="dice"
        disabled={disabled}
        aria-label={label}
        onClick={onRoll}
      >
        <Pips n={face} />
      </button>
      <p className="dice-caption">{label}</p>
    </div>
  );
}
