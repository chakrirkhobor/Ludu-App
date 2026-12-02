import { useEffect } from "react";
import { Info, Volume2, VolumeX } from "lucide-react";
import { chooseToken } from "@/game/ai";
import { resumeAudio, setMuted, unlockAudio } from "@/game/audio";
import { COPY, type Lang } from "@/game/i18n";
import {
  COLOR_ORDER,
  currentColor,
  finishedCount,
  type Color,
  type Difficulty,
  type MatchState,
  type Token,
} from "@/game/rules";
import { useLudo } from "@/game/store";
import { Board } from "./Board";
import { Dice } from "./Dice";

const PREVIEW: Token[] = COLOR_ORDER.flatMap((color) =>
  [0, 1, 2, 3].map((n) => ({ id: `${color}-${n}`, color, n, pos: -1 })),
);

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const SEAT_GRID: Color[] = ["green", "yellow", "red", "blue"];

function resolvedNames(lang: Lang): Record<Color, string> {
  const { names } = useLudo.getState();
  const copy = COPY[lang];
  return {
    green: names.green.trim() || copy.colors.green,
    yellow: names.yellow.trim() || copy.colors.yellow,
    blue: names.blue.trim() || copy.colors.blue,
    red: names.red.trim() || copy.colors.red,
  };
}

function Director() {
  const phase = useLudo((state) => state.match?.phase);
  const turn = useLudo((state) => state.match?.turn);
  const rollId = useLudo((state) => state.match?.rollId);
  const legalKey = useLudo((state) => state.match?.legal.join(",") ?? "");
  const resolveKind = useLudo((state) => state.match?.resolve?.kind);
  const paused = useLudo((state) => state.rulesOpen || state.confirmQuit);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== " " && event.key !== "Enter") return;
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const match = useLudo.getState().match;
      if (!match || match.phase !== "await-roll") return;
      if (match.seats[currentColor(match)] !== "human") return;
      if (useLudo.getState().rulesOpen || useLudo.getState().confirmQuit) return;
      event.preventDefault();
      useLudo.getState().roll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (paused) return;
    const match = useLudo.getState().match;
    if (!match) return;
    if (match.phase === "await-roll") {
      if (match.seats[currentColor(match)] !== "cpu") return;
      const timer = window.setTimeout(() => useLudo.getState().roll(), 700);
      return () => window.clearTimeout(timer);
    }
    if (match.phase === "await-pick") {
      const cpu = match.seats[currentColor(match)] === "cpu";
      if (match.legal.length !== 1 && !cpu) return;
      const timer = window.setTimeout(() => {
        const latest = useLudo.getState().match;
        if (!latest || latest.phase !== "await-pick") return;
        const id = latest.legal.length === 1 ? latest.legal[0] : chooseToken(latest);
        if (id) useLudo.getState().pick(id);
      }, match.legal.length === 1 && !cpu ? 280 : 520);
      return () => window.clearTimeout(timer);
    }
    if (match.phase === "resolve") {
      const timer = window.setTimeout(
        () => useLudo.getState().ack(),
        match.resolve?.kind === "capture" ? 900 : 740,
      );
      return () => window.clearTimeout(timer);
    }
    return;
  }, [phase, turn, rollId, legalKey, resolveKind, paused]);

  return null;
}

function RulesSheet() {
  const lang = useLudo((state) => state.lang);
  const open = useLudo((state) => state.rulesOpen);
  const copy = COPY[lang];
  if (!open) return null;
  return (
    <div className="sheet-back" onMouseDown={() => useLudo.getState().openRules(false)}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id="rules-title">{copy.rules}</h2>
        <ol>
          {copy.ruleLines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <div className="sheet-actions">
          <button type="button" className="btn-brass" onClick={() => useLudo.getState().openRules(false)}>
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
}

function bannerText(match: MatchState, lang: Lang): string {
  const copy = COPY[lang];
  const color = currentColor(match);
  const name = match.names[color];
  if (match.phase === "over" && match.winner) return `${match.names[match.winner]} ${copy.win}`;
  if (match.resolve?.kind === "three-six" || match.lastEvent === "three-six") return copy.three;
  if (match.phase === "resolve" && match.resolve?.kind === "no-move") return copy.noMove;
  if (match.resolve?.kind === "capture" || match.lastEvent === "capture") return copy.capture;
  if (match.phase === "moving") return copy.moving;
  if (match.phase === "rolling") return copy.rolling;
  if (match.phase === "await-pick") return copy.pick;
  if (match.lastEvent === "bonus") return copy.bonus;
  if (match.lastEvent === "home") return copy.home;
  return match.seats[color] === "cpu" ? `${name} · ${copy.cpuTurn}` : `${name} · ${copy.yourTurn}`;
}

function Play({ match }: { match: MatchState }) {
  const lang = useLudo((state) => state.lang);
  const sound = useLudo((state) => state.sound);
  const copy = COPY[lang];
  const color = currentColor(match);
  const humanTurn = match.seats[color] === "human";
  const canRoll = match.phase === "await-roll" && humanTurn;
  const diceLabel = match.phase === "rolling" ? copy.rolling : canRoll ? copy.roll : match.names[color];
  const showChoices = match.phase === "await-pick" && humanTurn && match.legal.length > 1;

  return (
    <div className="play-shell" data-phase={match.phase}>
      <header className="topbar">
        <div className="wordmark">
          <span>{copy.latin}</span>
          <strong>{copy.app}</strong>
        </div>
        <div className="icon-row">
          <button type="button" className="icon-btn" onClick={() => useLudo.getState().openRules(true)} aria-label={copy.rules}>
            <Info size={18} />
          </button>
          <button type="button" className="chip" onClick={() => useLudo.getState().askQuit(true)}>
            {copy.quit}
          </button>
        </div>
      </header>
      <div className={match.lastEvent === "capture" ? "board-slot board-shake" : "board-slot"}>
        <Board
          tokens={match.tokens}
          legal={match.phase === "await-pick" ? match.legal : []}
          plan={match.phase === "moving" ? match.plan : null}
          active={match.phase === "over" ? match.winner : color}
          seated={match.order}
          interactive={match.phase === "await-pick" && humanTurn}
          sound={sound}
          names={match.names}
          onPick={(id) => useLudo.getState().pick(id)}
          onDone={() => useLudo.getState().finishMove()}
        />
      </div>
      <footer className="play-foot">
        <div>
          <p className="banner" aria-live="polite">
            {bannerText(match, lang)}
          </p>
          {showChoices ? (
            <div className="chip-row">
              {match.legal.map((id) => {
                const token = match.tokens.find((item) => item.id === id);
                if (!token) return null;
                return (
                  <button key={id} type="button" className="chip" data-on="true" onClick={() => useLudo.getState().pick(id)}>
                    {match.names[token.color]} {token.n + 1}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="players">
              {match.order.map((seat) => {
                const done = finishedCount(match.tokens, seat);
                return (
                  <div key={seat} className="pill" data-active={seat === color && match.phase !== "over"}>
                    <span className="swatch" data-color={seat} />
                    <b>{match.names[seat]}</b>
                    <span className="dots" aria-label={`${done}/4 ${copy.finished}`}>
                      {match.tokens
                        .filter((token) => token.color === seat)
                        .map((token) => (
                          <i
                            key={token.id}
                            className={token.pos === 56 ? "dot home" : token.pos >= 0 ? "dot out" : "dot"}
                          />
                        ))}
                      <em className="guti-count">{done}/4</em>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <Dice
          value={match.dice}
          rolling={match.phase === "rolling"}
          rollId={match.rollId}
          disabled={!canRoll}
          label={diceLabel}
          onRoll={() => useLudo.getState().roll()}
          onSettled={() => useLudo.getState().settle()}
        />
      </footer>
      {match.phase === "over" && match.winner ? (
        <div className="sheet-back">
          <div className="sheet win-card" role="dialog" aria-modal="true" aria-labelledby="win-title">
            <div className="confetti" aria-hidden>
              {Array.from({ length: 14 }, (_, index) => (
                <span key={index} className="confetti-bit" style={{ ["--i" as string]: index }} />
              ))}
            </div>
            <h2 id="win-title">
              {match.names[match.winner]} {copy.win}
            </h2>
            <p>{copy.winSub}</p>
            <div className="sheet-actions">
              <button type="button" className="btn-brass" onClick={() => useLudo.getState().rematch(resolvedNames(lang))}>
                {copy.again}
              </button>
              <button type="button" className="btn-ghost" onClick={() => useLudo.getState().leave()}>
                {copy.setup}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <QuitSheet />
    </div>
  );
}

function QuitSheet() {
  const open = useLudo((state) => state.confirmQuit);
  const lang = useLudo((state) => state.lang);
  const copy = COPY[lang];
  if (!open) return null;
  return (
    <div className="sheet-back" onMouseDown={() => useLudo.getState().askQuit(false)}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quit-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id="quit-title">{copy.quitAsk}</h2>
        <div className="sheet-actions">
          <button type="button" className="btn-brass" onClick={() => useLudo.getState().askQuit(false)}>
            {copy.stay}
          </button>
          <button type="button" className="btn-ghost" onClick={() => useLudo.getState().leave()}>
            {copy.leave}
          </button>
        </div>
      </div>
    </div>
  );
}

function Setup() {
  const lang = useLudo((state) => state.lang);
  const sound = useLudo((state) => state.sound);
  const seats = useLudo((state) => state.seats);
  const names = useLudo((state) => state.names);
  const difficulty = useLudo((state) => state.difficulty);
  const rules = useLudo((state) => state.rules);
  const stats = useLudo((state) => state.stats);
  const copy = COPY[lang];
  const active = COLOR_ORDER.filter((color) => seats[color] !== "off").length;

  return (
    <div className="setup-layout">
      <section className="setup-hero" aria-hidden>
        <div className="board-slot">
          <Board
            tokens={PREVIEW}
            legal={[]}
            plan={null}
            active={null}
            seated={COLOR_ORDER}
            interactive={false}
            sound={false}
            names={copy.colors}
            onPick={() => undefined}
            onDone={() => undefined}
          />
        </div>
      </section>
      <section className="setup-form">
        <header className="topbar">
          <div className="wordmark">
            <span>{copy.latin}</span>
            <strong>{copy.app}</strong>
          </div>
          <div className="icon-row">
            <button
              type="button"
              className="icon-btn lang-btn"
              aria-label={lang === "bn" ? "English" : "বাংলা"}
              onClick={() => useLudo.getState().setLang(lang === "bn" ? "en" : "bn")}
            >
              {copy.lang}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={sound ? copy.soundOn : copy.soundOff}
              onClick={() => {
                unlockAudio();
                useLudo.getState().toggleSound();
              }}
            >
              {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button type="button" className="icon-btn" aria-label={copy.rules} onClick={() => useLudo.getState().openRules(true)}>
              <Info size={18} />
            </button>
          </div>
        </header>
        <p className="tagline">{copy.tag}</p>
        <div className="chip-row">
          {(["cpu", "two", "four"] as const).map((preset) => (
            <button key={preset} type="button" className="chip" onClick={() => useLudo.getState().applyPreset(preset)}>
              {copy.presets[preset]}
            </button>
          ))}
        </div>
        <div className="seat-grid">
          {SEAT_GRID.map((color) => (
            <div key={color} className="seat-card">
              <button type="button" className="seat-cycle" onClick={() => useLudo.getState().cycleSeat(color)}>
                <span className="seat-kind">
                  <i className="swatch" data-color={color} />
                  {copy.colors[color]}
                </span>
                <span>{seats[color] === "human" ? copy.you : seats[color] === "cpu" ? copy.cpu : copy.off}</span>
              </button>
              <input
                className="name-input"
                value={names[color]}
                placeholder={copy.colors[color]}
                maxLength={14}
                aria-label={copy.colors[color]}
                onChange={(event) => useLudo.getState().setName(color, event.target.value)}
              />
            </div>
          ))}
        </div>
        <div>
          <button type="button" className="switch-row" aria-pressed={rules.threeSix} onClick={() => useLudo.getState().toggleRule("threeSix")}>
            {copy.threeSix}
            <span className="switch" data-on={rules.threeSix}><i /></span>
          </button>
          <button type="button" className="switch-row" aria-pressed={rules.captureBonus} onClick={() => useLudo.getState().toggleRule("captureBonus")}>
            {copy.captureBonus}
            <span className="switch" data-on={rules.captureBonus}><i /></span>
          </button>
          <button type="button" className="switch-row" aria-pressed={rules.blocks} onClick={() => useLudo.getState().toggleRule("blocks")}>
            {copy.blocks}
            <span className="switch" data-on={rules.blocks}><i /></span>
          </button>
        </div>
        <div className="diff-row" role="group" aria-label={copy.difficulty}>
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              className="chip"
              data-on={difficulty === level}
              onClick={() => useLudo.getState().setDifficulty(level)}
            >
              {copy.diff[level]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn-brass"
          data-testid="start-game"
          disabled={active < 2}
          onClick={() => useLudo.getState().start(resolvedNames(lang))}
        >
          {copy.start}
        </button>
        {active < 2 ? <p className="hint">{copy.need}</p> : null}
        {stats.played > 0 ? <p className="stats-line">{copy.stats(stats.wins, stats.played)}</p> : null}
      </section>
    </div>
  );
}

export function LudoApp() {
  const match = useLudo((state) => state.match);
  const hydrated = useLudo((state) => state.hydrated);
  const lang = useLudo((state) => state.lang);
  const sound = useLudo((state) => state.sound);
  const seats = useLudo((state) => state.seats);
  const names = useLudo((state) => state.names);
  const difficulty = useLudo((state) => state.difficulty);
  const rules = useLudo((state) => state.rules);
  const stats = useLudo((state) => state.stats);

  useEffect(() => {
    useLudo.getState().hydrate();
    const onPointer = () => unlockAudio();
    const onVis = () => {
      if (document.visibilityState === "visible") resumeAudio();
    };
    window.addEventListener("pointerdown", onPointer);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    setMuted(!sound);
  }, [sound]);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
    useLudo.getState().persist();
  }, [hydrated, lang, sound, seats, names, difficulty, rules, stats, match]);

  return (
    <main className="ludo-root">
      <Director />
      {match ? <Play match={match} /> : <Setup />}
      <RulesSheet />
    </main>
  );
}
