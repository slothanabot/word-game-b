// Chain Letter Rush — boot and the one loop: screens (title, play, round
// end), the 90-second timer, the input, and the beeps. The rules live in
// logic.js; this file only shows them. ?seed=N fixes the opening letter.
// ?shot=start|play|end (with &seed=N) stages that scene instead of running
// the loop, paints it once, and sets window.__shotReady for a screenshot.
import { createGame, targetFor } from './logic.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'chain-letter-rush-best';
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const $ = (id) => document.getElementById(id);
const status = $('status');
let game = createGame('srtcbmpdla'[seed % 10]);

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage off: best lasts this visit only */ }
}

let best = readBest();
let screen = 'title';
let lastTick = 0;

/** A tiny WebAudio blip — no sound files, no network. */
let audio = null;
function beep(freq, ms) {
  try {
    audio = audio ?? new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    osc.connect(gain); gain.connect(audio.destination);
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    osc.start(); osc.stop(audio.currentTime + ms / 1000);
  } catch { /* sound is decoration, never a blocker */ }
}

function show(name) {
  screen = name;
  for (const id of ['screen-title', 'screen-play', 'screen-over']) {
    $(id).classList.toggle('active', id === `screen-${name}`);
  }
}

function render() {
  const s = game.state;
  $('hudScore').textContent = s.score;
  $('hudRound').textContent = s.round;
  $('hudTarget').textContent = targetFor(s.round);
  $('hudTime').textContent = Math.ceil(s.timeLeft);
  $('hudChain').textContent = s.chain.length;
  $('hudBest').textContent = Math.max(best, s.score);
  $('timerfill').style.width = `${(s.timeLeft / 90) * 100}%`;
  $('timerfill').style.background = s.timeLeft <= 15 ? '#b71c1c' : '#2e7d32';
  const need = game.requiredLetter().toUpperCase();
  $('requiredTile').textContent = need;
  $('requiredText').innerHTML = s.chain.length === 0
    ? `Your word must start with <b>${need}</b>. It becomes the last letter of the word you play.`
    : `Your word must start with <b>${need}</b> — the last letter of “${s.chain[s.chain.length - 1]}”.`;
  $('chainCount').textContent = s.chain.length;
  const chainEl = $('chain');
  if (s.chain.length === 0) {
    chainEl.innerHTML = '<span id="chainEmpty">No words yet — play your first word to start the chain.</span>';
  } else {
    chainEl.innerHTML = s.chain.map((w, i) =>
      `<span class="chainword">${w}${i < s.chain.length - 1 ? '<span class="arrow">&rarr;</span>' : ''}</span>`).join('');
  }
}

function say(message, bad) {
  const el = $('message');
  el.textContent = message;
  el.classList.toggle('bad', Boolean(bad));
  status.textContent = message;
}

function startRound() {
  game.state.timeLeft = 90 - Math.min(20, (game.state.round - 1) * 5);
  game.state.over = false;
  $('wordInput').value = '';
  say(game.state.message || `Round ${game.state.round} — target ${targetFor(game.state.round)}!`);
  show('play');
  render();
  $('wordInput').focus();
  lastTick = performance.now();
  requestAnimationFrame(frame);
}

function endRound() {
  const s = game.state;
  if (s.score > best) { best = s.score; saveBest(best); }
  $('endTitle').textContent = s.won ? `Round ${s.round} cleared!` : `Time's up!`;
  $('endScore').textContent = `${s.score} pts`;
  $('endStats').innerHTML = s.won
    ? `You beat the target of <b>${targetFor(s.round)}</b> with a chain of <b>${s.chain.length}</b> words.`
    : `Target was <b>${targetFor(s.round)}</b> — you scored <b>${s.roundScore}</b> this round with <b>${s.chain.length}</b> words in the chain.`;
  $('endChain').textContent = s.chain.length ? `Chain: ${s.chain.join(' → ')}` : '';
  $('btnNext').style.display = s.won ? '' : 'none';
  $('btnAgain').textContent = s.won ? 'Replay this round' : 'Play again';
  show('over');
  render();
  beep(s.won ? 880 : 220, 220);
}

function playWord() {
  const input = $('wordInput');
  const word = input.value;
  if (!word.trim()) return;
  const result = game.submit(word);
  if (result.ok) {
    input.value = '';
    say(game.state.message);
    beep(660, 90);
    if (game.state.over) { render(); endRound(); return; }
  } else {
    say(result.reason, true);
    beep(180, 140);
  }
  render();
  input.focus();
}

function frame(now) {
  if (screen !== 'play') return;
  const dt = Math.min(0.25, (now - lastTick) / 1000);
  lastTick = now;
  game.tick(dt);
  render();
  if (game.state.over) { endRound(); return; }
  requestAnimationFrame(frame);
}

$('btnStart').addEventListener('click', () => { beep(520, 90); startRound(); });
$('btnPlay').addEventListener('click', playWord);
$('wordInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') playWord(); });
$('btnHint').addEventListener('click', () => {
  const pick = game.hint();
  say(pick ? game.state.message : 'No hint left for this letter — try a short word.', !pick);
  render();
});
$('btnNext').addEventListener('click', () => { game.nextRound(); startRound(); });
$('btnAgain').addEventListener('click', () => {
  game = createGame('srtcbmpdla'[seed % 10]);
  startRound();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'play') { /* timer keeps running: the clock is the game */ }
});

if (shot) {
  // Screenshot mode: fixed opening letter so the staged chain always fits.
  game = createGame('s');
  stageShot(shot, game, { show, render, say, endRound, startRound });
  render();
  window.__shotReady = true;
} else {
  say('');
  render();
  status.textContent = 'Chain Letter Rush. Press Start to play.';
}
