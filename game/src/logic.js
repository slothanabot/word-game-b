// Chain Letter Rush — the pure game logic, no DOM in here so it can be
// tested on its own. One rule drives everything: every word you play must
// start with the last letter of the word before it. The chain is the game.
import { RARE_LETTERS, WORDS } from './words.js';

export const ROUND_SECONDS = 90;
export const MIN_WORD = 3;
export const STARTERS = ['s', 't', 'r', 'c', 'b', 'm', 'p', 'd', 'l', 'a'];

export function targetFor(round) {
  return 150 + (round - 1) * 100;
}

/** Points for a word at a given chain length (the combo multiplier). */
export function scoreWord(word, chainLength) {
  const letters = [...word];
  const rare = letters.filter((ch) => RARE_LETTERS.has(ch)).length;
  const base = word.length * 10 + rare * 15;
  const combo = 1 + Math.min(chainLength, 10) * 0.1;
  return Math.round(base * combo);
}

export function createGame(randomLetter) {
  const state = {
    round: 1,
    score: 0,
    roundScore: 0,
    timeLeft: ROUND_SECONDS,
    chain: [],
    used: new Set(),
    required: randomLetter ?? 's',
    over: false,
    won: false,
    message: '',
    hintsUsed: 0,
  };

  function requiredLetter() {
    return state.chain.length === 0 ? state.required : state.chain[state.chain.length - 1].slice(-1);
  }

  /** Play a word. Returns { ok, reason?, points? } and updates the state. */
  function submit(raw) {
    if (state.over) return { ok: false, reason: 'Round is over — start a new one.' };
    const word = raw.trim().toLowerCase();
    if (word.length < MIN_WORD) return { ok: false, reason: `Too short — words need ${MIN_WORD}+ letters.` };
    if (!/^[a-z]+$/.test(word)) return { ok: false, reason: 'Letters only, no spaces or numbers.' };
    const need = requiredLetter();
    if (word[0] !== need) {
      return state.chain.length === 0
        ? { ok: false, reason: `Must start with “${need.toUpperCase()}” — the opening letter.` }
        : { ok: false, reason: `Must start with “${need.toUpperCase()}” — the last letter of “${state.chain[state.chain.length - 1]}”.` };
    }
    if (state.used.has(word)) return { ok: false, reason: `“${word}” is already in your chain.` };
    if (!WORDS.has(word)) return { ok: false, reason: `“${word}” is not in this game's word list.` };
    const points = scoreWord(word, state.chain.length);
    state.chain.push(word);
    state.used.add(word);
    state.score += points;
    state.roundScore += points;
    state.message = `+${points} — “${word}”!`;
    if (state.roundScore >= targetFor(state.round)) {
      state.over = true;
      state.won = true;
      state.message = `Round ${state.round} cleared!`;
    }
    return { ok: true, points };
  }

  /** A hint costs 15 points and suggests a word for the required letter. */
  function hint() {
    if (state.over) return null;
    const need = requiredLetter();
    const options = [...WORDS].filter((w) => w[0] === need && !state.used.has(w) && w.length >= 4);
    if (options.length === 0) return null;
    const pick = options[Math.floor(Math.random() * options.length)];
    state.score = Math.max(0, state.score - 15);
    state.roundScore = Math.max(0, state.roundScore - 15);
    state.hintsUsed += 1;
    state.message = `Hint (−15): try “${pick}”`;
    return pick;
  }

  function tick(seconds) {
    if (state.over) return;
    state.timeLeft = Math.max(0, state.timeLeft - seconds);
    if (state.timeLeft === 0) {
      state.over = true;
      state.won = state.roundScore >= targetFor(state.round);
      state.message = state.won ? 'Time! Round cleared.' : 'Time! Target missed.';
    }
  }

  function nextRound() {
    state.round += 1;
    state.roundScore = 0;
    state.timeLeft = ROUND_SECONDS - Math.min(20, (state.round - 1) * 5);
    state.chain = [];
    state.used = new Set();
    state.required = STARTERS[(state.round - 1) % STARTERS.length];
    state.over = false;
    state.won = false;
    state.message = `Round ${state.round} — target ${targetFor(state.round)} points!`;
  }

  return { state, submit, hint, tick, nextRound, requiredLetter, scoreWord };
}
