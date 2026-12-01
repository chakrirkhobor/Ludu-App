export type Color = "green" | "yellow" | "blue" | "red";

export const COLOR_ORDER: readonly Color[] = ["green", "yellow", "blue", "red"];

export type Seat = "human" | "cpu" | "off";
export type Difficulty = "easy" | "medium" | "hard";

export type Rules = {
  threeSix: boolean;
  captureBonus: boolean;
  blocks: boolean;
};

export const ADDA_RULES: Rules = {
  threeSix: true,
  captureBonus: true,
  blocks: false,
};

export const HOUSE_RULES: Rules = {
  threeSix: true,
  captureBonus: true,
  blocks: true,
};

export const QUICK_RULES: Rules = {
  threeSix: false,
  captureBonus: false,
  blocks: false,
};

/** Clockwise track. Index 0 is the left edge, just above the green yard. */
export const TRACK: readonly (readonly [number, number])[] = [
  [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0],
];

export const START_INDEX: Record<Color, number> = {
  green: 1,
  yellow: 14,
  blue: 27,
  red: 40,
};

/** Five private cells, then one exact step into the center. */
export const HOME: Record<Color, readonly (readonly [number, number])[]> = {
  green: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  yellow: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  blue: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
  red: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
};

export const YARD: Record<Color, readonly (readonly [number, number])[]> = {
  green: [
    [1.65, 1.65],
    [1.65, 3.35],
    [3.35, 1.65],
    [3.35, 3.35],
  ],
  yellow: [
    [1.65, 10.65],
    [1.65, 12.35],
    [3.35, 10.65],
    [3.35, 12.35],
  ],
  blue: [
    [10.65, 10.65],
    [10.65, 12.35],
    [12.35, 10.65],
    [12.35, 12.35],
  ],
  red: [
    [10.65, 1.65],
    [10.65, 3.35],
    [12.35, 1.65],
    [12.35, 3.35],
  ],
};

export const FINISH: Record<Color, readonly [number, number]> = {
  green: [7, 6.12],
  yellow: [6.12, 7],
  blue: [7, 7.88],
  red: [7.88, 7],
};

const STAR_OFFSET = 8;

export const SAFE_INDEXES: readonly number[] = COLOR_ORDER.flatMap((color) => {
  const start = START_INDEX[color];
  return [start, (start + STAR_OFFSET) % TRACK.length];
});

const SAFE = new Set(SAFE_INDEXES);

export function isSafeIndex(index: number): boolean {
  return SAFE.has(index);
}

export type Token = {
  id: string;
  color: Color;
  n: number;
  pos: number;
};

export type Phase =
  | "await-roll"
  | "rolling"
  | "await-pick"
  | "moving"
  | "resolve"
  | "over";

export type ResolveKind = "three-six" | "no-move" | "capture";

export type MovePlan = {
  tokenId: string;
  from: number;
  to: number;
  captures: string[];
  bonus: boolean;
};

export type MatchState = {
  tokens: Token[];
  order: Color[];
  turn: number;
  dice: number | null;
  sixStreak: number;
  phase: Phase;
  legal: string[];
  plan: MovePlan | null;
  resolve: { kind: ResolveKind; keepTurn: boolean } | null;
  winner: Color | null;
  rollId: number;
  rules: Rules;
  names: Record<Color, string>;
  seats: Record<Color, Seat>;
  difficulty: Difficulty;
  lastEvent: "bonus" | "capture" | "three-six" | "no-move" | "home" | "win" | null;
};

export type Cell = { r: number; c: number };

export function trackIndex(color: Color, pos: number): number | null {
  if (pos < 0 || pos > 50) return null;
  return (START_INDEX[color] + pos) % TRACK.length;
}

export function cellAt(color: Color, pos: number, slot: number): Cell {
  if (pos < 0) {
    const [r, c] = YARD[color][slot] ?? YARD[color][0];
    return { r, c };
  }
  if (pos >= 56) {
    const [r, c] = FINISH[color];
    const jitter = [
      [0, 0],
      [-0.2, 0.16],
      [0.18, 0.14],
      [0.04, -0.2],
    ][slot] ?? [0, 0];
    return { r: r + jitter[0], c: c + jitter[1] };
  }
  if (pos >= 51) {
    const [r, c] = HOME[color][pos - 51] ?? HOME[color][0];
    return { r, c };
  }
  const idx = trackIndex(color, pos);
  const [r, c] = TRACK[idx ?? 0];
  return { r, c };
}

export function routeCells(color: Color, from: number, to: number, slot: number): Cell[] {
  const cells: Cell[] = [];
  const start = from < 0 ? 0 : from;
  if (from < 0) cells.push(cellAt(color, -1, slot));
  for (let pos = start; pos <= to; pos += 1) cells.push(cellAt(color, pos, slot));
  return cells;
}

function tokensAt(tokens: readonly Token[], index: number): Token[] {
  return tokens.filter((token) => trackIndex(token.color, token.pos) === index);
}

function enemyBlock(tokens: readonly Token[], color: Color, index: number): boolean {
  const counts = new Map<Color, number>();
  for (const token of tokensAt(tokens, index)) {
    if (token.color === color) continue;
    counts.set(token.color, (counts.get(token.color) ?? 0) + 1);
  }
  for (const count of counts.values()) {
    if (count >= 2) return true;
  }
  return false;
}

export function destination(
  token: Token,
  dice: number,
  tokens: readonly Token[],
  rules: Rules,
): number | null {
  if (token.pos >= 56) return null;
  if (token.pos < 0) {
    if (dice !== 6) return null;
    if (rules.blocks && enemyBlock(tokens, token.color, START_INDEX[token.color])) return null;
    return 0;
  }
  const next = token.pos + dice;
  if (next > 56) return null;
  if (rules.blocks) {
    for (let pos = token.pos + 1; pos <= Math.min(next, 50); pos += 1) {
      const index = trackIndex(token.color, pos);
      if (index != null && enemyBlock(tokens, token.color, index)) return null;
    }
  }
  return next;
}

export function capturedTokens(
  tokens: readonly Token[],
  mover: Token,
  dest: number,
): Token[] {
  if (dest < 0 || dest > 50) return [];
  const index = trackIndex(mover.color, dest);
  if (index == null || isSafeIndex(index)) return [];
  const groups = new Map<Color, Token[]>();
  for (const token of tokensAt(tokens, index)) {
    if (token.color === mover.color || token.id === mover.id) continue;
    const list = groups.get(token.color) ?? [];
    list.push(token);
    groups.set(token.color, list);
  }
  const captured: Token[] = [];
  for (const list of groups.values()) {
    if (list.length === 1 && list[0]) captured.push(list[0]);
  }
  return captured;
}

export function legalTokenIds(
  tokens: readonly Token[],
  color: Color,
  dice: number,
  rules: Rules,
): string[] {
  const ids: string[] = [];
  for (const token of tokens) {
    if (token.color !== color) continue;
    if (destination(token, dice, tokens, rules) != null) ids.push(token.id);
  }
  return ids;
}

export function createMatch(opts: {
  seats: Record<Color, Seat>;
  names: Record<Color, string>;
  rules: Rules;
  difficulty: Difficulty;
}): MatchState {
  const order = COLOR_ORDER.filter((color) => opts.seats[color] !== "off");
  const tokens: Token[] = [];
  for (const color of order) {
    for (let n = 0; n < 4; n += 1) {
      tokens.push({ id: `${color}-${n}`, color, n, pos: -1 });
    }
  }
  return {
    tokens,
    order,
    turn: 0,
    dice: null,
    sixStreak: 0,
    phase: "await-roll",
    legal: [],
    plan: null,
    resolve: null,
    winner: null,
    rollId: 0,
    rules: { ...opts.rules },
    names: { ...opts.names },
    seats: { ...opts.seats },
    difficulty: opts.difficulty,
    lastEvent: null,
  };
}

export function currentColor(state: MatchState): Color {
  return state.order[state.turn] ?? "green";
}

export function requestRoll(state: MatchState, rng: () => number = Math.random): MatchState {
  if (state.phase !== "await-roll" || state.order.length < 2) return state;
  const dice = 1 + Math.floor(rng() * 6);
  return {
    ...state,
    phase: "rolling",
    dice,
    rollId: state.rollId + 1,
    legal: [],
    plan: null,
    lastEvent: null,
  };
}

export function settleRoll(state: MatchState): MatchState {
  if (state.phase !== "rolling" || state.dice == null) return state;
  const color = currentColor(state);
  const dice = state.dice;
  if (dice === 6 && state.rules.threeSix && state.sixStreak >= 2) {
    return {
      ...state,
      sixStreak: 0,
      phase: "resolve",
      resolve: { kind: "three-six", keepTurn: false },
      legal: [],
      plan: null,
      lastEvent: "three-six",
    };
  }
  const legal = legalTokenIds(state.tokens, color, dice, state.rules);
  if (legal.length === 0) {
    return {
      ...state,
      sixStreak: 0,
      phase: "resolve",
      resolve: { kind: "no-move", keepTurn: false },
      legal: [],
      plan: null,
      lastEvent: "no-move",
    };
  }
  return {
    ...state,
    sixStreak: dice === 6 ? state.sixStreak + 1 : 0,
    phase: "await-pick",
    legal,
    resolve: null,
    plan: null,
  };
}

export function planMove(state: MatchState, tokenId: string): MatchState {
  if (state.phase !== "await-pick" || state.dice == null) return state;
  if (!state.legal.includes(tokenId)) return state;
  const token = state.tokens.find((item) => item.id === tokenId);
  if (!token) return state;
  const to = destination(token, state.dice, state.tokens, state.rules);
  if (to == null) return state;
  const captures = capturedTokens(state.tokens, token, to).map((item) => item.id);
  const bonus = state.dice === 6 || (captures.length > 0 && state.rules.captureBonus);
  return {
    ...state,
    phase: "moving",
    legal: [],
    plan: { tokenId, from: token.pos, to, captures, bonus },
  };
}

function passTurn(state: MatchState, tokens: Token[]): MatchState {
  return {
    ...state,
    tokens,
    turn: (state.turn + 1) % state.order.length,
    sixStreak: 0,
    phase: "await-roll",
    legal: [],
    plan: null,
    resolve: null,
  };
}

export function commitPlan(state: MatchState): MatchState {
  const plan = state.plan;
  if (!plan || state.phase !== "moving") return state;
  const tokens = state.tokens.map((token) => {
    if (token.id === plan.tokenId) return { ...token, pos: plan.to };
    if (plan.captures.includes(token.id)) return { ...token, pos: -1 };
    return token;
  });
  const color = currentColor(state);
  const won = tokens.filter((token) => token.color === color).every((token) => token.pos === 56);
  if (won) {
    return {
      ...state,
      tokens,
      phase: "over",
      winner: color,
      plan: null,
      legal: [],
      resolve: null,
      lastEvent: "win",
    };
  }
  if (plan.captures.length > 0) {
    return {
      ...state,
      tokens,
      phase: "resolve",
      resolve: { kind: "capture", keepTurn: plan.bonus },
      plan: null,
      legal: [],
      lastEvent: "capture",
    };
  }
  if (plan.bonus) {
    return {
      ...state,
      tokens,
      phase: "await-roll",
      plan: null,
      legal: [],
      resolve: null,
      lastEvent: plan.to === 56 ? "home" : "bonus",
    };
  }
  return {
    ...passTurn(state, tokens),
    lastEvent: plan.to === 56 ? "home" : null,
  };
}

export function ackResolve(state: MatchState): MatchState {
  if (state.phase !== "resolve" || !state.resolve) return state;
  if (state.resolve.keepTurn) {
    return { ...state, phase: "await-roll", resolve: null, plan: null, legal: [] };
  }
  return passTurn(state, state.tokens);
}

export function finishedCount(tokens: readonly Token[], color: Color): number {
  return tokens.filter((token) => token.color === color && token.pos === 56).length;
}

export function progressScore(tokens: readonly Token[], color: Color): number {
  return tokens
    .filter((token) => token.color === color)
    .reduce((sum, token) => sum + (token.pos < 0 ? 0 : token.pos), 0);
}
