import { useEffect, useRef, useState } from "react";

const PIPS: Record<number, Array<[number, number]>> = {
  1: [[1, 1]],
  2: [[0, 2], [2, 0]],
  3: [[0, 2], [1, 1], [2, 0]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
};

function Pips({ n }: { n: number }) {
  const spots = PIPS[n] ?? PIPS[1];
  return (
    <span className="dice-pips" aria-hidden>
      {Array.from({ length: 9 }, (_, index) => {
        const row = Math.floor(index / 3);
        const col = index % 3;
        const on = spots.some(([c, r]) => c === col && r === row);
        return <span key={index} className={on ? "pip" : "pip pip-off"} />;
      })}
    </span>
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
      <p className="dice-num" aria-live="polite">
        {value && !rolling ? value : "·"}
      </p>
      <p className="dice-caption">{label}</p>
    </div>
  );
}
