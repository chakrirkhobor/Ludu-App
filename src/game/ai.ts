import {
  capturedTokens,
  destination,
  isSafeIndex,
  trackIndex,
  type MatchState,
  type Token,
} from "./rules.ts";

function threatened(tokens: readonly Token[], token: Token, pos: number): boolean {
  if (pos < 0 || pos > 50) return false;
  const index = trackIndex(token.color, pos);
  if (index == null || isSafeIndex(index)) return false;
  for (const enemy of tokens) {
    if (enemy.color === token.color || enemy.pos < 0 || enemy.pos > 50) continue;
    const enemyIndex = trackIndex(enemy.color, enemy.pos);
    if (enemyIndex == null) continue;
    const dist = (index - enemyIndex + 52) % 52;
    if (dist < 1 || dist > 6) continue;
    if (dist <= 50 - enemy.pos) return true;
  }
  return false;
}

function scoreMove(state: MatchState, token: Token, to: number): number {
  const dice = state.dice ?? 0;
  let score = 0;
  if (to === 56) score += 800;
  else if (to >= 51) score += 140 + to * 2;
  else score += to * 2.2;

  if (token.pos < 0) {
    const out = state.tokens.filter((item) => item.color === token.color && item.pos >= 0).length;
    score += out < 2 ? 90 : 48;
  }

  const captures = capturedTokens(state.tokens, token, to);
  for (const captured of captures) {
    score += 110 + Math.max(0, captured.pos) * 2;
  }

  if (token.pos >= 0 && token.pos <= 50 && threatened(state.tokens, token, token.pos)) {
    score += 36;
  }

  if (to <= 50) {
    const index = trackIndex(token.color, to);
    if (index != null && isSafeIndex(index)) score += 22;
    if (state.difficulty !== "easy" && threatened(state.tokens, { ...token, pos: to }, to)) {
      score -= state.difficulty === "hard" ? 70 : 36;
    }
  }

  if (state.rules.blocks && token.pos >= 0 && token.pos <= 50) {
    const index = trackIndex(token.color, token.pos);
    if (index != null) {
      const mine = state.tokens.filter(
        (item) => item.color === token.color && trackIndex(item.color, item.pos) === index,
      ).length;
      if (mine >= 2) score -= 40;
    }
  }

  if (state.difficulty === "hard") score += to * 0.35;
  if (dice === 6 && to === 0) score += 8;
  return score;
}

export function chooseToken(state: MatchState, rng: () => number = Math.random): string {
  const options = state.legal;
  if (options.length === 0) return "";
  if (options.length === 1) return options[0] ?? "";

  const ranked = options
    .map((id) => {
      const token = state.tokens.find((item) => item.id === id);
      const to =
        token && state.dice != null
          ? destination(token, state.dice, state.tokens, state.rules)
          : null;
      return { id, score: token && to != null ? scoreMove(state, token, to) : -9999 };
    })
    .sort((a, b) => b.score - a.score);

  if (state.difficulty === "easy" && rng() < 0.5) {
    return options[Math.floor(rng() * options.length)] ?? ranked[0]?.id ?? "";
  }
  if (state.difficulty === "medium" && rng() < 0.22) {
    const pool = ranked.slice(0, 2);
    return pool[Math.floor(rng() * pool.length)]?.id ?? ranked[0]?.id ?? "";
  }
  return ranked[0]?.id ?? "";
}
