"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { recordRecentlyPlayed } from "@/core/storage";
import {
  GAME_FULLSCREEN_CHANGE_EVENT,
  clearGameLaunchFullscreenRequest,
  exitGameLaunchFullscreen,
  isGameLaunchFullscreenActive,
} from "@/lib/game-fullscreen";
import { emptyBoard, landing, resolve, nextValue, formatValue, COLS, type Board } from "./model";
import styles from "./number-tiles.module.css";

const ROOT = "/games/number-tiles/";
const KEY = "gaming-platform:number-tiles:best";
type Screen = "menu" | "playing" | "paused" | "over" | "help";
type Flight = {
  value: bigint; left: number; top: number; width: number; height: number;
  dx: number; dy: number; scale: number; active: boolean;
};
const zero = BigInt(0);

function loadBest() {
  try { const v = BigInt(localStorage.getItem(KEY) || "0"); return v > zero ? v : zero; }
  catch { return zero; }
}
function Digits({ value }: { value: bigint }) {
  const text = formatValue(value);
  if (!/^[0-9.KMBTQai]+$/.test(text)) return <span title={value.toString()}>{text}</span>;
  return <span className={styles.digits} role="img" aria-label={value.toString()}>
    {[...text].map((c, i) => <span key={`${c}-${i}`} style={{ backgroundImage: `url(${ROOT}fonts/glyphs/glyph_${c === "." ? "dot" : c}.png)` }} />)}
  </span>;
}
function Tile({ value }: { value: bigint | null }) {
  if (value === null) return null;
  const base = value <= BigInt(1048576) ? value.toString() : ["gold", "purple", "cyan", "pink", "blue", "green"][value.toString(2).length % 6];
  return <span className={styles.tile} style={{ backgroundImage: `url(${ROOT}tiles/base/tile_${base}_base.png)` }}><Digits value={value} /></span>;
}
function ActionButton({ children, onClick, disabled = false, kind = "blue" }: { children: ReactNode; onClick: () => void; disabled?: boolean; kind?: "blue" | "coral" | "soft" }) {
  return <button type="button" className={`${styles.actionButton} ${styles[kind]}`} onClick={onClick} disabled={disabled}>{children}</button>;
}

export default function NumberTiles() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [current, setCurrent] = useState(BigInt(2));
  const [next, setNext] = useState(BigInt(2));
  const [queueStep, setQueueStep] = useState(0);
  const [score, setScore] = useState(zero);
  const [best, setBest] = useState(zero);
  const [highest, setHighest] = useState(BigInt(2));
  const [selected, setSelected] = useState(2);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [comboCount, setComboCount] = useState(0);
  const [celebration, setCelebration] = useState<"nice" | "unbelievable" | null>(null);
  const [lives, setLives] = useState(3);
  const [settings, setSettings] = useState(false);
  const [music, setMusic] = useState(true);
  const [sound, setSound] = useState(true);
  const [full, setFull] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);

  const livesRef = useRef(3);
  const highestRef = useRef(BigInt(2));
  const root = useRef<HTMLDivElement>(null);
  const currentBlockRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const locked = useRef(false), generation = useRef(0), discardLock = useRef(false);
  const flightResolve = useRef<(() => void) | null>(null);
  const flightTimer = useRef<number | null>(null);
  const effects = useRef(new Set<HTMLAudioElement>());
  const soundRef = useRef(true);
  const screenRef = useRef<Screen>("menu");
  const go = (s: Screen) => { screenRef.current = s; setScreen(s); };

  function finishFlight() {
    if (flightTimer.current !== null) window.clearTimeout(flightTimer.current);
    flightTimer.current = null;
    const done = flightResolve.current;
    flightResolve.current = null;
    setFlight(null);
    done?.();
  }

  useEffect(() => {
    const activeEffects = effects.current;
    const timer = window.setTimeout(() => setBest(loadBest()), 0);
    return () => {
      window.clearTimeout(timer);
      generation.current++;
      if (flightTimer.current !== null) window.clearTimeout(flightTimer.current);
      flightResolve.current?.();
      flightResolve.current = null;
      for (const a of activeEffects) a.pause();
      activeEffects.clear();
    };
  }, []);
  useEffect(() => {
    if (!music || (screen !== "menu" && screen !== "playing") || settings) return;
    let a: HTMLAudioElement | null = null;
    const play = () => {
      if (!a) {
        a = new Audio(ROOT + "audio/music/" + (screen === "menu" ? "menu" : "gameplay") + "-background-music.ogg");
        a.loop = true; a.volume = .28;
      }
      void a.play().catch(() => { });
    };
    // Gameplay music still starts when entering the playing screen.
    if (screen === "playing") play();
    window.addEventListener("pointerdown", play);
    window.addEventListener("keydown", play);
    return () => {
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("keydown", play);
      if (a) { a.pause(); a.removeAttribute("src"); a.load(); }
    };
  }, [screen, music, settings]);
  useEffect(() => {
    const pause = () => { if (screenRef.current === "playing") { screenRef.current = "paused"; setScreen("paused"); } };
    const hidden = () => { if (document.hidden) pause(); };
    window.addEventListener("blur", pause); document.addEventListener("visibilitychange", hidden);
    return () => { window.removeEventListener("blur", pause); document.removeEventListener("visibilitychange", hidden); };
  }, []);
  useEffect(() => {
    if (!full) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [full]);

  useEffect(() => {
    let wasDocumentFullscreen =
      document.fullscreenElement === document.documentElement;
    let wasFullscreen = isGameLaunchFullscreenActive();

    const syncFullscreen = () => {
      const isDocumentFullscreen =
        document.fullscreenElement === document.documentElement;

      if (
        wasDocumentFullscreen &&
        !isDocumentFullscreen &&
        document.fullscreenElement === null
      ) {
        clearGameLaunchFullscreenRequest();
      }

      const nextFullscreen =
        isDocumentFullscreen || isGameLaunchFullscreenActive();

      if (
        wasFullscreen &&
        !nextFullscreen &&
        screenRef.current === "playing"
      ) {
        go("paused");
      }

      setFull(nextFullscreen);
      wasDocumentFullscreen = isDocumentFullscreen;
      wasFullscreen = nextFullscreen;
    };

    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    window.addEventListener(GAME_FULLSCREEN_CHANGE_EVENT, syncFullscreen);

    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      window.removeEventListener(GAME_FULLSCREEN_CHANGE_EVENT, syncFullscreen);
    };
  }, []);

  function handleExitFullscreen() {
    if (screenRef.current === "playing") {
      go("paused");
    }

    setFull(false);
    void exitGameLaunchFullscreen();
  }

  function handleToggleFullscreen() {
    if (full) {
      handleExitFullscreen();
    } else {
      setFull(true);
    }
  }

  function sfx(name: string) {
    if (!soundRef.current) return;
    const a = new Audio(ROOT + "audio/sfx/" + name + ".ogg"); a.volume = .65; effects.current.add(a);
    const done = () => { effects.current.delete(a); };
    a.onended = done; a.onerror = done; void a.play().catch(done);
  }
  async function animateFlight(pos: number, value: bigint) {
    const from = currentBlockRef.current?.getBoundingClientRect();
    const to = cellRefs.current[pos]?.getBoundingClientRect();
    const bounds = root.current?.getBoundingClientRect();
    if (!from || !to || !bounds) return;
    const width = from.width, height = from.height;
    const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    const scale = Math.min(to.width / width, to.height / height);
    await new Promise<void>(resolve => {
      flightResolve.current = resolve;
      setFlight({ value, left: from.left - bounds.left, top: from.top - bounds.top, width, height, dx, dy, scale, active: false });
      requestAnimationFrame(() => requestAnimationFrame(() => setFlight(v => v ? { ...v, active: true } : v)));
      flightTimer.current = window.setTimeout(finishFlight, 850);
    });
  }

  function reset() {
    generation.current++; finishFlight(); locked.current = false; setBusy(false);
    highestRef.current = BigInt(2);
    livesRef.current = 3; discardLock.current = false;
    setBoard(emptyBoard()); setCurrent(BigInt(2)); setNext(nextValue(highestRef.current)); setQueueStep(v => v + 1); setScore(zero); setHighest(BigInt(2));
    setLives(3); setFlash([]); setMessage(""); setComboCount(0); setCelebration(null); setSelected(2); setSettings(false);
    go("playing"); recordRecentlyPlayed("game-006", "number-tiles"); root.current?.focus(); sfx("button-click");
  }
  function home() {
    generation.current++; finishFlight(); locked.current = false; setBusy(false); setFlash([]); setMessage("");
    setComboCount(0); setCelebration(null); setSettings(false); go("menu");
  }
  function discardCurrent() {
    if (locked.current || discardLock.current || screenRef.current !== "playing" || settings || livesRef.current <= 0) return;
    discardLock.current = true;
    livesRef.current = Math.max(0, livesRef.current - 1);
    setLives(livesRef.current);
    setCurrent(next);
    setNext(nextValue(highestRef.current));
    setQueueStep(v => v + 1);
    setMessage("BLOCK DISCARDED");
    window.setTimeout(() => { discardLock.current = false; }, 250);
    sfx("power-up");
    window.setTimeout(() => setMessage(v => v === "BLOCK DISCARDED" ? "" : v), 850);
  }
  async function shoot(col: number) {
    if (locked.current || screenRef.current !== "playing" || settings) return;
    const pos = landing(board, col);
    if (pos < 0) { sfx("invalid-move"); return; }
    locked.current = true; setBusy(true); const token = generation.current;
    const wait = async (ms: number) => {
      await new Promise<void>(r => window.setTimeout(r, ms));
      while (token === generation.current && screenRef.current === "paused") await new Promise<void>(r => window.setTimeout(r, 80));
      return token === generation.current;
    };
    setSelected(col); sfx("tile-shoot");

    // Capture the outgoing tile for its flight animation, then immediately
    // promote Next -> Current and generate a fresh Next tile.
    const launchedValue = current;
    const promotedValue = next;
    const upcomingValue = nextValue(highestRef.current);
    const flightAnimation = animateFlight(pos, launchedValue);
    setCurrent(promotedValue);
    setNext(upcomingValue);
    setQueueStep(v => v + 1);

    await flightAnimation;
    if (token !== generation.current) return;
    const placed = [...board]; placed[pos] = current; setBoard(placed); setFlash([pos]); sfx("tile-land");
    let total = score, high = highest > launchedValue ? highest : launchedValue, chain = 0, final = placed;
    setHighest(high); highestRef.current = high;
    if (!await wait(130)) return;
    for (const step of resolve(placed, pos)) {
      chain++;
      setComboCount(chain);
      setFlash(step.group);
      setMessage(chain >= 2 ? `COMBO X${chain}` : "MERGED!");
      if (chain === 3) setCelebration("nice");
      else if (chain > 3) setCelebration("unbelievable");
      sfx(chain > 1 ? "chain-merge" : step.group.length > 2 ? "merge-multi" : "merge-small");
      if (!await wait(175)) return;
      setBoard(step.board); total += step.value; high = high > step.value ? high : step.value;
      setScore(total); setHighest(high); highestRef.current = high;
      if (total > loadBest()) { try { localStorage.setItem(KEY, total.toString()); } catch { } }
      setBest(v => v > total ? v : total);
      if (!await wait(110)) return;
      final = step.settled.board; setBoard(final); setFlash([step.settled.anchor]);
      if (!await wait(135)) return;
    }
    setFlash([]); setMessage(""); setComboCount(0);
    if (chain >= 3) {
      sfx("combo-bonus");
      if (!await wait(950)) return;
      setCelebration(null);
    } else setCelebration(null);
    setBusy(false);
    if (final.every(v => v !== null)) { go("over"); sfx("game-over"); }
    locked.current = false;
  }

  const rootStyle = { backgroundImage: `url(${ROOT}backgrounds/game-background.jpg)` };
  const flightStyle = flight ? ({
    left: flight.left, top: flight.top, width: flight.width, height: flight.height,
    transform: flight.active ? `translate3d(${flight.dx}px,${flight.dy}px,0) scale(${flight.scale})` : "translate3d(0,0,0) scale(1)"
  } as CSSProperties) : undefined;

  return <div ref={root} tabIndex={0} className={`${styles.root} ${full ? styles.full : ""}`} style={rootStyle} onKeyDown={e => {
    if (e.target instanceof HTMLButtonElement && (e.key === "Enter" || e.key === " ")) return;
    if (e.key === "Escape") { if (settings) setSettings(false); else if (screen === "playing") go("paused"); else if (full) handleExitFullscreen(); else if (screen === "paused") go("playing"); return; }
    if (screen !== "playing" || settings) return;
    if (["ArrowLeft", "ArrowRight", " ", "Enter"].includes(e.key)) e.preventDefault();
    if (e.key === "ArrowLeft") setSelected(v => Math.max(0, v - 1));
    if (e.key === "ArrowRight") setSelected(v => Math.min(4, v + 1));
    if ((e.key === " " || e.key === "Enter") && !e.repeat) void shoot(selected);
  }}>
    <button className={styles.fullButton} onClick={handleToggleFullscreen}>{full ? "Exit fullscreen" : "Fullscreen"}</button>
    {screen === "menu" ? <div className={styles.menu}>
      <div className={styles.logo}>NUMBER <span>TILES</span></div>
      <p className={styles.tagline}>TOP STACK • MERGE • GO BEYOND</p>
      <ActionButton onClick={reset}>▶ PLAY NOW</ActionButton>
      <ActionButton kind="soft" onClick={() => go("help")}>HOW TO PLAY</ActionButton>
      <div className={styles.menuBest}>🏆 BEST SCORE <Digits value={best} /></div>
      <ActionButton kind="soft" onClick={() => setSettings(true)}>⚙ SETTINGS</ActionButton>
    </div>
      : screen === "help" ? <div className={styles.help}>
        <img src={ROOT + "ui/how-to-play.jpg"} alt="Number Tiles how to play rules" />
        <ActionButton onClick={home}>← BACK TO MENU</ActionButton>
      </div>
        : <div className={styles.game}>
          <div className={styles.stats}>
            <button className={styles.pauseButton} aria-label="Pause" disabled={busy} onClick={() => go("paused")}>Ⅱ</button>
            <div className={styles.stat}><span>⭐ SCORE</span><Digits value={score} /></div>
            <div className={styles.stat}><span>🏆 BEST</span><Digits value={best} /></div>
          </div>
          <div className={styles.statusLine} aria-live="polite">{message || (busy ? "MERGING…" : "CHOOSE A COLUMN")}</div>
          <div className={styles.board}>
            <div className={styles.cells}>
              {board.map((v, i) => <button key={i} ref={el => { cellRefs.current[i] = el; }}
                aria-label={`Column ${i % COLS + 1}, ${v === null ? "empty" : v.toString()}`}
                className={`${styles.cell} ${selected === i % COLS ? styles.selected : ""} ${flash.includes(i) ? styles.flash : ""}`}
                disabled={busy || screen !== "playing"}
                onClick={() => { root.current?.focus(); setSelected(i % COLS); void shoot(i % COLS); }}>
                <Tile value={v} />
                {flash.includes(i) && <span aria-hidden="true" className={styles.burst} />}
              </button>)}
            </div>
          </div>
          <div className={styles.launcher}>
            <div className={styles.launcherStack}>
              <div key={`current-${queueStep}`} ref={currentBlockRef} className={styles.currentBlock}><Tile value={current} /><span>CURRENT</span></div>
              <div key={`next-${queueStep}`} className={styles.nextBlock}><Tile value={next} /><span>NEXT</span></div>
            </div>
            <div className={styles.discardArea}>
              <div className={styles.lives}>
                <span className={styles.lifeLabel}>LIVES</span>
                <span className={styles.hearts}>{[0, 1, 2].map(i => <span key={i} className={i < lives ? styles.heart : styles.emptyHeart}>♥</span>)}</span>
                <span className={styles.lifeCount}>{lives}/3</span>
              </div>
              <button className={styles.discardButton} disabled={busy || lives === 0} onClick={discardCurrent}>♲ DISCARD<br /><small>USE 1 LIFE</small></button>
            </div>
          </div>
        </div>}
    {flight && <div className={styles.flightTile} style={flightStyle} onTransitionEnd={e => { if (e.propertyName === "transform") finishFlight(); }}><Tile value={flight.value} /></div>}
    {comboCount >= 2 && !celebration && screen === "playing" && <div className={styles.comboOverlay} key={comboCount}>
      {comboCount <= 5 ? <img src={`${ROOT}ui/combos/combo-x${comboCount}.png`} alt={`Combo X${comboCount}`} /> : <span>COMBO X{comboCount}</span>}
    </div>}
    {celebration && screen === "playing" && <div className={styles.celebrationOverlay} key={celebration}>
      <img src={`${ROOT}ui/combos/${celebration}.png`} alt={celebration === "nice" ? "Nice!" : "Unbelievable!"} />
    </div>}
    {(screen === "paused" || screen === "over") && <div className={styles.overlay}>
      <h2>{screen === "over" ? "GAME OVER" : "PAUSED"}</h2>
      {screen === "over"
        ? <><div className={styles.resultStat}>FINAL SCORE <Digits value={score} /></div><div className={styles.resultStat}>BEST SCORE <Digits value={best} /></div><div className={styles.resultStat}>HIGHEST TILE <Digits value={highest} /></div></>
        : <ActionButton onClick={() => { go("playing"); root.current?.focus(); }}>▶ RESUME</ActionButton>}
      <ActionButton onClick={() => { if (screen === "over" || window.confirm("Restart this run?")) reset(); }}>↻ RESTART</ActionButton>
      <ActionButton kind="soft" onClick={() => setSettings(true)}>⚙ SETTINGS</ActionButton>
      <ActionButton kind="soft" onClick={home}>⌂ HOME</ActionButton>
    </div>}
    {settings && <div className={styles.overlay}>
      <h2>SETTINGS</h2>
      <ActionButton onClick={() => setMusic(v => !v)}>{music ? "♫ MUSIC: ON" : "♫ MUSIC: OFF"}</ActionButton>
      <ActionButton onClick={() => { soundRef.current = !soundRef.current; setSound(soundRef.current); if (!soundRef.current) { for (const a of effects.current) a.pause(); effects.current.clear(); } }}>{sound ? "🔊 SOUND: ON" : "🔇 SOUND: OFF"}</ActionButton>
      <ActionButton kind="soft" onClick={() => setSettings(false)}>✕ CLOSE</ActionButton>
    </div>}
  </div>;
}
