import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { chooseToken } from "./ai.ts";
import {
  ADDA_RULES,
  HOME,
  HOUSE_RULES,
  SAFE_INDEXES,
  START_INDEX,
  TRACK,
  YARD,
  ackResolve,
  capturedTokens,
  cellAt,
  commitPlan,
  createMatch,
  destination,
  legalTokenIds,
  planMove,
  requestRoll,
  settleRoll,
  trackIndex,
  type Color,
  type MatchState,
  type Seat,
  type Token,
} from "./rules.ts";

const seats: Record<Color, Seat> = {
  green: "human",
  yellow: "off",
  blue: "cpu",
  red: "off",
};

const names = { green: "G", yellow: "Y", blue: "B", red: "R" };

function match(partial?: Partial<MatchState>): MatchState {
  return { ...createMatch({ seats, names, rules: ADDA_RULES, difficulty: "hard" }), ...partial };
}

function token(color: Color, n: number, pos: number): Token {
  return { id: `${color}-${n}`, color, n, pos };
}

describe("board geometry", () => {
  it("has a unique 52-cell ring that stays on the cross", () => {
    assert.equal(TRACK.length, 52);
    const keys = new Set(TRACK.map(([r, c]) => `${r},${c}`));
    assert.equal(keys.size, 52);
    for (const [r, c] of TRACK) {
      const onCross = (r >= 6 && r <= 8) || (c >= 6 && c <= 8);
      const inCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;
      assert.equal(onCross && !inCenter, true, `${r},${c}`);
    }
  });

  it("starts are safe, 13 apart, and beside each yard", () => {
    assert.deepEqual(
      [START_INDEX.green, START_INDEX.yellow, START_INDEX.blue, START_INDEX.red],
      [1, 14, 27, 40],
    );
    for (const index of Object.values(START_INDEX)) assert.equal(SAFE_INDEXES.includes(index), true);
    const [gr, gc] = TRACK[START_INDEX.green];
    assert.equal(gr, 6);
    assert.ok(gc <= 5);
    const [yr, yc] = TRACK[START_INDEX.yellow];
    assert.equal(yr <= 5, true);
    assert.equal(yc, 8);
    const [br, bc] = TRACK[START_INDEX.blue];
    assert.equal(br, 8);
    assert.equal(bc >= 9, true);
    const [rr, rc] = TRACK[START_INDEX.red];
    assert.equal(rr >= 9, true);
    assert.equal(rc, 6);
  });

  it("turns off the ring into a private 5-cell home, then the center", () => {
    const colors: Color[] = ["green", "yellow", "blue", "red"];
    for (const color of colors) {
      const last = cellAt(color, 50, 0);
      const home = cellAt(color, 51, 0);
      const end = cellAt(color, 55, 0);
      assert.equal(Math.abs(last.r - home.r) + Math.abs(last.c - home.c), 1, color);
      assert.deepEqual([end.r, end.c], HOME[color][4]);
      assert.equal(destination(token(color, 0, 50), 6, [], ADDA_RULES), 56);
      assert.equal(destination(token(color, 0, 55), 1, [], ADDA_RULES), 56);
      assert.equal(destination(token(color, 0, 55), 2, [], ADDA_RULES), null);
    }
    assert.equal(YARD.green.length, 4);
  });
});

describe("rules", () => {
  it("needs a six to leave the yard, and that six is spent on the exit", () => {
    const yard = token("green", 0, -1);
    assert.equal(destination(yard, 5, [yard], ADDA_RULES), null);
    assert.equal(destination(yard, 6, [yard], ADDA_RULES), 0);
    const state = settleRoll(match({ phase: "rolling", dice: 6, tokens: [yard, token("green", 1, -1), token("blue", 0, -1), token("blue", 1, -1)] }));
    assert.equal(state.phase, "await-pick");
    const moving = planMove(state, "green-0");
    assert.equal(moving.plan?.to, 0);
    assert.equal(commitPlan(moving).tokens.find((item) => item.id === "green-0")?.pos, 0);
  });

  it("walks the shared ring and wraps per color", () => {
    assert.equal(trackIndex("green", 0), 1);
    assert.equal(trackIndex("yellow", 0), 14);
    assert.equal(trackIndex("green", 50), 51);
    assert.deepEqual(cellAt("green", 0, 0), { r: 6, c: 1 });
    assert.deepEqual(cellAt("blue", 0, 0), { r: 8, c: 13 });
  });

  it("captures a lone enemy on landing, not on safe squares or in the stretch", () => {
    const mover = token("green", 0, 0);
    const prey = token("blue", 0, trackIndex("green", 3)! - START_INDEX.blue);
    const bluePos = (trackIndex("green", 3)! - START_INDEX.blue + 52) % 52;
    const enemy = token("blue", 0, bluePos);
    assert.equal(trackIndex("blue", enemy.pos), trackIndex("green", 3));
    assert.equal(capturedTokens([mover, enemy], mover, 3).length, 1);
    const safeEnemy = token("blue", 1, (START_INDEX.yellow - START_INDEX.blue + 52) % 52);
    const steps = (START_INDEX.yellow - START_INDEX.green + 52) % 52;
    assert.equal(capturedTokens([mover, safeEnemy], mover, steps).length, 0);
    assert.equal(capturedTokens([mover, enemy], mover, 51).length, 0);
    void prey;
  });

  it("will not capture a pair, and blocks stop a pass when house rules are on", () => {
    const mover = token("green", 0, 0);
    const a = token("blue", 0, 4);
    const b = token("blue", 1, 4);
    const blueAt = (index: number) => (index - START_INDEX.blue + 52) % 52;
    const pairA = token("blue", 0, blueAt(trackIndex("green", 4)!));
    const pairB = token("blue", 1, blueAt(trackIndex("green", 4)!));
    assert.equal(capturedTokens([mover, pairA, pairB], mover, 4).length, 0);
    assert.equal(destination(mover, 4, [mover, pairA, pairB], ADDA_RULES), 4);
    assert.equal(destination(mover, 4, [mover, pairA, pairB], HOUSE_RULES), null);
    assert.equal(destination(mover, 6, [mover, pairA, pairB], HOUSE_RULES), null);
    void a;
    void b;
  });

  it("voids the third six, passes when nothing can move, and grants one bonus turn", () => {
    const base = match({
      phase: "rolling",
      dice: 6,
      sixStreak: 2,
      tokens: [token("green", 0, 10), token("blue", 0, -1)],
    });
    const voided = settleRoll(base);
    assert.equal(voided.resolve?.kind, "three-six");
    assert.equal(ackResolve(voided).turn, 1);

    const stuck = settleRoll(
      match({
        phase: "rolling",
        dice: 2,
        tokens: [token("green", 0, 55), token("blue", 0, 3)],
      }),
    );
    assert.equal(stuck.resolve?.kind, "no-move");

    const bonus = commitPlan(
      planMove(
        settleRoll(
          match({
            phase: "rolling",
            dice: 6,
            tokens: [token("green", 0, 3), token("blue", 0, 1)],
          }),
        ),
        "green-0",
      ),
    );
    assert.equal(bonus.phase, "await-roll");
    assert.equal(bonus.turn, 0);
    assert.equal(bonus.lastEvent, "bonus");
  });

  it("sends a captured token home and can end the match", () => {
    const enemyIndex = trackIndex("green", 4)!;
    const enemy = token("blue", 0, (enemyIndex - START_INDEX.blue + 52) % 52);
    const rolled = settleRoll(
      match({
        phase: "rolling",
        dice: 4,
        rules: ADDA_RULES,
        tokens: [token("green", 0, 0), token("green", 1, 56), token("green", 2, 56), token("green", 3, 56), enemy],
      }),
    );
    const done = commitPlan(planMove(rolled, "green-0"));
    assert.equal(done.tokens.find((item) => item.id === "blue-0")?.pos, -1);
    assert.equal(done.resolve?.kind, "capture");
    assert.equal(ackResolve(done).turn, 0);

    const finisher = token("green", 0, 54);
    const almost = settleRoll(
      match({
        phase: "rolling",
        dice: 2,
        tokens: [finisher, token("green", 1, 56), token("green", 2, 56), token("green", 3, 56), token("blue", 0, 0)],
      }),
    );
    const over = commitPlan(planMove(almost, "green-0"));
    assert.equal(over.phase, "over");
    assert.equal(over.winner, "green");
  });

  it("ignores input outside the owning phase", () => {
    const state = match();
    assert.equal(planMove(state, "green-0"), state);
    assert.equal(requestRoll({ ...state, phase: "rolling", dice: 3 }).rollId, state.rollId);
    const rolled = requestRoll(state, () => 0);
    assert.equal(rolled.dice, 1);
    assert.deepEqual(legalTokenIds(rolled.tokens, "green", 1, ADDA_RULES), []);
  });
});

describe("ai", () => {
  it("takes a capture over a quiet step on hard", () => {
    const enemyIndex = trackIndex("green", 6)!;
    const enemy = token("blue", 0, (enemyIndex - START_INDEX.blue + 52) % 52);
    const state = settleRoll(
      match({
        phase: "rolling",
        dice: 4,
        difficulty: "hard",
        tokens: [token("green", 0, 2), token("green", 1, 0), enemy, token("blue", 1, 20)],
      }),
    );
    assert.equal(chooseToken(state, () => 0.99), "green-0");
  });
});
