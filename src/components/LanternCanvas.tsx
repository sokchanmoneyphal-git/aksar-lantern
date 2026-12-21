import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { getWordsForDifficulty, pickRandomWord } from '../game/khmerWords';
import { matchTypedInput } from '../game/khmerKeyboard';
import { soundEngine } from '../game/sound';
import { DifficultyTier, GameState, HudSnapshot, KhmerWordEntry } from '../game/types';

export interface LanternCanvasHandle {
  handleInputSequence: (seq: string) => {
    matched: boolean;
    completed: boolean;
    error: boolean;
    typedIndex: number;
    nextChar: string | null;
  };
  cycleTarget: () => void;
  resetGame: () => void;
  getMissedWords: () => KhmerWordEntry[];
  getStats: () => {
    score: number;
    wave: number;
    combo: number;
    maxCombo: number;
    wordsCompleted: number;
    correctChars: number;
    totalKeystrokes: number;
    elapsedSeconds: number;
  };
}

interface LanternEntity {
  id: number;
  word: KhmerWordEntry;
  x: number; // normalized or px
  y: number;
  vy: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  scale: number;
  typedIndex: number;
  palette: 'amber' | 'coral' | 'ivory' | 'jade';
  hitFlash: number;
  errorFlash: number;
  releasing: boolean;
  releaseTimer: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  subText?: string;
  color: string;
  life: number;
  maxLife: number;
}

interface AmbientLantern {
  x: number; // 0..1
  y: number; // 0..1
  vy: number;
  scale: number;
  swayPhase: number;
  alpha: number;
}

interface LanternCanvasProps {
  gameState: GameState;
  difficulty: DifficultyTier;
  showMeanings: boolean;
  keyboardReservePx: number;
  backdropSrc: string;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onGameOver: (missedWords: KhmerWordEntry[]) => void;
  onLockedTargetChange: (target: { km: string; typedIndex: number; rom: string; en: string } | null) => void;
}

const MAX_LIVES = 5;

const PALETTE_COLORS = {
  amber: { top: '#FFF1C9', mid: '#F2B451', bot: '#C66639', glow: 'rgba(242, 180, 81, 0.36)' },
  coral: { top: '#FFE3D6', mid: '#EB8863', bot: '#B54B3B', glow: 'rgba(235, 136, 99, 0.34)' },
  ivory: { top: '#FFFDF5', mid: '#EAD8B1', bot: '#B89566', glow: 'rgba(234, 216, 177, 0.30)' },
  jade: { top: '#E3FFF4', mid: '#6EC8A7', bot: '#317D69', glow: 'rgba(110, 200, 167, 0.28)' },
};

const PALETTE_LIST: Array<'amber' | 'coral' | 'ivory' | 'jade'> = ['amber', 'coral', 'ivory', 'amber'];

export const LanternCanvas = React.forwardRef<LanternCanvasHandle, LanternCanvasProps>(
  (
    {
      gameState,
      difficulty,
      showMeanings,
      keyboardReservePx,
      backdropSrc,
      onHudUpdate,
      onGameOver,
      onLockedTargetChange,
    },
    ref
  ) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const bgImgRef = useRef<HTMLImageElement | null>(null);
    const gameStateRef = useRef<GameState>(gameState);
    const difficultyRef = useRef<DifficultyTier>(difficulty);
    const showMeaningsRef = useRef<boolean>(showMeanings);
    const kbReserveRef = useRef<number>(keyboardReservePx);

    const onHudUpdateRef = useRef(onHudUpdate);
    const onGameOverRef = useRef(onGameOver);
    const onLockedChangeRef = useRef(onLockedTargetChange);

    gameStateRef.current = gameState;
    difficultyRef.current = difficulty;
    showMeaningsRef.current = showMeanings;
    kbReserveRef.current = keyboardReservePx;
    onHudUpdateRef.current = onHudUpdate;
    onGameOverRef.current = onGameOver;
    onLockedChangeRef.current = onLockedTargetChange;

    // Mutable simulation state stored entirely outside React renders
    const simRef = useRef({
      nextId: 1,
      lanterns: [] as LanternEntity[],
      ambient: [] as AmbientLantern[],
      particles: [] as Particle[],
      ripples: [] as Ripple[],
      popups: [] as FloatingText[],
      lockedId: null as number | null,
      spawnTimer: 0.6,
      score: 0,
      lives: MAX_LIVES,
      wave: 1,
      combo: 0,
      maxCombo: 0,
      wordsCompleted: 0,
      correctChars: 0,
      totalKeystrokes: 0,
      elapsedSeconds: 0,
      hitstop: 0,
      shake: 0,
      time: 0,
      hudEmitTimer: 0,
      missedWords: [] as KhmerWordEntry[],
      width: 1280,
      height: 720,
      waterlineY: 560,
      initializedAmbient: false,
    });

    // Preload illustrated Angkor backdrop
    useEffect(() => {
      const img = new Image();
      img.src = backdropSrc;
      img.onload = () => {
        bgImgRef.current = img;
      };
    }, [backdropSrc]);

    const emitLockedTarget = () => {
      const s = simRef.current;
      const locked = s.lanterns.find((l) => l.id === s.lockedId && !l.releasing);
      if (locked) {
        onLockedChangeRef.current({
          km: locked.word.km,
          typedIndex: locked.typedIndex,
          rom: locked.word.rom,
          en: locked.word.en,
        });
      } else {
        // Suggest lowest active lantern as visual guide when unlocked
        const candidates = s.lanterns.filter((l) => !l.releasing).sort((a, b) => b.y - a.y);
        if (candidates[0]) {
          onLockedChangeRef.current({
            km: candidates[0].word.km,
            typedIndex: candidates[0].typedIndex,
            rom: candidates[0].word.rom,
            en: candidates[0].word.en,
          });
        } else {
          onLockedChangeRef.current(null);
        }
      }
    };

    const emitHudNow = () => {
      const s = simRef.current;
      const locked = s.lanterns.find((l) => l.id === s.lockedId && !l.releasing) ?? null;
      const mins = Math.max(s.elapsedSeconds / 60, 0.05);
      const cpm = Math.round(s.correctChars / mins);
      const wpm = Math.round(s.correctChars / 5 / mins);
      const accuracy =
        s.totalKeystrokes > 0 ? Math.round((s.correctChars / s.totalKeystrokes) * 100) : 100;

      onHudUpdateRef.current({
        score: s.score,
        lives: s.lives,
        maxLives: MAX_LIVES,
        wave: s.wave,
        combo: s.combo,
        maxCombo: s.maxCombo,
        wordsCompleted: s.wordsCompleted,
        correctChars: s.correctChars,
        totalKeystrokes: s.totalKeystrokes,
        accuracy,
        wpm: s.elapsedSeconds > 1.5 ? wpm : 0,
        cpm: s.elapsedSeconds > 1.5 ? cpm : 0,
        timeRemaining: 0,
        elapsedSeconds: s.elapsedSeconds,
        lockedTarget: locked
          ? {
              km: locked.word.km,
              typedIndex: locked.typedIndex,
              nextChar: locked.word.km[locked.typedIndex] ?? '',
              rom: locked.word.rom,
              en: locked.word.en,
            }
          : null,
      });
    };

    const spawnBurst = (x: number, y: number, color: string, count: number) => {
      const s = simRef.current;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 45 + Math.random() * 140;
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 2 + Math.random() * 3.5,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          color,
        });
      }
      if (s.particles.length > 260) {
        s.particles.splice(0, s.particles.length - 260);
      }
    };

    const spawnLantern = () => {
      const s = simRef.current;
      const diff = difficultyRef.current;
      const pool = getWordsForDifficulty(diff, s.wave);
      const avoid = new Set(s.lanterns.filter((l) => !l.releasing).map((l) => l.word.km));
      const word = pickRandomWord(pool, avoid);

      const padX = Math.max(95, s.width * 0.08);
      const maxX = Math.max(padX + 120, s.width - padX);
      // Avoid crowding existing top lanterns
      let x = padX + Math.random() * (maxX - padX);
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = padX + Math.random() * (maxX - padX);
        const tooClose = s.lanterns.some(
          (l) => !l.releasing && l.y < 180 && Math.abs(l.x - candidate) < 150
        );
        if (!tooClose) {
          x = candidate;
          break;
        }
      }

      const baseSpeed = diff === 'beginner' ? 22 : diff === 'intermediate' ? 30 : 38;
      const waveBonus = Math.min((s.wave - 1) * 4.5, 36);
      const vy = baseSpeed + waveBonus + (Math.random() - 0.5) * 6;

      s.lanterns.push({
        id: s.nextId++,
        word,
        x,
        y: -48,
        vy,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.9 + Math.random() * 0.6,
        swayAmp: 10 + Math.random() * 14,
        scale: 0.95 + Math.random() * 0.1,
        typedIndex: 0,
        palette: PALETTE_LIST[Math.floor(Math.random() * PALETTE_LIST.length)],
        hitFlash: 0,
        errorFlash: 0,
        releasing: false,
        releaseTimer: 0,
      });

      if (s.lockedId === null) {
        emitLockedTarget();
      }
    };

    const resetGame = () => {
      const s = simRef.current;
      s.lanterns = [];
      s.particles = [];
      s.ripples = [];
      s.popups = [];
      s.lockedId = null;
      s.spawnTimer = 0.25;
      s.score = 0;
      s.lives = MAX_LIVES;
      s.wave = 1;
      s.combo = 0;
      s.maxCombo = 0;
      s.wordsCompleted = 0;
      s.correctChars = 0;
      s.totalKeystrokes = 0;
      s.elapsedSeconds = 0;
      s.hitstop = 0;
      s.shake = 0;
      s.missedWords = [];
      spawnLantern();
      emitHudNow();
      emitLockedTarget();
    };

    const cycleTarget = () => {
      const s = simRef.current;
      const active = s.lanterns.filter((l) => !l.releasing).sort((a, b) => b.y - a.y);
      if (active.length <= 1) return;
      const idx = active.findIndex((l) => l.id === s.lockedId);
      const next = active[(idx + 1) % active.length];
      s.lockedId = next.id;
      soundEngine.playSwitchTarget();
      emitLockedTarget();
      emitHudNow();
    };

    const handleInputSequence = (seq: string) => {
      const s = simRef.current;
      if (gameStateRef.current !== 'PLAYING' || !seq) {
        return { matched: false, completed: false, error: false, typedIndex: 0, nextChar: null };
      }

      s.totalKeystrokes += 1;

      let target = s.lanterns.find((l) => l.id === s.lockedId && !l.releasing) ?? null;

      // If locked target doesn't match and user hasn't made progress yet, allow seamlessly switching to another lantern!
      if (!target) {
        const candidates = s.lanterns
          .filter((l) => !l.releasing && matchTypedInput(l.word.km, l.typedIndex, seq) > 0)
          .sort((a, b) => b.y - a.y);
        if (candidates[0]) {
          target = candidates[0];
          s.lockedId = target.id;
        }
      } else if (
        target.typedIndex === 0 &&
        matchTypedInput(target.word.km, 0, seq) === 0
      ) {
        const alt = s.lanterns
          .filter((l) => !l.releasing && matchTypedInput(l.word.km, l.typedIndex, seq) > 0)
          .sort((a, b) => b.y - a.y);
        if (alt[0]) {
          target = alt[0];
          s.lockedId = target.id;
        }
      }

      if (!target) {
        s.combo = 0;
        soundEngine.playKeyError();
        emitHudNow();
        return { matched: false, completed: false, error: true, typedIndex: 0, nextChar: null };
      }

      const consumed = matchTypedInput(target.word.km, target.typedIndex, seq);
      if (consumed > 0) {
        target.typedIndex += consumed;
        target.hitFlash = 1;
        s.correctChars += consumed;

        // Spawn tiny amber spark near lantern center
        spawnBurst(target.x, target.y, '#FFE39D', 5);

        if (target.typedIndex >= target.word.km.length) {
          // Word completed!
          target.releasing = true;
          target.releaseTimer = 0;
          s.wordsCompleted += 1;
          s.combo += 1;
          s.maxCombo = Math.max(s.maxCombo, s.combo);

          const mult = Math.min(1 + Math.floor((s.combo - 1) / 3), 5);
          const wordPts = target.word.km.length * 25 * mult;
          s.score += wordPts;

          // Subtle arcade hitstop + shake + particle bloom
          s.hitstop = 0.04;
          s.shake = Math.min(4 + mult * 1.1, 9);
          spawnBurst(target.x, target.y, '#FFD98A', 18);
          spawnBurst(target.x, target.y, '#4CC99C', 10);

          s.popups.push({
            x: target.x,
            y: target.y - 36,
            text: `+${wordPts}`,
            subText: mult > 1 ? `×${mult}` : target.word.en,
            color: '#FFE49E',
            life: 0,
            maxLife: 1.1,
          });

          soundEngine.playWordComplete(s.combo);

          // Advance wave every 8 words
          const nextWave = 1 + Math.floor(s.wordsCompleted / 8);
          if (nextWave > s.wave) {
            s.wave = nextWave;
            soundEngine.playGong();
            s.popups.push({
              x: s.width / 2,
              y: s.height * 0.28,
              text: `Wave ${s.wave}`,
              subText: 'រលកថ្មី',
              color: '#F2BE63',
              life: 0,
              maxLife: 1.6,
            });
          }

          s.lockedId = null;
          emitLockedTarget();
          emitHudNow();
          return {
            matched: true,
            completed: true,
            error: false,
            typedIndex: target.typedIndex,
            nextChar: null,
          };
        }

        soundEngine.playKeyHit(target.typedIndex);
        emitLockedTarget();
        emitHudNow();
        return {
          matched: true,
          completed: false,
          error: false,
          typedIndex: target.typedIndex,
          nextChar: target.word.km[target.typedIndex] ?? null,
        };
      }

      // Wrong keystroke on locked lantern
      target.errorFlash = 1;
      s.combo = 0;
      soundEngine.playKeyError();
      emitHudNow();
      return {
        matched: false,
        completed: false,
        error: true,
        typedIndex: target.typedIndex,
        nextChar: target.word.km[target.typedIndex] ?? null,
      };
    };

    useImperativeHandle(ref, () => ({
      handleInputSequence,
      cycleTarget,
      resetGame,
      getMissedWords: () => simRef.current.missedWords,
      getStats: () => {
        const s = simRef.current;
        return {
          score: s.score,
          wave: s.wave,
          combo: s.combo,
          maxCombo: s.maxCombo,
          wordsCompleted: s.wordsCompleted,
          correctChars: s.correctChars,
          totalKeystrokes: s.totalKeystrokes,
          elapsedSeconds: s.elapsedSeconds,
        };
      },
    }));

    // Main 60fps simulation & render loop
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const s = simRef.current;
      if (!s.initializedAmbient) {
        s.initializedAmbient = true;
        for (let i = 0; i < 14; i++) {
          s.ambient.push({
            x: 0.08 + Math.random() * 0.84,
            y: Math.random() * 0.9,
            vy: 0.009 + Math.random() * 0.015,
            scale: 0.25 + Math.random() * 0.45,
            swayPhase: Math.random() * Math.PI * 2,
            alpha: 0.28 + Math.random() * 0.45,
          });
        }
      }

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        s.width = w;
        s.height = h;
      };

      resize();
      window.addEventListener('resize', resize);

      let rafId = 0;
      let lastTime = performance.now();

      const drawLantern = (
        cx: number,
        cy: number,
        scale: number,
        palette: 'amber' | 'coral' | 'ivory' | 'jade',
        alpha: number,
        isLocked: boolean,
        hitFlash: number,
        errorFlash: number,
        word?: KhmerWordEntry,
        typedIndex = 0,
        showMeaningLabel = false
      ) => {
        const p = PALETTE_COLORS[palette];
        const w = 44 * scale;
        const h = 54 * scale;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.translate(cx, cy);

        // Soft radial bloom behind lantern
        const bloomRadius = isLocked ? 90 * scale : 68 * scale;
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, bloomRadius);
        glow.addColorStop(0, errorFlash > 0.1 ? 'rgba(232,118,84,0.55)' : isLocked ? 'rgba(255,222,140,0.48)' : p.glow);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, bloomRadius, 0, Math.PI * 2);
        ctx.fill();

        // Hanging top string
        ctx.strokeStyle = 'rgba(242,190,99,0.5)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5 - 10);
        ctx.lineTo(0, -h * 0.5);
        ctx.stroke();

        // Silk body rounded oval
        const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        if (hitFlash > 0.25) {
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(1, '#FFE8A3');
        } else if (errorFlash > 0.25) {
          grad.addColorStop(0, '#FFC3B0');
          grad.addColorStop(1, '#D14F3A');
        } else {
          grad.addColorStop(0, p.top);
          grad.addColorStop(0.55, p.mid);
          grad.addColorStop(1, p.bot);
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.34, -h * 0.5);
        ctx.quadraticCurveTo(-w * 0.65, 0, -w * 0.32, h * 0.5);
        ctx.lineTo(w * 0.32, h * 0.5);
        ctx.quadraticCurveTo(w * 0.65, 0, w * 0.34, -h * 0.5);
        ctx.closePath();
        ctx.fill();

        // Subtle silk ribs
        ctx.strokeStyle = 'rgba(130, 52, 24, 0.28)';
        ctx.lineWidth = 1;
        for (const rib of [-0.22, 0, 0.22]) {
          ctx.beginPath();
          ctx.moveTo(w * rib * 0.7, -h * 0.5);
          ctx.quadraticCurveTo(w * rib * 1.45, 0, w * rib * 0.7, h * 0.5);
          ctx.stroke();
        }

        // Lacquer top and bottom rims
        ctx.fillStyle = '#251C21';
        ctx.fillRect(-w * 0.36, -h * 0.52, w * 0.72, 5 * scale);
        ctx.fillRect(-w * 0.34, h * 0.48, w * 0.68, 5 * scale);

        // Tassel
        ctx.strokeStyle = '#F2BE63';
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.53);
        ctx.lineTo(0, h * 0.53 + 11 * scale);
        ctx.stroke();

        // Word plaque (crisp dark lacquer pill directly beneath lantern for razor-sharp Khmer readability)
        if (word) {
          ctx.font = `600 22px "Kantumruy Pro", system-ui, sans-serif`;
          ctx.textBaseline = 'middle';
          const fullText = word.km;
          const totalWidth = ctx.measureText(fullText).width;
          const padX = 14;
          const boxW = Math.max(totalWidth + padX * 2, 68);
          const boxH = 38;
          const boxY = h * 0.5 + 16 * scale;

          // Subtle target lock-on brackets
          if (isLocked) {
            ctx.strokeStyle = '#FFD98A';
            ctx.lineWidth = 2;
            const bx = boxW / 2 + 5;
            const by = boxY + boxH / 2;
            const bh = boxH / 2 + 4;
            // Left bracket
            ctx.beginPath();
            ctx.moveTo(-bx + 6, by - bh);
            ctx.lineTo(-bx, by - bh);
            ctx.lineTo(-bx, by + bh);
            ctx.lineTo(-bx + 6, by + bh);
            ctx.stroke();
            // Right bracket
            ctx.beginPath();
            ctx.moveTo(bx - 6, by - bh);
            ctx.lineTo(bx, by - bh);
            ctx.lineTo(bx, by + bh);
            ctx.lineTo(bx - 6, by + bh);
            ctx.stroke();
          }

          // Plaque fill
          ctx.fillStyle = isLocked ? 'rgba(13, 22, 36, 0.94)' : 'rgba(13, 22, 36, 0.82)';
          ctx.strokeStyle =
            errorFlash > 0.2
              ? '#E87654'
              : isLocked
              ? 'rgba(255, 217, 138, 0.9)'
              : 'rgba(242, 190, 99, 0.34)';
          ctx.lineWidth = isLocked ? 1.6 : 1;

          const r = 9;
          const lx = -boxW / 2;
          ctx.beginPath();
          ctx.moveTo(lx + r, boxY);
          ctx.lineTo(lx + boxW - r, boxY);
          ctx.quadraticCurveTo(lx + boxW, boxY, lx + boxW, boxY + r);
          ctx.lineTo(lx + boxW, boxY + boxH - r);
          ctx.quadraticCurveTo(lx + boxW, boxY + boxH, lx + boxW - r, boxY + boxH);
          ctx.lineTo(lx + r, boxY + boxH);
          ctx.quadraticCurveTo(lx, boxY + boxH, lx, boxY + boxH - r);
          ctx.lineTo(lx, boxY + r);
          ctx.quadraticCurveTo(lx, boxY, lx + r, boxY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Render full Khmer word so coeng subscript ligatures shape authentically
          ctx.textAlign = 'center';
          ctx.fillStyle =
            errorFlash > 0.2
              ? '#FFC9B8'
              : hitFlash > 0.25
              ? '#7CF0C5'
              : isLocked
              ? '#FFF9ED'
              : '#ECE6DA';
          ctx.fillText(fullText, 0, boxY + boxH / 2 + 1);

          // Crisp emerald typing progress bar along the bottom edge of the plaque
          if (typedIndex > 0 && fullText.length > 0) {
            const ratio = Math.min(1, typedIndex / fullText.length);
            const barPad = 6;
            const barW = (boxW - barPad * 2) * ratio;
            ctx.fillStyle = '#4CC99C';
            ctx.beginPath();
            ctx.roundRect(lx + barPad, boxY + boxH - 4.5, barW, 3, 1.5);
            ctx.fill();
          }

          // Optional English meaning & code-point count beneath lantern
          if (showMeaningLabel && (isLocked || typedIndex > 0 || alpha > 0.9)) {
            ctx.font = `500 11px "Kantumruy Pro", system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = isLocked ? 'rgba(255, 224, 155, 0.95)' : 'rgba(196, 206, 222, 0.8)';
            const label =
              isLocked && typedIndex > 0
                ? `${word.en} · ${typedIndex}/${fullText.length}`
                : word.en;
            ctx.fillText(label, 0, boxY + boxH + 13);
          }
        }

        ctx.restore();
      };

      const tick = (now: number) => {
        const rawDt = (now - lastTime) / 1000;
        lastTime = now;
        const dt = Math.min(rawDt, 0.05);

        const state = gameStateRef.current;
        const w = s.width;
        const h = s.height;
        const reserve = state === 'PLAYING' ? kbReserveRef.current : 0;
        s.waterlineY = Math.max(280, h - reserve - 32);

        // Background Angkor twilight illustration (cover fit)
        ctx.clearRect(0, 0, w, h);
        const bg = bgImgRef.current;
        if (bg) {
          const imgRatio = bg.width / bg.height;
          const viewRatio = w / h;
          let drawW = w;
          let drawH = h;
          let offX = 0;
          let offY = 0;
          if (viewRatio > imgRatio) {
            drawH = w / imgRatio;
            offY = (h - drawH) * 0.65;
          } else {
            drawW = h * imgRatio;
            offX = (w - drawW) * 0.72; // Frame Angkor towers cleanly on the right
          }
          ctx.save();
          if (s.shake > 0.1) {
            ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
          }
          ctx.drawImage(bg, offX, offY, drawW, drawH);
          ctx.restore();
        } else {
          const fallback = ctx.createLinearGradient(0, 0, 0, h);
          fallback.addColorStop(0, '#0c1524');
          fallback.addColorStop(1, '#1a273e');
          ctx.fillStyle = fallback;
          ctx.fillRect(0, 0, w, h);
        }

        // Subtle dark atmospheric veil so foreground Khmer words stay effortlessly legible
        const veil = ctx.createLinearGradient(0, 0, 0, h);
        veil.addColorStop(0, 'rgba(9, 15, 26, 0.42)');
        veil.addColorStop(0.55, 'rgba(10, 17, 30, 0.24)');
        veil.addColorStop(1, 'rgba(8, 14, 24, 0.52)');
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, w, h);

        s.time += dt;

        // Ambient drifting sky lanterns (always active for tranquil living world)
        for (const amb of s.ambient) {
          amb.y -= amb.vy * dt;
          if (amb.y < -0.1) {
            amb.y = 1.05;
            amb.x = 0.08 + Math.random() * 0.84;
          }
          const ax = amb.x * w + Math.sin(s.time * 0.7 + amb.swayPhase) * 14;
          const ay = amb.y * h;
          drawLantern(ax, ay, amb.scale, 'amber', amb.alpha, false, 0, 0);
        }

        // Active Lantern Fall gameplay simulation
        if (state === 'PLAYING' || state === 'PAUSED') {
          const simDt = state === 'PLAYING' ? (s.hitstop > 0 ? 0 : dt) : 0;
          if (state === 'PLAYING' && s.hitstop > 0) {
            s.hitstop = Math.max(0, s.hitstop - dt);
          }
          if (s.shake > 0) {
            s.shake = Math.max(0, s.shake - dt * 28);
          }

          if (simDt > 0) {
            s.elapsedSeconds += simDt;
            s.spawnTimer -= simDt;

            const diff = difficultyRef.current;
            const maxConcurrent = Math.min(
              (diff === 'beginner' ? 3 : diff === 'intermediate' ? 4 : 5) + Math.floor(s.wave / 2),
              7
            );
            const activeCount = s.lanterns.filter((l) => !l.releasing).length;
            const spawnInterval = Math.max(
              1.15,
              (diff === 'beginner' ? 3.2 : diff === 'intermediate' ? 2.5 : 2.0) - s.wave * 0.12
            );

            if (s.spawnTimer <= 0 && activeCount < maxConcurrent) {
              spawnLantern();
              s.spawnTimer = spawnInterval;
            }
          }

          // Waterline horizon shimmer indicator
          ctx.save();
          const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
          lineGrad.addColorStop(0, 'rgba(242,190,99,0)');
          lineGrad.addColorStop(0.25, 'rgba(242,190,99,0.28)');
          lineGrad.addColorStop(0.5, 'rgba(242,190,99,0.42)');
          lineGrad.addColorStop(0.75, 'rgba(242,190,99,0.28)');
          lineGrad.addColorStop(1, 'rgba(242,190,99,0)');
          ctx.strokeStyle = lineGrad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, s.waterlineY);
          ctx.lineTo(w, s.waterlineY);
          ctx.stroke();
          ctx.restore();

          // Update & draw ripples
          for (let i = s.ripples.length - 1; i >= 0; i--) {
            const rp = s.ripples[i];
            rp.life += dt;
            rp.radius += dt * 78;
            const alpha = Math.max(0, 1 - rp.life / 0.85);
            if (alpha <= 0) {
              s.ripples.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.strokeStyle = `rgba(232, 118, 84, ${alpha * 0.7})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(rp.x, rp.y, rp.radius, rp.radius * 0.28, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Update & draw lanterns
          for (let i = s.lanterns.length - 1; i >= 0; i--) {
            const l = s.lanterns[i];
            l.hitFlash = Math.max(0, l.hitFlash - dt * 5);
            l.errorFlash = Math.max(0, l.errorFlash - dt * 4);

            if (l.releasing) {
              l.releaseTimer += dt;
              l.y -= (140 + l.releaseTimer * 180) * dt;
              l.scale *= 1 - dt * 0.55;
              const fade = Math.max(0, 1 - l.releaseTimer / 0.85);
              if (fade <= 0) {
                s.lanterns.splice(i, 1);
                continue;
              }
              drawLantern(
                l.x + Math.sin(s.time * 4 + l.swayPhase) * 6,
                l.y,
                l.scale,
                'jade',
                fade,
                false,
                l.hitFlash,
                0
              );
              continue;
            }

            if (simDt > 0) {
              l.y += l.vy * simDt;
              if (l.y + 42 >= s.waterlineY) {
                // Lantern hit the water!
                s.lives -= 1;
                s.combo = 0;
                s.shake = 10;
                s.missedWords.push(l.word);
                soundEngine.playLanternSplash();
                s.ripples.push({
                  x: l.x,
                  y: s.waterlineY,
                  radius: 10,
                  maxRadius: 90,
                  life: 0,
                });
                spawnBurst(l.x, s.waterlineY - 6, '#E87654', 14);
                s.popups.push({
                  x: l.x,
                  y: s.waterlineY - 40,
                  text: l.word.km,
                  subText: 'Missed',
                  color: '#F49D83',
                  life: 0,
                  maxLife: 1.25,
                });

                if (s.lockedId === l.id) {
                  s.lockedId = null;
                }
                s.lanterns.splice(i, 1);
                emitLockedTarget();
                emitHudNow();

                if (s.lives <= 0) {
                  onGameOverRef.current([...s.missedWords]);
                  break;
                }
                continue;
              }
            }

            const swayX = Math.sin(s.time * l.swaySpeed + l.swayPhase) * l.swayAmp;
            const isLocked = l.id === s.lockedId;
            drawLantern(
              l.x + swayX,
              l.y,
              l.scale,
              l.palette,
              1,
              isLocked,
              l.hitFlash,
              l.errorFlash,
              l.word,
              l.typedIndex,
              showMeaningsRef.current
            );
          }

          // Update & draw particles
          for (let i = s.particles.length - 1; i >= 0; i--) {
            const p = s.particles[i];
            p.life += dt;
            if (p.life >= p.maxLife) {
              s.particles.splice(i, 1);
              continue;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 120 * dt;
            const alpha = 1 - p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }

          // Floating score popups
          for (let i = s.popups.length - 1; i >= 0; i--) {
            const pop = s.popups[i];
            pop.life += dt;
            if (pop.life >= pop.maxLife) {
              s.popups.splice(i, 1);
              continue;
            }
            pop.y -= 36 * dt;
            const alpha = Math.max(0, 1 - pop.life / pop.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.textAlign = 'center';
            ctx.font = `700 20px "IBM Plex Mono", "Kantumruy Pro", sans-serif`;
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
            if (pop.subText) {
              ctx.font = `600 12px "Kantumruy Pro", sans-serif`;
              ctx.fillStyle = '#F7F2E8';
              ctx.fillText(pop.subText, pop.x, pop.y + 18);
            }
            ctx.restore();
          }

          // Throttled HUD updates to avoid unnecessary React re-renders
          s.hudEmitTimer += dt;
          if (state === 'PLAYING' && s.hudEmitTimer >= 0.25) {
            s.hudEmitTimer = 0;
            emitHudNow();
          }
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        window.visualViewport?.removeEventListener('resize', resize);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block w-full h-full pointer-events-none"
        aria-hidden="true"
      />
    );
  }
);

LanternCanvas.displayName = 'LanternCanvas';
