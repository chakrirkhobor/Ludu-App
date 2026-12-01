import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Info, n as Volume2, t as VolumeX } from "../_libs/lucide-react.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Bb4h8sWt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var COLOR_ORDER = [
	"green",
	"yellow",
	"blue",
	"red"
];
var ADDA_RULES = {
	threeSix: true,
	captureBonus: true,
	blocks: false
};
/** Clockwise track. Index 0 is the left edge, just above the green yard. */
var TRACK = [
	[6, 0],
	[6, 1],
	[6, 2],
	[6, 3],
	[6, 4],
	[6, 5],
	[5, 6],
	[4, 6],
	[3, 6],
	[2, 6],
	[1, 6],
	[0, 6],
	[0, 7],
	[0, 8],
	[1, 8],
	[2, 8],
	[3, 8],
	[4, 8],
	[5, 8],
	[6, 9],
	[6, 10],
	[6, 11],
	[6, 12],
	[6, 13],
	[6, 14],
	[7, 14],
	[8, 14],
	[8, 13],
	[8, 12],
	[8, 11],
	[8, 10],
	[8, 9],
	[9, 8],
	[10, 8],
	[11, 8],
	[12, 8],
	[13, 8],
	[14, 8],
	[14, 7],
	[14, 6],
	[13, 6],
	[12, 6],
	[11, 6],
	[10, 6],
	[9, 6],
	[8, 5],
	[8, 4],
	[8, 3],
	[8, 2],
	[8, 1],
	[8, 0],
	[7, 0]
];
var START_INDEX = {
	green: 1,
	yellow: 14,
	blue: 27,
	red: 40
};
/** Five private cells, then one exact step into the center. */
var HOME = {
	green: [
		[7, 1],
		[7, 2],
		[7, 3],
		[7, 4],
		[7, 5]
	],
	yellow: [
		[1, 7],
		[2, 7],
		[3, 7],
		[4, 7],
		[5, 7]
	],
	blue: [
		[7, 13],
		[7, 12],
		[7, 11],
		[7, 10],
		[7, 9]
	],
	red: [
		[13, 7],
		[12, 7],
		[11, 7],
		[10, 7],
		[9, 7]
	]
};
var YARD = {
	green: [
		[1.65, 1.65],
		[1.65, 3.35],
		[3.35, 1.65],
		[3.35, 3.35]
	],
	yellow: [
		[1.65, 10.65],
		[1.65, 12.35],
		[3.35, 10.65],
		[3.35, 12.35]
	],
	blue: [
		[10.65, 10.65],
		[10.65, 12.35],
		[12.35, 10.65],
		[12.35, 12.35]
	],
	red: [
		[10.65, 1.65],
		[10.65, 3.35],
		[12.35, 1.65],
		[12.35, 3.35]
	]
};
var FINISH = {
	green: [7, 6.12],
	yellow: [6.12, 7],
	blue: [7, 7.88],
	red: [7.88, 7]
};
var STAR_OFFSET = 8;
var SAFE_INDEXES = COLOR_ORDER.flatMap((color) => {
	const start = START_INDEX[color];
	return [start, (start + STAR_OFFSET) % TRACK.length];
});
var SAFE = new Set(SAFE_INDEXES);
function isSafeIndex(index) {
	return SAFE.has(index);
}
function trackIndex(color, pos) {
	if (pos < 0 || pos > 50) return null;
	return (START_INDEX[color] + pos) % TRACK.length;
}
function cellAt(color, pos, slot) {
	if (pos < 0) {
		const [r, c] = YARD[color][slot] ?? YARD[color][0];
		return {
			r,
			c
		};
	}
	if (pos >= 56) {
		const [r, c] = FINISH[color];
		const jitter = [
			[0, 0],
			[-.2, .16],
			[.18, .14],
			[.04, -.2]
		][slot] ?? [0, 0];
		return {
			r: r + jitter[0],
			c: c + jitter[1]
		};
	}
	if (pos >= 51) {
		const [r, c] = HOME[color][pos - 51] ?? HOME[color][0];
		return {
			r,
			c
		};
	}
	const [r, c] = TRACK[trackIndex(color, pos) ?? 0];
	return {
		r,
		c
	};
}
function routeCells(color, from, to, slot) {
	const cells = [];
	const start = from < 0 ? 0 : from;
	if (from < 0) cells.push(cellAt(color, -1, slot));
	for (let pos = start; pos <= to; pos += 1) cells.push(cellAt(color, pos, slot));
	return cells;
}
function tokensAt(tokens, index) {
	return tokens.filter((token) => trackIndex(token.color, token.pos) === index);
}
function enemyBlock(tokens, color, index) {
	const counts = /* @__PURE__ */ new Map();
	for (const token of tokensAt(tokens, index)) {
		if (token.color === color) continue;
		counts.set(token.color, (counts.get(token.color) ?? 0) + 1);
	}
	for (const count of counts.values()) if (count >= 2) return true;
	return false;
}
function destination(token, dice, tokens, rules) {
	if (token.pos >= 56) return null;
	if (token.pos < 0) {
		if (dice !== 6) return null;
		if (rules.blocks && enemyBlock(tokens, token.color, START_INDEX[token.color])) return null;
		return 0;
	}
	const next = token.pos + dice;
	if (next > 56) return null;
	if (rules.blocks) for (let pos = token.pos + 1; pos <= Math.min(next, 50); pos += 1) {
		const index = trackIndex(token.color, pos);
		if (index != null && enemyBlock(tokens, token.color, index)) return null;
	}
	return next;
}
function capturedTokens(tokens, mover, dest) {
	if (dest < 0 || dest > 50) return [];
	const index = trackIndex(mover.color, dest);
	if (index == null || isSafeIndex(index)) return [];
	const groups = /* @__PURE__ */ new Map();
	for (const token of tokensAt(tokens, index)) {
		if (token.color === mover.color || token.id === mover.id) continue;
		const list = groups.get(token.color) ?? [];
		list.push(token);
		groups.set(token.color, list);
	}
	const captured = [];
	for (const list of groups.values()) if (list.length === 1 && list[0]) captured.push(list[0]);
	return captured;
}
function legalTokenIds(tokens, color, dice, rules) {
	const ids = [];
	for (const token of tokens) {
		if (token.color !== color) continue;
		if (destination(token, dice, tokens, rules) != null) ids.push(token.id);
	}
	return ids;
}
function createMatch(opts) {
	const order = COLOR_ORDER.filter((color) => opts.seats[color] !== "off");
	const tokens = [];
	for (const color of order) for (let n = 0; n < 4; n += 1) tokens.push({
		id: `${color}-${n}`,
		color,
		n,
		pos: -1
	});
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
		lastEvent: null
	};
}
function currentColor(state) {
	return state.order[state.turn] ?? "green";
}
function requestRoll(state, rng = Math.random) {
	if (state.phase !== "await-roll" || state.order.length < 2) return state;
	const dice = 1 + Math.floor(rng() * 6);
	return {
		...state,
		phase: "rolling",
		dice,
		rollId: state.rollId + 1,
		legal: [],
		plan: null,
		lastEvent: null
	};
}
function settleRoll(state) {
	if (state.phase !== "rolling" || state.dice == null) return state;
	const color = currentColor(state);
	const dice = state.dice;
	if (dice === 6 && state.rules.threeSix && state.sixStreak >= 2) return {
		...state,
		sixStreak: 0,
		phase: "resolve",
		resolve: {
			kind: "three-six",
			keepTurn: false
		},
		legal: [],
		plan: null,
		lastEvent: "three-six"
	};
	const legal = legalTokenIds(state.tokens, color, dice, state.rules);
	if (legal.length === 0) return {
		...state,
		sixStreak: 0,
		phase: "resolve",
		resolve: {
			kind: "no-move",
			keepTurn: false
		},
		legal: [],
		plan: null,
		lastEvent: "no-move"
	};
	return {
		...state,
		sixStreak: dice === 6 ? state.sixStreak + 1 : 0,
		phase: "await-pick",
		legal,
		resolve: null,
		plan: null
	};
}
function planMove(state, tokenId) {
	if (state.phase !== "await-pick" || state.dice == null) return state;
	if (!state.legal.includes(tokenId)) return state;
	const token = state.tokens.find((item) => item.id === tokenId);
	if (!token) return state;
	const to = destination(token, state.dice, state.tokens, state.rules);
	if (to == null) return state;
	const captures = capturedTokens(state.tokens, token, to).map((item) => item.id);
	const bonus = state.dice === 6 || captures.length > 0 && state.rules.captureBonus;
	return {
		...state,
		phase: "moving",
		legal: [],
		plan: {
			tokenId,
			from: token.pos,
			to,
			captures,
			bonus
		}
	};
}
function passTurn(state, tokens) {
	return {
		...state,
		tokens,
		turn: (state.turn + 1) % state.order.length,
		sixStreak: 0,
		phase: "await-roll",
		legal: [],
		plan: null,
		resolve: null
	};
}
function commitPlan(state) {
	const plan = state.plan;
	if (!plan || state.phase !== "moving") return state;
	const tokens = state.tokens.map((token) => {
		if (token.id === plan.tokenId) return {
			...token,
			pos: plan.to
		};
		if (plan.captures.includes(token.id)) return {
			...token,
			pos: -1
		};
		return token;
	});
	const color = currentColor(state);
	if (tokens.filter((token) => token.color === color).every((token) => token.pos === 56)) return {
		...state,
		tokens,
		phase: "over",
		winner: color,
		plan: null,
		legal: [],
		resolve: null,
		lastEvent: "win"
	};
	if (plan.captures.length > 0) return {
		...state,
		tokens,
		phase: "resolve",
		resolve: {
			kind: "capture",
			keepTurn: plan.bonus
		},
		plan: null,
		legal: [],
		lastEvent: "capture"
	};
	if (plan.bonus) return {
		...state,
		tokens,
		phase: "await-roll",
		plan: null,
		legal: [],
		resolve: null,
		lastEvent: plan.to === 56 ? "home" : "bonus"
	};
	return {
		...passTurn(state, tokens),
		lastEvent: plan.to === 56 ? "home" : null
	};
}
function ackResolve(state) {
	if (state.phase !== "resolve" || !state.resolve) return state;
	if (state.resolve.keepTurn) return {
		...state,
		phase: "await-roll",
		resolve: null,
		plan: null,
		legal: []
	};
	return passTurn(state, state.tokens);
}
function finishedCount(tokens, color) {
	return tokens.filter((token) => token.color === color && token.pos === 56).length;
}
function threatened(tokens, token, pos) {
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
function scoreMove(state, token, to) {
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
	for (const captured of captures) score += 110 + Math.max(0, captured.pos) * 2;
	if (token.pos >= 0 && token.pos <= 50 && threatened(state.tokens, token, token.pos)) score += 36;
	if (to <= 50) {
		const index = trackIndex(token.color, to);
		if (index != null && isSafeIndex(index)) score += 22;
		if (state.difficulty !== "easy" && threatened(state.tokens, {
			...token,
			pos: to
		}, to)) score -= state.difficulty === "hard" ? 70 : 36;
	}
	if (state.rules.blocks && token.pos >= 0 && token.pos <= 50) {
		const index = trackIndex(token.color, token.pos);
		if (index != null) {
			if (state.tokens.filter((item) => item.color === token.color && trackIndex(item.color, item.pos) === index).length >= 2) score -= 40;
		}
	}
	if (state.difficulty === "hard") score += to * .35;
	if (dice === 6 && to === 0) score += 8;
	return score;
}
function chooseToken(state, rng = Math.random) {
	const options = state.legal;
	if (options.length === 0) return "";
	if (options.length === 1) return options[0] ?? "";
	const ranked = options.map((id) => {
		const token = state.tokens.find((item) => item.id === id);
		const to = token && state.dice != null ? destination(token, state.dice, state.tokens, state.rules) : null;
		return {
			id,
			score: token && to != null ? scoreMove(state, token, to) : -9999
		};
	}).sort((a, b) => b.score - a.score);
	if (state.difficulty === "easy" && rng() < .5) return options[Math.floor(rng() * options.length)] ?? ranked[0]?.id ?? "";
	if (state.difficulty === "medium" && rng() < .22) {
		const pool = ranked.slice(0, 2);
		return pool[Math.floor(rng() * pool.length)]?.id ?? ranked[0]?.id ?? "";
	}
	return ranked[0]?.id ?? "";
}
var ctx = null;
var master = null;
var wantMute = false;
function unlockAudio() {
	if (typeof window === "undefined") return;
	const AudioCtx = window.AudioContext;
	if (!AudioCtx) return;
	if (!ctx) {
		ctx = new AudioCtx({ latencyHint: "interactive" });
		master = ctx.createGain();
		master.gain.value = wantMute ? 0 : .9;
		master.connect(ctx.destination);
	}
	if (ctx.state === "suspended") ctx.resume();
}
function setMuted(muted) {
	wantMute = muted;
	if (!ctx || !master) return;
	master.gain.setTargetAtTime(muted ? 0 : .9, ctx.currentTime, .02);
}
function resumeAudio() {
	if (ctx && ctx.state === "suspended") ctx.resume();
}
function tone(freq, dur, type, volume, delay = 0) {
	if (!ctx || !master || wantMute) return;
	const t = ctx.currentTime + delay;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t);
	gain.gain.setValueAtTime(1e-4, t);
	gain.gain.exponentialRampToValueAtTime(Math.max(1e-4, volume), t + .012);
	gain.gain.exponentialRampToValueAtTime(1e-4, t + dur);
	osc.connect(gain);
	gain.connect(master);
	osc.start(t);
	osc.stop(t + dur + .03);
	osc.onended = () => {
		osc.disconnect();
		gain.disconnect();
	};
}
function sfxRoll() {
	tone(210, .07, "triangle", .18);
	tone(140, .09, "sine", .1, .04);
}
function sfxStep() {
	tone(380 + Math.random() * 90, .045, "triangle", .06);
}
function sfxSix() {
	tone(523, .09, "sine", .1);
	tone(784, .12, "sine", .08, .07);
}
function sfxCapture() {
	tone(180, .14, "sawtooth", .06);
	tone(120, .2, "triangle", .1, .03);
}
function sfxWin() {
	[
		523,
		659,
		784,
		1046
	].forEach((freq, index) => tone(freq, .16, "sine", .09, index * .09));
}
function sfxNope() {
	tone(98, .14, "sine", .08);
}
var COPY = {
	bn: {
		app: "লুডু আড্ডা",
		latin: "Ludu Adda",
		tag: "চার ঘর, এক ছক্কা",
		start: "খেলা শুরু",
		need: "অন্তত দুই ঘর চালু রাখো",
		you: "তুমি",
		cpu: "কম্পিউটার",
		off: "বন্ধ",
		colors: {
			green: "সবুজ",
			yellow: "হলুদ",
			blue: "নীল",
			red: "লাল"
		},
		diff: {
			easy: "সহজ",
			medium: "মাঝারি",
			hard: "শক্ত"
		},
		difficulty: "কম্পিউটার",
		rules: "নিয়ম",
		close: "বন্ধ করো",
		threeSix: "তিন ছক্কা বাতিল",
		captureBonus: "কাটলে আবার পালা",
		blocks: "দুই গুটি একত্রে ব্লক",
		presets: {
			cpu: "বনাম কম্পিউটার",
			two: "দুইজন",
			four: "চারজন"
		},
		roll: "ছক্কা ফেলো",
		rolling: "ছক্কা ঘুরছে",
		yourTurn: "তোমার পালা",
		cpuTurn: "পালা চলছে",
		pick: "একটা গুটি নামাও",
		moving: "গুটি চলছে",
		noMove: "কোনো চাল নেই",
		three: "তিন ছক্কা — পালা বাতিল",
		capture: "কেটে ঘরে পাঠানো হলো",
		bonus: "আবার ছক্কা ফেলো",
		home: "একটা গুটি ঘরে ঢুকল",
		win: "জিতল",
		winSub: "চার গুটি আগে ঘরে উঠেছে",
		again: "আরেক দান",
		setup: "সেটআপ",
		quit: "বন্ধ",
		quitAsk: "এই দান ছেড়ে যাবে?",
		stay: "খেলে যাও",
		leave: "বেরিয়ে যাও",
		soundOn: "শব্দ বন্ধ",
		soundOff: "শব্দ চালু",
		lang: "EN",
		stats: (wins, played) => `${wins} জয় · ${played} খেলা`,
		finished: "ঘরে",
		ruleLines: [
			"ছক্কা ৬ না পড়লে গুটি ঘর থেকে বের হয় না। ৬ খরচ হয়ে স্টার্টে বসে, তারপর আরেকবার ছক্কা।",
			"টানা তিনবার ৬ পড়লে সেই পালা বাতিল।",
			"প্রতিপক্ষের একা গুটির উপর নামলে সে নিজের ঘরে ফিরে যায়। তারা আর স্টার্ট নিরাপদ।",
			"নিজের দুই গুটি এক ঘরে থাকলে কাটা যায় না। ব্লক চালু থাকলে ওই ঘর পার হওয়াও যায় না।",
			"রঙিন সারিতে ঢুকতে ঠিক সংখ্যা লাগে। চার গুটি আগে মাঝখানে তুললে জয়।"
		]
	},
	en: {
		app: "Ludu Adda",
		latin: "চার ঘরের লুডু",
		tag: "Four houses, one die",
		start: "Start game",
		need: "Keep at least two houses in",
		you: "You",
		cpu: "Computer",
		off: "Off",
		colors: {
			green: "Green",
			yellow: "Yellow",
			blue: "Blue",
			red: "Red"
		},
		diff: {
			easy: "Easy",
			medium: "Medium",
			hard: "Hard"
		},
		difficulty: "Computer",
		rules: "Rules",
		close: "Close",
		threeSix: "Three sixes cancel",
		captureBonus: "Extra turn on capture",
		blocks: "Two tokens block",
		presets: {
			cpu: "Vs computer",
			two: "Two players",
			four: "Four players"
		},
		roll: "Roll",
		rolling: "Rolling",
		yourTurn: "Your turn",
		cpuTurn: "Playing",
		pick: "Tap a token",
		moving: "Moving",
		noMove: "No legal move",
		three: "Three sixes — turn cancelled",
		capture: "Captured and sent home",
		bonus: "Roll again",
		home: "A token reached home",
		win: "wins",
		winSub: "All four tokens are home",
		again: "Play again",
		setup: "Setup",
		quit: "Quit",
		quitAsk: "Leave this match?",
		stay: "Keep playing",
		leave: "Leave",
		soundOn: "Mute",
		soundOff: "Sound",
		lang: "বাং",
		stats: (wins, played) => `${wins} wins · ${played} played`,
		finished: "home",
		ruleLines: [
			"A token leaves the yard only on a 6. The 6 places it on the start square, then you roll again.",
			"Three sixes in a row cancel that turn.",
			"Landing on a single enemy sends it home. Stars and start squares are safe.",
			"Two of your tokens on one square cannot be captured. With blocks on, nobody may pass that square.",
			"The home stretch needs an exact roll. First to bring all four tokens to the center wins."
		]
	}
};
var KEY = "ludu-adda-v1";
var defaultSeats = () => ({
	green: "human",
	yellow: "off",
	blue: "cpu",
	red: "off"
});
var emptyNames = () => ({
	green: "",
	yellow: "",
	blue: "",
	red: ""
});
function activeCount(seats) {
	return COLOR_ORDER.filter((color) => seats[color] !== "off").length;
}
function readSave() {
	if (typeof localStorage === "undefined") return null;
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed.version !== 1) return null;
		return parsed;
	} catch {
		return null;
	}
}
var useLudo = create((set, get) => ({
	hydrated: false,
	lang: "bn",
	sound: true,
	seats: defaultSeats(),
	names: emptyNames(),
	difficulty: "medium",
	rules: { ...ADDA_RULES },
	stats: {
		played: 0,
		wins: 0
	},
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
		if (match && (match.phase === "rolling" || match.phase === "moving")) match = {
			...match,
			phase: "await-roll",
			plan: null,
			dice: null,
			legal: []
		};
		set({
			hydrated: true,
			lang: saved.lang,
			sound: saved.sound,
			seats: saved.seats,
			names: saved.names,
			difficulty: saved.difficulty,
			rules: saved.rules,
			stats: saved.stats,
			match
		});
	},
	persist: () => {
		if (!get().hydrated || typeof localStorage === "undefined") return;
		const snap = get();
		let match = snap.match;
		if (match && (match.phase === "rolling" || match.phase === "moving")) return;
		const payload = {
			version: 1,
			lang: snap.lang,
			sound: snap.sound,
			seats: snap.seats,
			names: snap.names,
			difficulty: snap.difficulty,
			rules: snap.rules,
			stats: snap.stats,
			match
		};
		localStorage.setItem(KEY, JSON.stringify(payload));
	},
	setLang: (lang) => set({ lang }),
	toggleSound: () => set({ sound: !get().sound }),
	setName: (color, name) => set({ names: {
		...get().names,
		[color]: name.slice(0, 14)
	} }),
	cycleSeat: (color) => {
		const order = [
			"human",
			"cpu",
			"off"
		];
		const next = order[(order.indexOf(get().seats[color]) + 1) % order.length] ?? "human";
		set({ seats: {
			...get().seats,
			[color]: next
		} });
	},
	setDifficulty: (difficulty) => set({ difficulty }),
	toggleRule: (key) => set({ rules: {
		...get().rules,
		[key]: !get().rules[key]
	} }),
	applyPreset: (preset) => {
		if (preset === "cpu") set({ seats: {
			green: "human",
			yellow: "off",
			blue: "cpu",
			red: "off"
		} });
		if (preset === "two") set({ seats: {
			green: "human",
			yellow: "off",
			blue: "human",
			red: "off"
		} });
		if (preset === "four") set({ seats: {
			green: "human",
			yellow: "human",
			blue: "human",
			red: "human"
		} });
	},
	openRules: (open) => set({ rulesOpen: open }),
	askQuit: (open) => set({ confirmQuit: open }),
	start: (resolvedNames) => {
		if (activeCount(get().seats) < 2) return;
		unlockAudio();
		set({
			match: createMatch({
				seats: get().seats,
				names: resolvedNames,
				rules: get().rules,
				difficulty: get().difficulty
			}),
			confirmQuit: false
		});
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
				difficulty: current.difficulty
			}),
			confirmQuit: false
		});
	},
	leave: () => set({
		match: null,
		confirmQuit: false
	}),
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
			const humanWon = next.winner != null && next.seats[next.winner] === "human";
			set({
				match: next,
				stats: {
					played: get().stats.played + 1,
					wins: get().stats.wins + (humanWon ? 1 : 0)
				}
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
	}
}));
var STARS = SAFE_INDEXES.filter((index) => !COLOR_ORDER.some((color) => START_INDEX[color] === index));
var ARROW = {
	green: "e",
	yellow: "s",
	blue: "w",
	red: "n"
};
function starPath(cx, cy, r) {
	let d = "";
	for (let i = 0; i < 8; i += 1) {
		const angle = Math.PI / 4 * i - Math.PI / 2;
		const radius = i % 2 === 0 ? r : r * .42;
		d += `${i === 0 ? "M" : "L"}${(cx + Math.cos(angle) * radius).toFixed(3)} ${(cy + Math.sin(angle) * radius).toFixed(3)}`;
	}
	return `${d}Z`;
}
function arrowPath(x, y, dir) {
	const s = .16;
	const pts = {
		e: [
			[x + s, y],
			[x - s, y - s * .8],
			[x - s, y + s * .8]
		],
		w: [
			[x - s, y],
			[x + s, y - s * .8],
			[x + s, y + s * .8]
		],
		s: [
			[x, y + s],
			[x - s * .8, y - s],
			[x + s * .8, y - s]
		],
		n: [
			[x, y - s],
			[x - s * .8, y + s],
			[x + s * .8, y + s]
		]
	}[dir];
	return `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]} L${pts[2][0]} ${pts[2][1]}Z`;
}
function centerOf(cell) {
	return {
		x: cell.c + .5,
		y: cell.r + .5
	};
}
var BoardArt = (0, import_react.memo)(function BoardArt({ active, seated }) {
	const seatedSet = new Set(seated);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: -.5,
			y: -.5,
			width: 16,
			height: 16,
			rx: .62,
			fill: "url(#ludo-wood)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: -.22,
			y: -.22,
			width: 15.44,
			height: 15.44,
			rx: .42,
			fill: "none",
			stroke: "var(--color-brass)",
			strokeWidth: .08
		}),
		COLOR_ORDER.map((color) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			opacity: seatedSet.has(color) ? 1 : .38,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: color === "yellow" || color === "blue" ? 9 : 0,
					y: color === "red" || color === "blue" ? 9 : 0,
					width: 6,
					height: 6,
					rx: .35,
					fill: `var(--color-p-${color})`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: (color === "yellow" || color === "blue" ? 9 : 0) + .55,
					y: (color === "red" || color === "blue" ? 9 : 0) + .55,
					width: 4.9,
					height: 4.9,
					rx: .45,
					fill: "var(--color-ink)",
					opacity: .16
				}),
				YARD[color].map(([r, c], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: c + .5,
					cy: r + .5,
					r: .42,
					fill: "var(--color-ivory)",
					opacity: .28
				}, index)),
				active === color ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: (color === "yellow" || color === "blue" ? 9 : 0) + .08,
					y: (color === "red" || color === "blue" ? 9 : 0) + .08,
					width: 5.84,
					height: 5.84,
					rx: .4,
					fill: "none",
					stroke: "var(--color-brass-2)",
					strokeWidth: .1
				}) : null
			]
		}, color)),
		TRACK.map(([r, c], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: c,
			y: r,
			width: 1,
			height: 1,
			fill: "var(--color-ivory)",
			stroke: "var(--color-line)",
			strokeWidth: .04
		}, index)),
		COLOR_ORDER.map((color) => HOME[color].map(([r, c], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: c,
			y: r,
			width: 1,
			height: 1,
			fill: `var(--color-p-${color})`,
			stroke: "var(--color-line)",
			strokeWidth: .03
		}, `${color}-${index}`))),
		COLOR_ORDER.map((color) => {
			const [r, c] = TRACK[START_INDEX[color]];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: c,
				y: r,
				width: 1,
				height: 1,
				fill: `var(--color-p-${color})`
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: arrowPath(c + .5, r + .5, ARROW[color]),
				fill: "var(--color-ivory)",
				opacity: .9
			})] }, color);
		}),
		COLOR_ORDER.map((color) => HOME[color].map(([r, c], index) => index === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: arrowPath(c + .5, r + .5, ARROW[color]),
			fill: "var(--color-ivory)",
			opacity: .85
		}, `${color}-arrow`) : null)),
		STARS.map((index) => {
			const [r, c] = TRACK[index];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: starPath(c + .5, r + .5, .3),
				fill: "var(--color-brass)"
			}, index);
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: "6,6 9,6 7.5,7.5",
			fill: "var(--color-p-yellow)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: "9,6 9,9 7.5,7.5",
			fill: "var(--color-p-blue)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: "9,9 6,9 7.5,7.5",
			fill: "var(--color-p-red)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: "6,9 6,6 7.5,7.5",
			fill: "var(--color-p-green)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: 7.5,
			cy: 7.5,
			r: .46,
			fill: "var(--color-ivory)"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: 7.5,
			cy: 7.5,
			r: .18,
			fill: "var(--color-brass)"
		}),
		[
			[-.18, -.18],
			[14.88, -.18],
			[-.18, 14.88],
			[14.88, 14.88]
		].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x,
			cy: y,
			r: .16,
			fill: "var(--color-brass-2)",
			stroke: "var(--color-brass)",
			strokeWidth: .04
		}, `${x}-${y}`))
	] });
});
function TokenMark({ color }) {
	if (color === "green") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		r: .09,
		fill: "var(--color-ivory)"
	});
	if (color === "yellow") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x: -.07,
		y: -.07,
		width: .14,
		height: .14,
		transform: "rotate(45)",
		fill: "var(--color-ivory)"
	});
	if (color === "blue") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		d: "M0 -0.1 L0.09 0.08 L-0.09 0.08 Z",
		fill: "var(--color-ivory)"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x: -.07,
		y: -.07,
		width: .14,
		height: .14,
		rx: .02,
		fill: "var(--color-ivory)"
	});
}
function pointAlong(points, t) {
	if (points.length === 0) return {
		x: 0,
		y: 0
	};
	if (points.length === 1 || t <= 0) return points[0] ?? {
		x: 0,
		y: 0
	};
	if (t >= 1) return points[points.length - 1] ?? {
		x: 0,
		y: 0
	};
	const scaled = t * (points.length - 1);
	const index = Math.min(points.length - 2, Math.floor(scaled));
	const local = scaled - index;
	const eased = local < .5 ? 2 * local * local : 1 - (-2 * local + 2) ** 2 / 2;
	const a = points[index];
	const b = points[index + 1];
	if (!a || !b) return points[0] ?? {
		x: 0,
		y: 0
	};
	const hop = Math.sin(local * Math.PI) * .38;
	return {
		x: a.x + (b.x - a.x) * eased,
		y: a.y + (b.y - a.y) * eased - hop
	};
}
function Board({ tokens, legal, plan, active, seated, interactive, sound, names, onPick, onDone }) {
	const [progress, setProgress] = (0, import_react.useState)(0);
	const doneRef = (0, import_react.useRef)(onDone);
	doneRef.current = onDone;
	const planKey = plan ? `${plan.tokenId}:${plan.from}:${plan.to}` : "";
	const soundRef = (0, import_react.useRef)(sound);
	soundRef.current = sound;
	(0, import_react.useEffect)(() => {
		if (!plan) {
			setProgress(0);
			return;
		}
		const token = tokens.find((item) => item.id === plan.tokenId);
		const steps = Math.max(1, (token ? routeCells(token.color, plan.from, plan.to, token.n).length : 2) - 1);
		const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 40 : Math.min(1500, Math.max(280, steps * 125));
		let frame = 0;
		let lastStep = -1;
		const start = performance.now();
		let cancelled = false;
		const tick = (now) => {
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
	const route = plan && moving ? routeCells(moving.color, plan.from, plan.to, moving.n).map(centerOf) : [];
	const resting = tokens.map((token) => {
		if (plan && token.id === plan.tokenId) return {
			token,
			at: pointAlong(route, progress),
			moving: true
		};
		return {
			token,
			at: centerOf(cellAt(token.color, token.pos, token.n)),
			moving: false
		};
	});
	const stacks = /* @__PURE__ */ new Map();
	for (const item of resting) {
		if (item.moving) continue;
		const key = `${item.at.x.toFixed(2)},${item.at.y.toFixed(2)}`;
		stacks.set(key, (stacks.get(key) ?? 0) + 1);
	}
	const seen = /* @__PURE__ */ new Map();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "board-frame",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "-0.72 -0.72 16.44 16.44",
			role: "img",
			"aria-label": "Ludu board",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "ludo-wood",
					x1: "0",
					y1: "0",
					x2: "1",
					y2: "1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0",
						stopColor: "#6a3d28"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: "#3a2116"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("filter", {
					id: "pawn",
					x: "-40%",
					y: "-40%",
					width: "180%",
					height: "180%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("feDropShadow", {
						dx: "0",
						dy: "0.05",
						stdDeviation: "0.045",
						floodColor: "#1a120c",
						floodOpacity: "0.4"
					})
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardArt, {
					active,
					seated
				}),
				resting.slice().sort((a, b) => Number(a.token.color === active) - Number(b.token.color === active) || Number(a.moving) - Number(b.moving)).map(({ token, at, moving: isMoving }) => {
					const key = `${at.x.toFixed(2)},${at.y.toFixed(2)}`;
					const count = stacks.get(key) ?? 1;
					const index = seen.get(key) ?? 0;
					if (!isMoving) seen.set(key, index + 1);
					const spread = !isMoving && count > 1 ? (index - (count - 1) / 2) * .16 : 0;
					const canPick = interactive && legal.includes(token.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						"data-testid": `token-${token.id}`,
						transform: `translate(${at.x + spread} ${at.y})`,
						role: canPick ? "button" : void 0,
						tabIndex: canPick ? 0 : void 0,
						"aria-label": canPick ? names[token.color] : void 0,
						onPointerDown: (event) => {
							if (!canPick) return;
							event.preventDefault();
							event.stopPropagation();
							onPick(token.id);
						},
						onKeyDown: (event) => {
							if (!canPick) return;
							if (event.key === "Enter" || event.key === " ") {
								event.preventDefault();
								onPick(token.id);
							}
						},
						children: [
							canPick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								className: "ludo-legal",
								r: .52,
								fill: "none",
								stroke: "var(--color-ink)",
								strokeWidth: .06
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								filter: "url(#pawn)",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										r: .36,
										fill: `var(--color-p-${token.color}-deep)`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										r: .28,
										fill: `var(--color-p-${token.color})`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cy: -.08,
										r: .14,
										fill: "var(--color-ivory)",
										opacity: .28
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenMark, { color: token.color })
								]
							}),
							canPick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								r: .55,
								fill: "transparent"
							}) : null
						]
					}, token.id);
				})
			]
		})
	});
}
var PIPS = {
	1: [[1, 1]],
	2: [[0, 2], [2, 0]],
	3: [
		[0, 2],
		[1, 1],
		[2, 0]
	],
	4: [
		[0, 0],
		[0, 2],
		[2, 0],
		[2, 2]
	],
	5: [
		[0, 0],
		[0, 2],
		[1, 1],
		[2, 0],
		[2, 2]
	],
	6: [
		[0, 0],
		[0, 1],
		[0, 2],
		[2, 0],
		[2, 1],
		[2, 2]
	]
};
function Pips({ n }) {
	const spots = PIPS[n] ?? PIPS[1];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "dice-pips",
		"aria-hidden": true,
		children: Array.from({ length: 9 }, (_, index) => {
			const row = Math.floor(index / 3);
			const col = index % 3;
			const on = spots.some(([c, r]) => c === col && r === row);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: on ? "pip" : "pip pip-off" }, index);
		})
	});
}
function Dice({ value, rolling, rollId, disabled, label, onRoll, onSettled }) {
	const [face, setFace] = (0, import_react.useState)(value ?? 5);
	const settled = (0, import_react.useRef)(onSettled);
	settled.current = onSettled;
	(0, import_react.useEffect)(() => {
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
	}, [
		rolling,
		rollId,
		value
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "dice-wrap",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: rolling ? "dice dice-roll" : "dice",
			"data-testid": "dice",
			disabled,
			"aria-label": label,
			onClick: onRoll,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pips, { n: face })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "dice-caption",
			children: label
		})]
	});
}
var PREVIEW = COLOR_ORDER.flatMap((color) => [
	0,
	1,
	2,
	3
].map((n) => ({
	id: `${color}-${n}`,
	color,
	n,
	pos: -1
})));
var DIFFICULTIES = [
	"easy",
	"medium",
	"hard"
];
var SEAT_GRID = [
	"green",
	"yellow",
	"red",
	"blue"
];
function resolvedNames(lang) {
	const { names } = useLudo.getState();
	const copy = COPY[lang];
	return {
		green: names.green.trim() || copy.colors.green,
		yellow: names.yellow.trim() || copy.colors.yellow,
		blue: names.blue.trim() || copy.colors.blue,
		red: names.red.trim() || copy.colors.red
	};
}
function Director() {
	const phase = useLudo((state) => state.match?.phase);
	const turn = useLudo((state) => state.match?.turn);
	const rollId = useLudo((state) => state.match?.rollId);
	const legalKey = useLudo((state) => state.match?.legal.join(",") ?? "");
	const resolveKind = useLudo((state) => state.match?.resolve?.kind);
	const paused = useLudo((state) => state.rulesOpen || state.confirmQuit);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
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
	(0, import_react.useEffect)(() => {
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
			const timer = window.setTimeout(() => useLudo.getState().ack(), match.resolve?.kind === "capture" ? 900 : 740);
			return () => window.clearTimeout(timer);
		}
	}, [
		phase,
		turn,
		rollId,
		legalKey,
		resolveKind,
		paused
	]);
	return null;
}
function RulesSheet() {
	const lang = useLudo((state) => state.lang);
	const open = useLudo((state) => state.rulesOpen);
	const copy = COPY[lang];
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sheet-back",
		onMouseDown: () => useLudo.getState().openRules(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sheet",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "rules-title",
			onMouseDown: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "rules-title",
					children: copy.rules
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: copy.ruleLines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sheet-actions",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-brass",
						onClick: () => useLudo.getState().openRules(false),
						children: copy.close
					})
				})
			]
		})
	});
}
function bannerText(match, lang) {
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
function Play({ match }) {
	const lang = useLudo((state) => state.lang);
	const sound = useLudo((state) => state.sound);
	const copy = COPY[lang];
	const color = currentColor(match);
	const humanTurn = match.seats[color] === "human";
	const canRoll = match.phase === "await-roll" && humanTurn;
	const diceLabel = match.phase === "rolling" ? copy.rolling : canRoll ? copy.roll : match.names[color];
	const showChoices = match.phase === "await-pick" && humanTurn && match.legal.length > 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "play-shell",
		"data-phase": match.phase,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "topbar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "wordmark",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copy.latin }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: copy.app })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "icon-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "icon-btn",
						onClick: () => useLudo.getState().openRules(true),
						"aria-label": copy.rules,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { size: 18 })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						onClick: () => useLudo.getState().askQuit(true),
						children: copy.quit
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: match.lastEvent === "capture" ? "board-slot board-shake" : "board-slot",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {
					tokens: match.tokens,
					legal: match.phase === "await-pick" ? match.legal : [],
					plan: match.phase === "moving" ? match.plan : null,
					active: match.phase === "over" ? match.winner : color,
					seated: match.order,
					interactive: match.phase === "await-pick" && humanTurn,
					sound,
					names: match.names,
					onPick: (id) => useLudo.getState().pick(id),
					onDone: () => useLudo.getState().finishMove()
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "play-foot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "banner",
					"aria-live": "polite",
					children: bannerText(match, lang)
				}), showChoices ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "chip-row",
					children: match.legal.map((id) => {
						const token = match.tokens.find((item) => item.id === id);
						if (!token) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "chip",
							"data-on": "true",
							onClick: () => useLudo.getState().pick(id),
							children: [
								match.names[token.color],
								" ",
								token.n + 1
							]
						}, id);
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "players",
					children: match.order.map((seat) => {
						const done = finishedCount(match.tokens, seat);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pill",
							"data-active": seat === color && match.phase !== "over",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "swatch",
									"data-color": seat
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: match.names[seat] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dots",
									"aria-label": `${done} ${copy.finished}`,
									children: match.tokens.filter((token) => token.color === seat).map((token) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: token.pos === 56 ? "dot home" : token.pos >= 0 ? "dot out" : "dot" }, token.id))
								})
							]
						}, seat);
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dice, {
					value: match.dice,
					rolling: match.phase === "rolling",
					rollId: match.rollId,
					disabled: !canRoll,
					label: diceLabel,
					onRoll: () => useLudo.getState().roll(),
					onSettled: () => useLudo.getState().settle()
				})]
			}),
			match.phase === "over" && match.winner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sheet-back",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sheet win-card",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "win-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "confetti",
							"aria-hidden": true,
							children: Array.from({ length: 14 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "confetti-bit",
								style: { ["--i"]: index }
							}, index))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "win-title",
							children: [
								match.names[match.winner],
								" ",
								copy.win
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: copy.winSub }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sheet-actions",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn-brass",
								onClick: () => useLudo.getState().rematch(resolvedNames(lang)),
								children: copy.again
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn-ghost",
								onClick: () => useLudo.getState().leave(),
								children: copy.setup
							})]
						})
					]
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuitSheet, {})
		]
	});
}
function QuitSheet() {
	const open = useLudo((state) => state.confirmQuit);
	const copy = COPY[useLudo((state) => state.lang)];
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sheet-back",
		onMouseDown: () => useLudo.getState().askQuit(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sheet",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "quit-title",
			onMouseDown: (event) => event.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "quit-title",
				children: copy.quitAsk
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sheet-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-brass",
					onClick: () => useLudo.getState().askQuit(false),
					children: copy.stay
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-ghost",
					onClick: () => useLudo.getState().leave(),
					children: copy.leave
				})]
			})]
		})
	});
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "setup-layout",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "setup-hero",
			"aria-hidden": true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "board-slot",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {
					tokens: PREVIEW,
					legal: [],
					plan: null,
					active: null,
					seated: COLOR_ORDER,
					interactive: false,
					sound: false,
					names: copy.colors,
					onPick: () => void 0,
					onDone: () => void 0
				})
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "setup-form",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "topbar",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "wordmark",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copy.latin }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: copy.app })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "icon-row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "icon-btn lang-btn",
								"aria-label": lang === "bn" ? "English" : "বাংলা",
								onClick: () => useLudo.getState().setLang(lang === "bn" ? "en" : "bn"),
								children: copy.lang
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "icon-btn",
								"aria-label": sound ? copy.soundOn : copy.soundOff,
								onClick: () => {
									unlockAudio();
									useLudo.getState().toggleSound();
								},
								children: sound ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { size: 18 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { size: 18 })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "icon-btn",
								"aria-label": copy.rules,
								onClick: () => useLudo.getState().openRules(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { size: 18 })
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "tagline",
					children: copy.tag
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "chip-row",
					children: [
						"cpu",
						"two",
						"four"
					].map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						onClick: () => useLudo.getState().applyPreset(preset),
						children: copy.presets[preset]
					}, preset))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "seat-grid",
					children: SEAT_GRID.map((color) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "seat-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "seat-cycle",
							onClick: () => useLudo.getState().cycleSeat(color),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "seat-kind",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
									className: "swatch",
									"data-color": color
								}), copy.colors[color]]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seats[color] === "human" ? copy.you : seats[color] === "cpu" ? copy.cpu : copy.off })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "name-input",
							value: names[color],
							placeholder: copy.colors[color],
							maxLength: 14,
							"aria-label": copy.colors[color],
							onChange: (event) => useLudo.getState().setName(color, event.target.value)
						})]
					}, color))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "switch-row",
						"aria-pressed": rules.threeSix,
						onClick: () => useLudo.getState().toggleRule("threeSix"),
						children: [copy.threeSix, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "switch",
							"data-on": rules.threeSix,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "switch-row",
						"aria-pressed": rules.captureBonus,
						onClick: () => useLudo.getState().toggleRule("captureBonus"),
						children: [copy.captureBonus, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "switch",
							"data-on": rules.captureBonus,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "switch-row",
						"aria-pressed": rules.blocks,
						onClick: () => useLudo.getState().toggleRule("blocks"),
						children: [copy.blocks, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "switch",
							"data-on": rules.blocks,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
						})]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "diff-row",
					role: "group",
					"aria-label": copy.difficulty,
					children: DIFFICULTIES.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						"data-on": difficulty === level,
						onClick: () => useLudo.getState().setDifficulty(level),
						children: copy.diff[level]
					}, level))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-brass",
					"data-testid": "start-game",
					disabled: active < 2,
					onClick: () => useLudo.getState().start(resolvedNames(lang)),
					children: copy.start
				}),
				active < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hint",
					children: copy.need
				}) : null,
				stats.played > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "stats-line",
					children: copy.stats(stats.wins, stats.played)
				}) : null
			]
		})]
	});
}
function LudoApp() {
	const match = useLudo((state) => state.match);
	const hydrated = useLudo((state) => state.hydrated);
	const lang = useLudo((state) => state.lang);
	const sound = useLudo((state) => state.sound);
	const seats = useLudo((state) => state.seats);
	const names = useLudo((state) => state.names);
	const difficulty = useLudo((state) => state.difficulty);
	const rules = useLudo((state) => state.rules);
	const stats = useLudo((state) => state.stats);
	(0, import_react.useEffect)(() => {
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
	(0, import_react.useEffect)(() => {
		setMuted(!sound);
	}, [sound]);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		document.documentElement.lang = lang === "bn" ? "bn" : "en";
		useLudo.getState().persist();
	}, [
		hydrated,
		lang,
		sound,
		seats,
		names,
		difficulty,
		rules,
		stats,
		match
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "ludo-root",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Director, {}),
			match ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { match }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Setup, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RulesSheet, {})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LudoApp, {});
}
//#endregion
export { Home as component };
