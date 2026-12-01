import { create } from "zustand";
import { sfxCapture, sfxNope, sfxRoll, sfxSix, sfxWin, unlockAudio } from "./audio.ts";
import {
  ackResolve,
  ADDA_RULES,
  COLOR_ORDER,
  commitPlan,
  createMatch,
  currentColor,
  planMove,
  requestRoll,
  settleRoll,
  type Color,
  type Difficulty,
  type MatchState,
  type Rules,
  type Seat,
} from "./rules.ts";
import type { Lang } from "./i18n.ts";

const KEY = "ludu-adda-v1";

export type Stats = { played: number; wins: number };

type Save = {
  version: 1;
  lang: Lang;
  sound: boolean;
  seats: Record<Color, Seat>;
  names: Record<Color, string>;
  difficulty: Difficulty;
  rules: Rules;
  stats: Stats;
  match: MatchState | null;
};

const defaultSeats = (): Record<Color, Seat> => ({
  green: "human",
  yellow: "off",
  blue: "cpu",
  red: "off",
});

const emptyNames = (): Record<Color, string> => ({
  green: "",
  yellow: "",
  blue: "",
  red: "",
});

type LudoStore = {
  hydrated: boolean;
  lang: Lang;
  sound: boolean;
  seats: Record<Color, Seat>;
  names: Record<Color, string>;
  difficulty: Difficulty;
  rules: Rules;
  stats: Stats;
  match: MatchState | null;
  rulesOpen: boolean;
  confirmQuit: boolean;
  hydrate: () => void;
  persist: () => void;
  setLang: (lang: Lang) => void;
  toggleSound: () => void;
  setName: (color: Color, name: string) => void;
  cycleSeat: (color: Color) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  toggleRule: (key: keyof Rules) => void;
  applyPreset: (preset: "cpu" | "two" | "four") => void;
  openRules: (open: boolean) => void;
  askQuit: (open: boolean) => void;
  start: (resolvedNames: Record<Color, string>) => void;
  rematch: (resolvedNames: Record<Color, string>) => void;
  leave: () => void;
  roll: () => void;
  settle: () => void;
  pick: (tokenId: string) => void;
  finishMove: () => void;
  ack: () => void;
};

function activeCount(seats: Record<Color, Seat>): number {
  return COLOR_ORDER.filter((color) => seats[color] !== "off").length;
}

function readSave(): Save | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Save;
    if (parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const useLudo = create<LudoStore>((set, get) => ({
  hydrated: false,
  lang: "bn",
  sound: true,
  seats: defaultSeats(),
  names: emptyNames(),
  difficulty: "medium",
  rules: { ...ADDA_RULES },
  stats: { played: 0, wins: 0 },
  match: null,
  rulesOpen: false,
  confirmQuit: false,

  hydrate: () => {
    const saved = readSave();
    if (!saved) {
      set({ hydrated: true });
      return;
    }
    let match = saved.match;
    if (match && (match.phase === "rolling" || match.phase === "moving")) {
      match = { ...match, phase: "await-roll", plan: null, dice: null, legal: [] };
    }
    set({
      hydrated: true,
      lang: saved.lang,
      sound: saved.sound,
      seats: saved.seats,
      names: saved.names,
      difficulty: saved.difficulty,
      rules: saved.rules,
      stats: saved.stats,
      match,
    });
  },

  persist: () => {
    if (!get().hydrated || typeof localStorage === "undefined") return;
    const snap = get();
    let match = snap.match;
    if (match && (match.phase === "rolling" || match.phase === "moving")) return;
    const payload: Save = {
      version: 1,
      lang: snap.lang,
      sound: snap.sound,
      seats: snap.seats,
      names: snap.names,
      difficulty: snap.difficulty,
      rules: snap.rules,
      stats: snap.stats,
      match,
    };
    localStorage.setItem(KEY, JSON.stringify(payload));
  },

  setLang: (lang) => set({ lang }),
  toggleSound: () => set({ sound: !get().sound }),
  setName: (color, name) => set({ names: { ...get().names, [color]: name.slice(0, 14) } }),
  cycleSeat: (color) => {
    const order: Seat[] = ["human", "cpu", "off"];
    const next = order[(order.indexOf(get().seats[color]) + 1) % order.length] ?? "human";
    set({ seats: { ...get().seats, [color]: next } });
  },
  setDifficulty: (difficulty) => set({ difficulty }),
  toggleRule: (key) => set({ rules: { ...get().rules, [key]: !get().rules[key] } }),
  applyPreset: (preset) => {
    if (preset === "cpu") set({ seats: { green: "human", yellow: "off", blue: "cpu", red: "off" } });
    if (preset === "two") set({ seats: { green: "human", yellow: "off", blue: "human", red: "off" } });
    if (preset === "four") set({ seats: { green: "human", yellow: "human", blue: "human", red: "human" } });
  },
  openRules: (open) => set({ rulesOpen: open }),
  askQuit: (open) => set({ confirmQuit: open }),

  start: (resolvedNames) => {
    if (activeCount(get().seats) < 2) return;
    unlockAudio();
    const match = createMatch({
      seats: get().seats,
      names: resolvedNames,
      rules: get().rules,
      difficulty: get().difficulty,
    });
    set({ match, confirmQuit: false });
  },

  rematch: (resolvedNames) => {
    const current = get().match;
    if (!current) return get().start(resolvedNames);
    unlockAudio();
    set({
      match: createMatch({
        seats: current.seats,
        names: current.names,
        rules: current.rules,
        difficulty: current.difficulty,
      }),
      confirmQuit: false,
    });
  },

  leave: () => set({ match: null, confirmQuit: false }),

  roll: () => {
    const match = get().match;
    if (!match) return;
    const color = currentColor(match);
    if (match.seats[color] === "human") unlockAudio();
    const next = requestRoll(match);
    if (next === match) return;
    sfxRoll();
    set({ match: next });
  },

  settle: () => {
    const match = get().match;
    if (!match) return;
    const next = settleRoll(match);
    if (next === match) return;
    if (next.lastEvent === "three-six" || next.lastEvent === "no-move") sfxNope();
    else if (next.dice === 6) sfxSix();
    set({ match: next });
  },

  pick: (tokenId) => {
    const match = get().match;
    if (!match) return;
    const next = planMove(match, tokenId);
    if (next === match) return;
    set({ match: next });
  },

  finishMove: () => {
    const match = get().match;
    if (!match) return;
    const next = commitPlan(match);
    if (next === match) return;
    if (next.lastEvent === "win") {
      sfxWin();
      const humanWon =
        next.winner != null && next.seats[next.winner] === "human";
      set({
        match: next,
        stats: {
          played: get().stats.played + 1,
          wins: get().stats.wins + (humanWon ? 1 : 0),
        },
      });
      return;
    }
    if (next.lastEvent === "capture") sfxCapture();
    else if (next.dice === 6) sfxSix();
    set({ match: next });
  },

  ack: () => {
    const match = get().match;
    if (!match) return;
    const next = ackResolve(match);
    if (next === match) return;
    set({ match: next });
  },
}));
