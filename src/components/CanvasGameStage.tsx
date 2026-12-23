import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Coins,
  Gift,
} from 'lucide-react';
import {
  ASSETS,
  GRANT_TARGET,
  GRANT_TIMEFRAME,
  GRANT_TOTAL_GEL,
  LEVEL_6_COSTS_GEL,
} from '../data/levels';
import { GrantAllocation, LevelConfig } from '../types/game';
import { loadCutoutCharacter, loadImage } from '../utils/sprite';
import {
  drawFacetedRock,
  drawForegroundDepthFrame,
  drawGrantStation3D,
  drawOpenTerrainFloor,
  drawParallaxRidges,
  drawPerspectiveGround,
  drawRoundedRectPath,
  getDepthScale,
} from '../utils/canvasDepth';

const CW = 1024;
const CH = 480;

type SoundType = 'best' | 'alt' | 'step' | 'jump' | 'combo' | 'firework' | 'ovation';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  shape: 'circle' | 'rect' | 'star';
  rot: number;
  vrot: number;
}

interface RingWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface Parcel {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  dur: number;
  color: string;
  label: string;
  onArrive?: () => void;
}

interface Afterimage {
  x: number;
  y: number;
  facing: number;
  life: number;
}

interface CanvasGameStageProps {
  level: LevelConfig;
  levelIndex: number;
  totalLevels: number;
  timeLeft: number;
  isPaused: boolean;
  onAwardPoints: (points: number, soundType?: SoundType, comboLevel?: number) => void;
  onUpdateLevelState: (completed: boolean, detail: string) => void;
  onAllocationChange: (alloc: GrantAllocation) => void;
  onJumpToLevel: (index: number) => void;
  onNextLevel: () => void;
  grantAllocation: GrantAllocation;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

type VectorIconKind =
  | 'compass'
  | 'map'
  | 'gear'
  | 'guide'
  | 'star'
  | 'warn'
  | 'bolt'
  | 'coin'
  | 'club'
  | 'social'
  | 'can'
  | 'cost';

function drawVectorIcon(
  ctx: CanvasRenderingContext2D,
  kind: VectorIconKind,
  x: number,
  y: number,
  size: number,
  color = '#FFFFFF'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = size;

  switch (kind) {
    case 'compass': {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.55);
      ctx.lineTo(s * 0.22, 0);
      ctx.lineTo(0, s * 0.55);
      ctx.lineTo(-s * 0.22, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'map': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, -s * 0.45);
      ctx.lineTo(-s * 0.22, -s * 0.65);
      ctx.lineTo(s * 0.22, -s * 0.4);
      ctx.lineTo(s * 0.65, -s * 0.6);
      ctx.lineTo(s * 0.65, s * 0.45);
      ctx.lineTo(s * 0.22, s * 0.65);
      ctx.lineTo(-s * 0.22, s * 0.4);
      ctx.lineTo(-s * 0.65, s * 0.6);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, -s * 0.65);
      ctx.lineTo(-s * 0.22, s * 0.4);
      ctx.moveTo(s * 0.22, -s * 0.4);
      ctx.lineTo(s * 0.22, s * 0.65);
      ctx.stroke();
      break;
    }
    case 'gear': {
      // Tent triangle icon
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.65);
      ctx.lineTo(s * 0.72, s * 0.58);
      ctx.lineTo(-s * 0.72, s * 0.58);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, s * 0.05);
      ctx.lineTo(s * 0.25, s * 0.58);
      ctx.lineTo(-s * 0.25, s * 0.58);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'guide':
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? s * 0.72 : s * 0.34;
        const a = (Math.PI * i) / 5 - Math.PI / 2;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'warn':
    case 'cost': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.62);
      ctx.lineTo(s * 0.68, s * 0.56);
      ctx.lineTo(-s * 0.68, s * 0.56);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.18);
      ctx.lineTo(0, s * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.38, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bolt': {
      ctx.beginPath();
      ctx.moveTo(s * 0.12, -s * 0.72);
      ctx.lineTo(-s * 0.48, s * 0.06);
      ctx.lineTo(0, s * 0.06);
      ctx.lineTo(-s * 0.14, s * 0.72);
      ctx.lineTo(s * 0.48, -s * 0.08);
      ctx.lineTo(0, -s * 0.08);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'coin': {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = `700 ${Math.round(s * 0.9)}px "Source Code Pro", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('₾', 0, 1);
      break;
    }
    case 'can': {
      drawRoundedRect(ctx, -s * 0.38, -s * 0.62, s * 0.76, s * 1.24, 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.38, -s * 0.28);
      ctx.lineTo(s * 0.38, -s * 0.28);
      ctx.moveTo(-s * 0.38, s * 0.28);
      ctx.lineTo(s * 0.38, s * 0.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.2);
      ctx.lineTo(-s * 0.16, 0);
      ctx.lineTo(s * 0.02, 0);
      ctx.lineTo(-s * 0.08, s * 0.2);
      ctx.stroke();
      break;
    }
    case 'club': {
      ctx.beginPath();
      ctx.arc(-s * 0.28, -s * 0.24, s * 0.24, 0, Math.PI * 2);
      ctx.arc(s * 0.3, -s * 0.16, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-s * 0.28, s * 0.56, s * 0.42, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s * 0.3, s * 0.56, s * 0.34, Math.PI, 0);
      ctx.fill();
      break;
    }
    case 'social': {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.25, s * 0.05);
      ctx.lineTo(s * 0.25, -s * 0.2);
      ctx.moveTo(-s * 0.25, s * 0.05);
      ctx.lineTo(s * 0.25, s * 0.25);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

export function CanvasGameStage({
  level,
  levelIndex,
  totalLevels,
  timeLeft,
  isPaused,
  onAwardPoints,
  onUpdateLevelState,
  onAllocationChange,
  onJumpToLevel,
  onNextLevel,
  grantAllocation,
}: CanvasGameStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const virtualKeysRef = useRef<Set<string>>(new Set());
  const virtualActionRef = useRef<(() => void) | null>(null);

  const [statusLabel, setStatusLabel] = useState('ითამაშე!');
  const [isWin, setIsWin] = useState(false);
  const [comboDisplay, setComboDisplay] = useState(1);

  const pausedRef = useRef(isPaused);
  const timeLeftRef = useRef(timeLeft);
  const onAwardRef = useRef(onAwardPoints);
  const onUpdateRef = useRef(onUpdateLevelState);
  const onAllocRef = useRef(onAllocationChange);
  const allocRef = useRef(grantAllocation);

  pausedRef.current = isPaused;
  timeLeftRef.current = timeLeft;
  onAwardRef.current = onAwardPoints;
  onUpdateRef.current = onUpdateLevelState;
  onAllocRef.current = onAllocationChange;
  allocRef.current = grantAllocation;

  const charSpriteRef = useRef<HTMLCanvasElement | HTMLImageElement | null>(null);
  const bgCacheRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    let mounted = true;
    loadCutoutCharacter(ASSETS.founder)
      .then((sprite) => {
        if (mounted) charSpriteRef.current = sprite;
      })
      .catch(() => {});

    const uniqueBgs = [ASSETS.signposts, ASSETS.ridge, ASSETS.basecamp, ASSETS.hero];
    uniqueBgs.forEach((src) => {
      if (bgCacheRef.current[src]) return;
      loadImage(src)
        .then((img) => {
          if (mounted) bgCacheRef.current[src] = img;
        })
        .catch(() => {});
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // HiDPI / Retina crisp canvas backing buffer
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(CW * dpr);
    canvas.height = Math.round(CH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    setIsWin(false);
    setComboDisplay(1);

    const keys = new Set<string>();
    let pointerActive = false;
    let pointerX = 160;
    let pointerY = 360;

    const player = {
      x:
        level.id === 4
          ? 110
          : level.id === 3
            ? 92
            : level.id === 6 || level.id === 7
              ? CW / 2
              : 140,
      y:
        level.id === 3
          ? 382
          : level.id === 4
            ? 345
            : level.id === 6
              ? 398
              : level.id === 7
                ? 395
                : 350,
      vx: 0,
      vy: 0,
      facing: 1,
      walkPhase: 0,
      onGround: true,
      coyoteTimer: 0,
      jumpsLeft: 2,
      scaleX: 1,
      scaleY: 1,
      speedBoostTimer: 0,
      invulnTimer: 0,
      cheerTimer: 0,
      trail: [] as { x: number; y: number }[],
    };

    const particles: Particle[] = [];
    const rings: RingWave[] = [];
    const floats: FloatingText[] = [];
    const parcels: Parcel[] = [];
    const afterimages: Afterimage[] = [];

    let shakeTimer = 0;
    let shakePower = 0;
    let completed = false;
    let clock = 0;
    let combo = 0;
    let comboTimer = 0;
    let fireworkTimer = 0;
    let afterimageTimer = 0;
    let camX = 0;
    let camY = 0;
    let camDip = 0;
    let ovationTimer = 0;
    const stationBounce: Record<string, number> = { app: 0, marketing: 0, partners: 0 };

    // Ambient sky clouds & soaring birds
    const birds = [
      { x: 180, y: 78, spd: 28, wing: 0 },
      { x: 520, y: 60, spd: 34, wing: 1.5 },
      { x: 820, y: 92, spd: 24, wing: 3.1 },
    ];
    const dustMotes = Array.from({ length: 18 }, () => ({
      x: Math.random() * CW,
      y: Math.random() * CH,
      r: 1.5 + Math.random() * 2.5,
      spd: 10 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
    }));

    const spawnBurst = (
      x: number,
      y: number,
      count: number,
      colors: string[],
      speed = 200,
      gravity = 240,
      shape: 'circle' | 'rect' | 'star' = 'circle'
    ) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = speed * (0.4 + Math.random() * 0.85);
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 70,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.65,
          size: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          gravity,
          shape,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 10,
        });
      }
    };

    const spawnRing = (x: number, y: number, maxRadius = 68, color = '#CFFBE2') => {
      rings.push({ x, y, radius: 10, maxRadius, color, life: 0, maxLife: 0.42 });
    };

    const spawnFloat = (x: number, y: number, text: string, color = '#1B4332', scale = 1) => {
      floats.push({ x, y, vy: -58, text, color, life: 0, maxLife: 1.05, scale });
    };

    const bumpCombo = () => {
      combo = Math.min(5, combo + 1);
      comboTimer = 3.2;
      setComboDisplay(combo);
      return combo;
    };

    const triggerShake = (duration = 0.25, power = 7) => {
      shakeTimer = Math.max(shakeTimer, duration);
      shakePower = Math.max(shakePower, power);
    };

    const launchFirework = (fx: number, fy: number) => {
      const palette = ['#E76F51', '#CFFBE2', '#F4A261', '#FFFFFF', '#1B4332'];
      spawnBurst(fx, fy, 30, palette, 240, 120, 'star');
      spawnRing(fx, fy, 92, '#F4A261');
      onAwardRef.current(0, 'firework');
    };

    const markWin = (label: string, detail: string, bonusPoints = 0) => {
      if (completed) return;
      completed = true;
      player.cheerTimer = 1.6;
      player.scaleX = 1.15;
      player.scaleY = 0.88;
      setIsWin(true);
      setStatusLabel(label);

      const isSummitOrFinish =
        level.id === 1 || level.id === 3 || level.id === 4 || level.id === 7;
      const winSound: SoundType = isSummitOrFinish ? 'ovation' : 'best';

      const speedBonus = Math.max(0, Math.round(timeLeftRef.current * 2));
      const totalAward = bonusPoints + speedBonus;
      if (totalAward > 0) {
        onAwardRef.current(totalAward, winSound);
        spawnFloat(
          player.x,
          player.y - 110,
          `+${bonusPoints}${speedBonus > 0 ? ` (+${speedBonus} დრო)` : ''}`,
          '#1B4332',
          1.2
        );
      } else if (isSummitOrFinish) {
        onAwardRef.current(0, 'ovation');
      }

      spawnRing(player.x, player.y - 40, 110, '#CFFBE2');
      spawnBurst(
        player.x,
        player.y - 40,
        42,
        ['#1B4332', '#E76F51', '#CFFBE2', '#F4A261', '#FFFFFF'],
        280,
        210,
        'rect'
      );

      if (isSummitOrFinish) {
        ovationTimer = 3.1;
        // Side confetti cannons!
        const palette = ['#E76F51', '#CFFBE2', '#F4A261', '#1B4332', '#FFFFFF'];
        spawnBurst(54, CH - 64, 28, palette, 340, 220, 'rect');
        spawnBurst(CW - 54, CH - 64, 28, palette, 340, 220, 'rect');
        spawnBurst(CW / 2, 120, 24, palette, 260, 140, 'star');
        spawnFloat(CW / 2 - 120, 155, 'ბრავო! 👏', '#E76F51', 1.35);
        spawnFloat(CW / 2 + 120, 145, 'ურააა!', '#1B4332', 1.35);
      }

      if (level.id === 7) {
        fireworkTimer = 0.15;
        launchFirework(260, 110);
        launchFirework(760, 120);
      }
      onUpdateRef.current(true, detail);
    };

    // --- LEVEL DATA ---
    const l1Fakes = [
      { x: 375, y: 268, hit: false, label: 'ყალბი რუკა', tilt: 0 },
      { x: 585, y: 185, hit: false, label: 'ჩიხი', tilt: 0 },
    ];
    const l1Compass = { x: 465, y: 382, got: false };
    const l1Goal = { x: 865, y: 230 };

    const l2Clues: {
      id: string;
      label: string;
      x: number;
      y: number;
      color: string;
      icon: VectorIconKind;
      got: boolean;
    }[] = [
      { id: 'map', label: 'რუკა', x: 315, y: 245, color: '#1B4332', icon: 'map', got: false },
      {
        id: 'gear',
        label: 'აღჭურვილობა',
        x: 560,
        y: 180,
        color: '#E76F51',
        icon: 'gear',
        got: false,
      },
      { id: 'guide', label: 'გიდი', x: 825, y: 295, color: '#274E3D', icon: 'guide', got: false },
    ];
    const l2Stars = [
      { x: 245, y: 365, got: false },
      { x: 445, y: 330, got: false },
      { x: 690, y: 205, got: false },
      { x: 875, y: 175, got: false },
    ];
    const l2Rock = { x: 645, y: 340, vy: 76, rot: 0 };

    const l3GroundY = 384;
    const l3Pickups: {
      id: string;
      label: string;
      x: number;
      y: number;
      icon: VectorIconKind;
      got: boolean;
    }[] = [
      { id: 'map', label: 'ოფლაინ რუკა', x: 280, y: 270, icon: 'map', got: false },
      { id: 'gear', label: 'ქირაობა', x: 535, y: 232, icon: 'gear', got: false },
      { id: 'guide', label: '5★ გიდი', x: 775, y: 268, icon: 'guide', got: false },
    ];
    const l3Obstacles = [
      { x: 405, w: 50, h: 44 },
      { x: 650, w: 54, h: 48 },
    ];
    const l3Flag = { x: 925, y: l3GroundY };
    let l3GotCount = 0;

    // Level 3 funny hiking WC spot mini-challenge
    const l3WrongSpot = { x: 235, cooldown: 0 };
    const l3RightSpot = { x: 560 };
    let l3WcUrgent = false;
    let l3WcTriggered = false;
    let l3WcHidingTimer = 0;
    let l3WcDone = false;
    let l3WcRustle = 0;

    const l4StartX = 110;
    const l4FinishX = 900;
    const l4Rivals = [
      { label: 'ბლოგები', x: l4StartX, y: 195, baseSpeed: 48, color: '#6B7280' },
      { label: 'PDF რუკა', x: l4StartX, y: 265, baseSpeed: 54, color: '#9CA3AF' },
    ];
    const l4Boosts = [
      { x: 290, y: 345, got: false },
      { x: 480, y: 345, got: false },
      { x: 675, y: 345, got: false },
    ];
    player.x = l4StartX;
    player.y = 345;

    let l5Hikers = 0;
    interface L5Token {
      x: number;
      y: number;
      kind: 'club' | 'social';
      value: number;
      label: string;
      vx: number;
      vy: number;
    }
    const l5Tokens: L5Token[] = [];
    const spawnL5Token = () => {
      const isClub = Math.random() > 0.42;
      l5Tokens.push({
        x: 90 + Math.random() * (CW - 180),
        y: 145 + Math.random() * (CH - 210),
        kind: isClub ? 'club' : 'social',
        value: isClub ? 20 : 15,
        label: isClub ? 'კლუბი +20' : 'სოც. +15',
        vx: (Math.random() - 0.5) * 48,
        vy: (Math.random() - 0.5) * 34,
      });
    };
    for (let i = 0; i < 4; i++) spawnL5Token();

    let l6Revenue = 0;
    interface L6Drop {
      x: number;
      y: number;
      vy: number;
      label: string;
      amount: number;
      kind: 'premium' | 'rental' | 'sponsor' | 'cost';
    }
    const l6Drops: L6Drop[] = [];
    let l6SpawnTimer = 0.2;

    const l7Stations: {
      key: keyof GrantAllocation;
      label: string;
      target: number;
      x: number;
      y: number;
      color: string;
    }[] = [
      { key: 'app', label: 'აპი', target: GRANT_TARGET.app, x: 220, y: 242, color: '#1B4332' },
      {
        key: 'marketing',
        label: 'მარკეტინგი',
        target: GRANT_TARGET.marketing,
        x: 512,
        y: 242,
        color: '#E76F51',
      },
      {
        key: 'partners',
        label: 'პარტნიორები',
        target: GRANT_TARGET.partners,
        x: 804,
        y: 242,
        color: '#3B7A57',
      },
    ];
    let l7Cooldown = 0;

    const initLabels: Record<number, string> = {
      1: 'იპოვე კომპასი და მიდი დროშამდე!',
      2: 'შეაგროვე 3 მინიშნება (0/3)',
      3: 'გადაახტი ქვებს (Space ×2) და ადი მწვერვალზე!',
      4: 'გაუსწარი კონკურენტებს — აიღე ბუსტები!',
      5: 'მოიწვიე 100 მოლაშქრე (0/100)',
      6: 'დაიჭირე შემოსავალი: 0 / 10 000 GEL',
      7: 'დააკლიკე ყუთებს: 7k / 5k / 3k',
    };
    setStatusLabel(initLabels[level.id] || 'ითამაშე!');

    const doJump = () => {
      if (level.id !== 3) return;
      if (player.onGround || player.coyoteTimer > 0) {
        player.vy = -520;
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpsLeft = 1;
        player.scaleX = 0.84;
        player.scaleY = 1.22;
        spawnBurst(player.x, player.y + 4, 8, ['#F8F9FA', '#CFFBE2'], 95, 160);
        onAwardRef.current(0, 'jump');
      } else if (player.jumpsLeft > 0) {
        player.vy = -470;
        player.jumpsLeft = 0;
        player.scaleX = 0.88;
        player.scaleY = 1.18;
        spawnRing(player.x, player.y - 10, 42, '#CFFBE2');
        onAwardRef.current(0, 'jump');
      }
    };

    const deliverGrantPack = (stKey: keyof GrantAllocation) => {
      if (l7Cooldown > 0) return;
      l7Cooldown = 0.1;
      const cur = allocRef.current;
      const st = l7Stations.find((s) => s.key === stKey)!;
      const next: GrantAllocation = { ...cur };
      let delta = 1000;
      if (cur[stKey] < st.target) {
        next[stKey] = Math.min(GRANT_TOTAL_GEL, cur[stKey] + 1000);
      } else if (cur[stKey] > 0) {
        next[stKey] = Math.max(0, cur[stKey] - 1000);
        delta = -1000;
      } else {
        return;
      }
      allocRef.current = next;
      onAllocRef.current(next);
      player.scaleX = 1.14;
      player.scaleY = 0.88;

      // Parabolic projectile parcel!
      parcels.push({
        sx: player.x,
        sy: player.y - 60,
        tx: st.x,
        ty: st.y,
        t: 0,
        dur: 0.28,
        color: delta > 0 ? st.color : '#6B7280',
        label: delta > 0 ? '+1k' : '-1k',
        onArrive: () => {
          stationBounce[stKey] = 0.35;
          spawnBurst(st.x, st.y, 14, [st.color, '#CFFBE2', '#F4A261'], 165, 190, 'star');
          spawnRing(st.x, st.y, 76, st.color);
          spawnFloat(st.x, st.y - 54, delta > 0 ? '+1 000 GEL' : '-1 000 GEL', st.color, 1.05);
        },
      });

      if (delta > 0) onAwardRef.current(25, 'combo', bumpCombo());

      const newSum = next.app + next.marketing + next.partners;
      const matched =
        next.app === GRANT_TARGET.app &&
        next.marketing === GRANT_TARGET.marketing &&
        next.partners === GRANT_TARGET.partners;
      if (matched) {
        markWin(
          `15 000 GEL → ${GRANT_TIMEFRAME} 1 000 მოლაშქრე!`,
          `აპი 7k / მარკეტინგი 5k / პარტნიორები 3k → ${GRANT_TIMEFRAME} 1 000 მომხმარებელი`,
          220
        );
      } else {
        setStatusLabel(`ბიუჯეტი: ${newSum.toLocaleString()} / 15 000 GEL`);
      }
    };

    const triggerAction = () => {
      if (level.id === 3) {
        doJump();
      } else if (level.id === 7) {
        let best = l7Stations[0];
        let bestDist = Infinity;
        l7Stations.forEach((st) => {
          const d = Math.abs(player.x - st.x);
          if (d < bestDist) {
            bestDist = d;
            best = st;
          }
        });
        deliverGrantPack(best.key);
      }
    };
    virtualActionRef.current = triggerAction;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      const alreadyHeld = keys.has(e.code);
      keys.add(e.code);

      if (!alreadyHeld && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) {
        if (level.id === 3) doJump();
        if (level.id === 7) triggerAction();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };

    const toCanvasCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * CW,
        y: ((clientY - rect.top) / rect.height) * CH,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      const pos = toCanvasCoords(e.clientX, e.clientY);
      pointerActive = true;
      pointerX = pos.x;
      pointerY = pos.y;

      if (level.id === 3 && pos.y < 305) {
        doJump();
      }
      if (level.id === 5) {
        for (let i = l5Tokens.length - 1; i >= 0; i--) {
          const t = l5Tokens[i];
          if (Math.hypot(pos.x - t.x, pos.y - t.y) < 52) {
            player.x = t.x;
            player.y = t.y;
          }
        }
      }
      if (level.id === 7) {
        for (const st of l7Stations) {
          if (Math.hypot(pos.x - st.x, pos.y - st.y) < 88) {
            deliverGrantPack(st.key);
            break;
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerActive && level.id !== 6) return;
      const pos = toCanvasCoords(e.clientX, e.clientY);
      pointerX = pos.x;
      pointerY = pos.y;
    };

    const onPointerUp = () => {
      pointerActive = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // --- DRAWING HELPERS ---
    const drawBackground = () => {
      const img = bgCacheRef.current[level.bg];
      if (img) {
        const iw = img.naturalWidth || CW;
        const ih = img.naturalHeight || CH;
        // Slight overscan (1.1x) so horizontal + vertical damped parallax never reveals edges
        const scale = Math.max(CW / iw, CH / ih) * 1.1;
        const dw = iw * scale;
        const dh = ih * scale;
        const panX = -camX * 26;
        const panY = -camY * 12;
        ctx.drawImage(img, (CW - dw) / 2 + panX, (CH - dh) / 2 + panY, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, CH);
        grad.addColorStop(0, '#E76F51');
        grad.addColorStop(0.5, '#F8F9FA');
        grad.addColorStop(1, '#1B4332');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CW, CH);
      }

      // Warm diagonal volumetric sunbeam rays (upper-left sun source)
      ctx.save();
      const beam = ctx.createLinearGradient(0, 0, CW * 0.72, CH * 0.78);
      beam.addColorStop(0, 'rgba(255, 244, 214, 0.28)');
      beam.addColorStop(0.42, 'rgba(255, 240, 205, 0.08)');
      beam.addColorStop(1, 'rgba(27, 67, 50, 0.18)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, CW, CH);

      // Soft angled god-rays sweeping lazily from upper-left peak
      ctx.fillStyle = 'rgba(255, 248, 224, 0.07)';
      for (let r = 0; r < 3; r++) {
        const rx = 80 + r * 175 + Math.sin(clock * 0.4 + r) * 18 - camX * 16;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 68, 0);
        ctx.lineTo(rx + 260, CH);
        ctx.lineTo(rx + 145, CH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Soaring alpine birds (distant depth layer)
      ctx.strokeStyle = 'rgba(31, 41, 55, 0.32)';
      ctx.lineWidth = 1.9;
      for (const b of birds) {
        const bx = b.x - camX * 10;
        const by = b.y - camY * 5;
        const flap = Math.sin(clock * 6 + b.wing) * 5;
        ctx.beginPath();
        ctx.moveTo(bx - 10, by + flap);
        ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 4, bx + 10, by + flap);
        ctx.stroke();
      }

      // Layered parallax mountain silhouettes + horizon mist
      drawParallaxRidges(ctx, CW, CH, camX, camY, level.id, clock);

      // Floating sunlit dust/pollen motes with depth parallax
      for (const m of dustMotes) {
        const alpha = 0.22 + 0.28 * Math.sin(clock * 2.2 + m.phase);
        const mx = m.x - camX * (12 + m.r * 9);
        const my = m.y - camY * (5 + m.r * 3);
        ctx.fillStyle = `rgba(255, 252, 235, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawGroundStrip = (yTop: number) => {
      drawPerspectiveGround(ctx, CW, CH, yTop, clock, camX);
    };

    const drawPlayer = (px: number, py: number, baseHeightPx = 94, depthScale = 1) => {
      const heightPx = baseHeightPx * depthScale;

      // Boost afterimages
      for (const ai of afterimages) {
        const sp = charSpriteRef.current;
        if (!sp) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0, ai.life * 0.34);
        ctx.translate(ai.x, ai.y);
        ctx.scale(ai.facing, 1);
        const sw = sp instanceof HTMLCanvasElement ? sp.width : sp.naturalWidth;
        const sh = sp instanceof HTMLCanvasElement ? sp.height : sp.naturalHeight;
        const dw = heightPx * (sw / Math.max(1, sh));
        ctx.drawImage(sp, -dw / 2, -heightPx + 8, dw, heightPx);
        ctx.restore();
      }

      const sprite = charSpriteRef.current;
      ctx.save();

      // Grounded directional cast shadow (angled right-down away from upper-left sun)
      const jumpLift = level.id === 3 ? Math.max(0, l3GroundY - py) : 0;
      const shadowScale = (level.id === 3 ? Math.max(0.32, 1 - jumpLift / 230) : 1) * depthScale;
      const shadowY = level.id === 3 ? l3GroundY + 5 : py + 4;
      const shadowX = px + 8 + jumpLift * 0.14;
      ctx.fillStyle = 'rgba(11, 31, 23, 0.24)';
      ctx.beginPath();
      ctx.ellipse(shadowX, shadowY + 2, 34 * shadowScale, 9 * shadowScale, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(11, 31, 23, 0.34)';
      ctx.beginPath();
      ctx.ellipse(px, shadowY, 22 * shadowScale, 6.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden/mint power aura
      if (player.speedBoostTimer > 0 || (level.id === 3 && l3GotCount >= 3)) {
        const pulse = 1 + Math.sin(clock * 12) * 0.06;
        const auraGrad = ctx.createRadialGradient(
          px,
          py - heightPx * 0.48,
          heightPx * 0.12,
          px,
          py - heightPx * 0.48,
          heightPx * 0.62 * pulse
        );
        auraGrad.addColorStop(0, 'rgba(207, 251, 226, 0.38)');
        auraGrad.addColorStop(1, 'rgba(207, 251, 226, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(px, py - heightPx * 0.48, heightPx * 0.62 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(207, 251, 226, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py - heightPx * 0.48, heightPx * 0.54 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      const wcSqueeze = level.id === 3 && l3WcUrgent && !l3WcDone && l3WcHidingTimer <= 0;
      const wcHiding = level.id === 3 && l3WcHidingTimer > 0;
      const moving = Math.abs(player.vx) > 25 || Math.abs(player.vy) > 25;
      const bob = moving
        ? Math.abs(Math.sin(player.walkPhase * 2)) * 8 * depthScale
        : Math.sin(clock * 3) * 2.5;
      const cheerJump = player.cheerTimer > 0 ? Math.abs(Math.sin(player.cheerTimer * 14)) * 14 : 0;
      const squirmX = wcSqueeze ? Math.sin(clock * 28) * 3.8 : 0;
      const crouchScaleY = wcSqueeze
        ? 0.77 + Math.sin(clock * 20) * 0.035
        : wcHiding
          ? 0.56
          : 1;
      const crouchScaleX = wcSqueeze
        ? 1.15 - Math.sin(clock * 20) * 0.03
        : wcHiding
          ? 1.18
          : 1;
      const tilt = wcSqueeze
        ? Math.sin(clock * 14) * 0.1 + 0.08
        : moving
          ? Math.sin(player.walkPhase) * 0.065
          : 0;

      ctx.translate(px + squirmX, py - bob - cheerJump + (wcHiding ? 10 : 0));
      ctx.rotate(tilt);
      ctx.scale(player.facing * player.scaleX * crouchScaleX, player.scaleY * crouchScaleY);

      if (sprite) {
        const sw = sprite instanceof HTMLCanvasElement ? sprite.width : sprite.naturalWidth;
        const sh = sprite instanceof HTMLCanvasElement ? sprite.height : sprite.naturalHeight;
        const aspect = sw / Math.max(1, sh);
        const dh = heightPx;
        const dw = dh * aspect;
        ctx.drawImage(sprite, -dw / 2, -dh + 8, dw, dh);
      } else {
        ctx.fillStyle = '#1B4332';
        ctx.beginPath();
        ctx.arc(0, -heightPx * 0.45, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Comic sweat drops & pulsing WC thought bubble when she urgently needs the restroom
      if (wcSqueeze) {
        ctx.save();
        const bx = px + squirmX;
        const headY = py - heightPx * 0.78 - bob;

        // Animated cartoon sweat droplets
        for (let i = 0; i < 2; i++) {
          const phase = (clock * 2.4 + i * 0.5) % 1;
          const side = i === 0 ? -1 : 1;
          const sx = bx + side * (18 + phase * 12);
          const sy = headY + 4 + phase * 16;
          ctx.globalAlpha = 1 - phase;
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.ellipse(sx, sy, 3.2, 5.2, side * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Bouncy comic thought bubble above her head
        const bubbleY = headY - 34 + Math.sin(clock * 8) * 3;
        ctx.fillStyle = 'rgba(255,255,255,0.97)';
        ctx.strokeStyle = '#E76F51';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bx + 10, bubbleY + 21, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx + 16, bubbleY + 13, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        drawRoundedRectPath(ctx, bx - 22, bubbleY - 16, 62, 30, 14);
        ctx.fill();
        ctx.stroke();

        ctx.font = '800 13px "Red Hat Text", sans-serif';
        ctx.fillStyle = '#BA1A1A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('WC!', bx + 9, bubbleY - 4);

        // Tiny pulsing urgency bar inside thought bubble
        const barW = 42;
        const barPulse = 0.65 + 0.35 * Math.abs(Math.sin(clock * 9));
        drawRoundedRectPath(ctx, bx - 12, bubbleY + 5, barW, 4, 2);
        ctx.fillStyle = '#FECACA';
        ctx.fill();
        drawRoundedRectPath(ctx, bx - 12, bubbleY + 5, barW * barPulse, 4, 2);
        ctx.fillStyle = '#DC2626';
        ctx.fill();
        ctx.restore();
      }
    };

    const drawFlag = (x: number, y: number, active: boolean, label?: string, scale = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Grounded dirt/stone mound + angled cast shadow
      ctx.fillStyle = 'rgba(11, 31, 23, 0.3)';
      ctx.beginPath();
      ctx.ellipse(20, 4, 28, 7, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2A5B40';
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing beacon halo when ready
      if (active) {
        const halo = 28 + Math.sin(clock * 6) * 7;
        const beacon = ctx.createRadialGradient(0, -64, 6, 0, -64, halo + 16);
        beacon.addColorStop(0, 'rgba(207, 251, 226, 0.55)');
        beacon.addColorStop(1, 'rgba(207, 251, 226, 0)');
        ctx.fillStyle = beacon;
        ctx.beginPath();
        ctx.arc(0, -64, halo + 16, 0, Math.PI * 2);
        ctx.fill();
      }
      // 3D cylindrical pole with sunlit edge
      ctx.strokeStyle = '#1F2937';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, -90);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-1.5, 0);
      ctx.lineTo(-1.5, -88);
      ctx.stroke();

      const wave = Math.sin(clock * 6) * 6;
      const flagGrad = ctx.createLinearGradient(0, -90, 56, -50);
      if (active) {
        flagGrad.addColorStop(0, '#276749');
        flagGrad.addColorStop(1, '#1B4332');
      } else {
        flagGrad.addColorStop(0, '#F4845F');
        flagGrad.addColorStop(1, '#E76F51');
      }
      ctx.fillStyle = flagGrad;
      ctx.beginPath();
      ctx.moveTo(0, -90);
      ctx.quadraticCurveTo(28, -82 + wave * 0.6, 56, -72 + wave);
      ctx.quadraticCurveTo(28, -58 + wave * 0.5, 0, -50);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Glossy brass/mint finial orb
      ctx.fillStyle = '#CFFBE2';
      ctx.beginPath();
      ctx.arc(0, -92, 6, 0, Math.PI * 2);
      ctx.fill();

      if (label) {
        ctx.font = '700 13px "Instrument Sans", sans-serif';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(11, 31, 23, 0.2)';
        drawRoundedRectPath(ctx, -tw / 2 - 11, -121, tw + 22, 24, 12);
        ctx.fill();
        drawRoundedRectPath(ctx, -tw / 2 - 11, -124, tw + 22, 24, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.97)';
        ctx.fill();
        ctx.fillStyle = '#1B4332';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, -112);
      }
      ctx.restore();
    };

    const drawRichBadge = (
      x: number,
      y: number,
      label: string,
      bg: string,
      fg: string,
      icon: VectorIconKind,
      bobOffset = 0,
      baseRadius = 24,
      depthScale = 1
    ) => {
      const radius = baseRadius * depthScale;
      const by = y + Math.sin(clock * 4 + bobOffset) * 5.5 * depthScale;
      ctx.save();

      // Pulsing outer depth ring
      const pulse = 1 + Math.sin(clock * 5 + bobOffset) * 0.12;
      ctx.strokeStyle = bg;
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = 3.5 * depthScale;
      ctx.beginPath();
      ctx.arc(x, by, radius * pulse + 6 * depthScale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Grounded directional elliptical shadow beneath floating badge
      ctx.fillStyle = 'rgba(11, 31, 23, 0.26)';
      ctx.beginPath();
      ctx.ellipse(
        x + 4 * depthScale,
        y + radius + 11 * depthScale,
        radius * 0.78,
        5.5 * depthScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // 3D extruded bottom coin thickness rim
      const thickness = Math.max(4, 6 * depthScale);
      ctx.fillStyle = 'rgba(17, 24, 39, 0.38)';
      ctx.beginPath();
      ctx.arc(x, by + thickness, radius, 0, Math.PI * 2);
      ctx.fill();

      // Shaded radial coin face
      const coinGrad = ctx.createRadialGradient(
        x - radius * 0.32,
        by - radius * 0.34,
        radius * 0.12,
        x,
        by,
        radius
      );
      coinGrad.addColorStop(0, bg);
      coinGrad.addColorStop(1, bg);
      ctx.fillStyle = coinGrad;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3 * depthScale;
      ctx.beginPath();
      ctx.arc(x, by, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy top-left specular crescent highlight for tactile 3D sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(
        x - radius * 0.2,
        by - radius * 0.34,
        radius * 0.56,
        radius * 0.32,
        -0.35,
        0,
        Math.PI * 2
      );
      ctx.fill();

      drawVectorIcon(ctx, icon, x, by, radius * 0.62, '#FFFFFF');

      if (label) {
        ctx.font = `700 ${Math.max(10, Math.round(12 * depthScale))}px "Instrument Sans", sans-serif`;
        const tw = ctx.measureText(label).width;
        const padX = 9 * depthScale;
        const lh = 20 * depthScale;
        ctx.fillStyle = 'rgba(11, 31, 23, 0.18)';
        drawRoundedRectPath(ctx, x - tw / 2 - padX, by - radius - lh - 4, tw + padX * 2, lh, lh / 2);
        ctx.fill();
        drawRoundedRectPath(ctx, x - tw / 2 - padX, by - radius - lh - 6, tw + padX * 2, lh, lh / 2);
        ctx.fillStyle = 'rgba(255,255,255,0.97)';
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x, by - radius - lh / 2 - 6);
      }
      ctx.restore();
    };

    const drawChecklistHUD = (items: { label: string; got: boolean }[]) => {
      const xStart = CW - 16;
      let curX = xStart;
      ctx.save();
      ctx.font = '700 12px "Instrument Sans", sans-serif';
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const w = ctx.measureText(it.label).width + 30;
        curX -= w;
        drawRoundedRect(ctx, curX, 14, w, 28, 14);
        ctx.fillStyle = it.got ? '#1B4332' : 'rgba(255,255,255,0.92)';
        ctx.fill();
        ctx.strokeStyle = it.got ? '#CFFBE2' : '#DDE4DE';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = it.got ? '#CFFBE2' : '#454745';
        ctx.beginPath();
        ctx.arc(curX + 13, 28, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = it.got ? '#FFFFFF' : '#1F2937';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.label, curX + 23, 28);
        curX -= 8;
      }
      ctx.restore();
    };

    // --- MAIN LOOP ---
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (!pausedRef.current) {
        clock += dt;
        if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
        if (player.speedBoostTimer > 0) player.speedBoostTimer = Math.max(0, player.speedBoostTimer - dt);
        if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
        if (player.cheerTimer > 0) player.cheerTimer = Math.max(0, player.cheerTimer - dt);
        if (l7Cooldown > 0) l7Cooldown = Math.max(0, l7Cooldown - dt);
        if (ovationTimer > 0) {
          ovationTimer = Math.max(0, ovationTimer - dt);
        }
        if (comboTimer > 0) {
          comboTimer = Math.max(0, comboTimer - dt);
          if (comboTimer === 0 && combo > 1) {
            combo = 0;
            setComboDisplay(1);
          }
        }
        // Smooth squash-stretch recovery
        player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 12);
        player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 12);

        // Bounce station animations
        for (const k of ['app', 'marketing', 'partners']) {
          if (stationBounce[k] > 0) stationBounce[k] = Math.max(0, stationBounce[k] - dt);
        }

        // Birds & motes
        for (const b of birds) {
          b.x += b.spd * dt;
          if (b.x > CW + 30) b.x = -30;
        }
        for (const m of dustMotes) {
          m.x += m.spd * dt;
          m.y -= m.spd * 0.2 * dt;
          if (m.x > CW + 10) m.x = -10;
          if (m.y < -10) m.y = CH + 10;
        }

        // Celebratory fireworks on Level 7 victory
        if (level.id === 7 && completed) {
          fireworkTimer -= dt;
          if (fireworkTimer <= 0) {
            fireworkTimer = 0.85 + Math.random() * 0.5;
            launchFirework(160 + Math.random() * (CW - 320), 75 + Math.random() * 110);
          }
        }

        // Directional input (keyboard + virtual touch buttons)
        let moveX = 0;
        let moveY = 0;
        const vk = virtualKeysRef.current;
        if (keys.has('ArrowLeft') || keys.has('KeyA') || vk.has('left')) moveX -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD') || vk.has('right')) moveX += 1;
        if (keys.has('ArrowUp') || keys.has('KeyW') || vk.has('up')) moveY -= 1;
        if (keys.has('ArrowDown') || keys.has('KeyS') || vk.has('down')) moveY += 1;

        const baseSpeed = player.speedBoostTimer > 0 ? 450 : 310;

        if (level.id === 3) {
          if (pointerActive && moveX === 0) {
            const dx = pointerX - player.x;
            if (Math.abs(dx) > 12) moveX = Math.sign(dx);
          }
          player.vx = moveX * (player.speedBoostTimer > 0 ? 400 : 295);
          player.vy += 1280 * dt;
          player.x += player.vx * dt;
          player.y += player.vy * dt;

          if (player.onGround) player.coyoteTimer = 0.1;
          else player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);

          if (player.y >= l3GroundY) {
            if (!player.onGround && player.vy > 180) {
              player.scaleX = 1.18;
              player.scaleY = 0.84;
              camDip = Math.min(7, player.vy / 85);
              spawnBurst(player.x, l3GroundY + 3, 7, ['#F8F9FA', '#DDE4DE', '#CFFBE2'], 80, 140);
            }
            player.y = l3GroundY;
            player.vy = 0;
            player.onGround = true;
            player.jumpsLeft = 2;
          }
        } else if (level.id === 6 || level.id === 7) {
          if (moveX === 0 && pointerActive) {
            const dx = pointerX - player.x;
            moveX = Math.abs(dx) > 10 ? Math.max(-1, Math.min(1, dx / 36)) : 0;
          }
          player.vx = moveX * 410;
          player.x += player.vx * dt;
          player.y = level.id === 6 ? 398 : 395;
        } else if (level.id === 4) {
          if (pointerActive && moveX === 0) {
            const dx = pointerX - player.x;
            if (dx > 8) moveX = 1;
          }
          player.vx = Math.max(0, moveX) * (player.speedBoostTimer > 0 ? 430 : 220);
          player.x += player.vx * dt;
          player.y = 345;
        } else {
          if (pointerActive && moveX === 0 && moveY === 0) {
            const dx = pointerX - player.x;
            const dy = pointerY - player.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 14) {
              moveX = dx / dist;
              moveY = dy / dist;
            }
          } else if (moveX !== 0 && moveY !== 0) {
            const mag = Math.hypot(moveX, moveY);
            moveX /= mag;
            moveY /= mag;
          }
          player.vx = moveX * baseSpeed;
          player.vy = moveY * baseSpeed;
          player.x += player.vx * dt;
          player.y += player.vy * dt;
        }

        player.x = Math.max(54, Math.min(CW - 54, player.x));
        if (level.id !== 3) player.y = Math.max(120, Math.min(CH - 46, player.y));

        if (Math.abs(player.vx) > 10) player.facing = player.vx > 0 ? 1 : -1;
        if (Math.hypot(player.vx, player.vy) > 25) {
          player.walkPhase += dt * 10.5;
          if (Math.random() < 0.28) {
            particles.push({
              x: player.x - player.facing * 12,
              y: player.y + 2,
              vx: (Math.random() - 0.5) * 40,
              vy: -16 - Math.random() * 24,
              life: 0,
              maxLife: 0.36,
              size: 4 + Math.random() * 3,
              color: 'rgba(248, 249, 250, 0.78)',
              gravity: 25,
              shape: 'circle',
              rot: 0,
              vrot: 0,
            });
          }
        }

        // Speed boost afterimages
        if (player.speedBoostTimer > 0 && Math.abs(player.vx) > 40) {
          afterimageTimer -= dt;
          if (afterimageTimer <= 0) {
            afterimageTimer = 0.05;
            afterimages.push({ x: player.x, y: player.y, facing: player.facing, life: 1 });
          }
        }
        for (let i = afterimages.length - 1; i >= 0; i--) {
          afterimages[i].life -= dt * 4.5;
          if (afterimages[i].life <= 0) afterimages.splice(i, 1);
        }

        // Follower trail for Level 5 conga line
        const lastT = player.trail[0];
        if (!lastT || Math.hypot(player.x - lastT.x, player.y - lastT.y) > 9) {
          player.trail.unshift({ x: player.x, y: player.y });
          if (player.trail.length > 96) player.trail.pop();
        }

        // --- LEVEL LOGIC ---
        if (level.id === 1) {
          for (const f of l1Fakes) {
            if (f.tilt > 0) f.tilt = Math.max(0, f.tilt - dt * 2.5);
            if (!l1Compass.got && Math.hypot(player.x - f.x, player.y - 36 - f.y) < 58) {
              if (!f.hit) {
                f.hit = true;
                onAwardRef.current(20, 'alt');
                spawnFloat(f.x, f.y - 52, 'გზას კარგავ! +20', '#BA1A1A', 1.05);
                setStatusLabel('რუკა არაზუსტია — იპოვე კომპასი!');
              }
              if (player.invulnTimer <= 0) {
                player.invulnTimer = 0.7;
                f.tilt = 0.45;
                triggerShake(0.28, 8);
                player.x -= 58;
                spawnBurst(f.x, f.y, 14, ['#BA1A1A', '#E76F51', '#FFFFFF'], 150, 200, 'rect');
              }
            }
          }
          if (!l1Compass.got && Math.hypot(player.x - l1Compass.x, player.y - 36 - l1Compass.y) < 54) {
            l1Compass.got = true;
            onAwardRef.current(50, 'combo', bumpCombo());
            spawnRing(l1Compass.x, l1Compass.y, 95, '#CFFBE2');
            spawnFloat(l1Compass.x, l1Compass.y - 52, 'ნისლი გაქრა! +50', '#1B4332', 1.15);
            spawnBurst(l1Compass.x, l1Compass.y, 24, ['#CFFBE2', '#1B4332', '#FFFFFF'], 210, 120, 'star');
            setStatusLabel('მიდი მწვერვალის დროშამდე!');
          }
          if (Math.hypot(player.x - l1Goal.x, player.y - 32 - l1Goal.y) < 64) {
            markWin('სწორი გზა ნაპოვნია!', 'პრობლემა დადასტურებულია', 120);
          }
        }

        if (level.id === 2) {
          l2Rock.y += l2Rock.vy * dt;
          l2Rock.rot += dt * 3;
          if (l2Rock.y > 410 || l2Rock.y < 165) l2Rock.vy *= -1;
          if (
            player.invulnTimer <= 0 &&
            Math.hypot(player.x - l2Rock.x, player.y - 30 - l2Rock.y) < 42
          ) {
            player.invulnTimer = 0.6;
            triggerShake(0.22, 7);
            player.x -= 42;
            spawnFloat(player.x, player.y - 82, 'ფრთხილად!', '#A33D23');
          }
          for (const st of l2Stars) {
            if (!st.got && Math.hypot(player.x - st.x, player.y - 35 - st.y) < 46) {
              st.got = true;
              const c = bumpCombo();
              const pts = 15 + (c - 1) * 5;
              onAwardRef.current(pts, 'combo', c);
              spawnRing(st.x, st.y, 44, '#F4A261');
              spawnFloat(st.x, st.y - 24, `+${pts}`, '#E76F51');
              spawnBurst(st.x, st.y, 10, ['#F4A261', '#FFFFFF'], 130, 100, 'star');
            }
          }
          let gotClues = 0;
          for (const cl of l2Clues) {
            if (!cl.got && Math.hypot(player.x - cl.x, player.y - 35 - cl.y) < 54) {
              cl.got = true;
              const c = bumpCombo();
              const pts = 50 + (c - 1) * 10;
              onAwardRef.current(pts, 'combo', c);
              player.cheerTimer = 0.4;
              spawnRing(cl.x, cl.y, 78, '#CFFBE2');
              spawnFloat(cl.x, cl.y - 46, `${cl.label}! +${pts}`, '#1B4332', 1.1);
              spawnBurst(cl.x, cl.y, 18, [cl.color, '#CFFBE2', '#FFFFFF'], 185, 160, 'star');
            }
            if (cl.got) gotClues++;
          }
          if (gotClues === 3 && !completed) {
            markWin('3/3 მინიშნება შეგროვდა!', 'შეგროვდა 3/3 მინიშნება', 60);
          } else if (!completed) {
            setStatusLabel(`შეაგროვე 3 მინიშნება (${gotClues}/3)`);
          }
        }

        if (level.id === 3) {
          // Trigger the hilarious restroom urgency shortly after starting Level 3
          if (!l3WcTriggered && !l3WcDone && clock > 1.4) {
            l3WcTriggered = true;
            l3WcUrgent = true;
            spawnFloat(player.x, player.y - 108, 'უი... საპირფარეშო!', '#BA1A1A', 1.05);
            setStatusLabel('იპოვე სწორი სპოტი WC-სთვის! (ხის უკან)');
          }

          if (l3WrongSpot.cooldown > 0) {
            l3WrongSpot.cooldown = Math.max(0, l3WrongSpot.cooldown - dt);
          }

          // Currently hiding behind the pine bush for comedic relief beat
          if (l3WcHidingTimer > 0) {
            l3WcHidingTimer -= dt;
            l3WcRustle += dt * 26;
            player.x += (l3RightSpot.x - player.x) * Math.min(1, dt * 12);
            player.vx = 0;
            if (Math.random() < 0.35) {
              particles.push({
                x: l3RightSpot.x + (Math.random() - 0.5) * 44,
                y: l3GroundY - 26 - Math.random() * 24,
                vx: (Math.random() - 0.5) * 85,
                vy: -40 - Math.random() * 65,
                life: 0,
                maxLife: 0.45,
                size: 5 + Math.random() * 4,
                color: Math.random() > 0.4 ? '#276749' : '#4B9169',
                gravity: 220,
                shape: 'circle',
                rot: Math.random() * Math.PI,
                vrot: 6,
              });
            }
            if (l3WcHidingTimer <= 0) {
              l3WcDone = true;
              l3WcUrgent = false;
              player.cheerTimer = 0.85;
              player.scaleX = 0.86;
              player.scaleY = 1.2;
              const c = bumpCombo();
              const bonus = 80;
              onAwardRef.current(bonus, 'combo', c);
              spawnRing(l3RightSpot.x, l3GroundY - 38, 92, '#CFFBE2');
              spawnBurst(
                l3RightSpot.x,
                l3GroundY - 40,
                22,
                ['#1B4332', '#CFFBE2', '#F4A261', '#FFFFFF'],
                200,
                160,
                'star'
              );
              spawnFloat(l3RightSpot.x, l3GroundY - 102, 'აუფ, შვება! +80', '#1B4332', 1.2);
              setStatusLabel(`შვება! +80 · მზადაა ${l3GotCount}/3 — ადი დროშამდე!`);
            }
          }

          // Wrong spot (open trail!) — playful rejection + hint toward the secluded bush
          if (
            l3WcUrgent &&
            !l3WcDone &&
            l3WcHidingTimer <= 0 &&
            l3WrongSpot.cooldown <= 0 &&
            Math.abs(player.x - l3WrongSpot.x) < 36 &&
            player.y > l3GroundY - 26
          ) {
            l3WrongSpot.cooldown = 1.3;
            triggerShake(0.2, 5);
            onAwardRef.current(0, 'alt');
            spawnFloat(l3WrongSpot.x, l3GroundY - 94, 'აქ ხალხია! ხის უკან →', '#BA1A1A', 1.05);
            setStatusLabel('არა, ღია ბილიკია! იპოვე ხე · WC');
          }

          // Right spot (secluded pine bush!) — starts comedic rustling hide sequence
          if (
            l3WcUrgent &&
            !l3WcDone &&
            l3WcHidingTimer <= 0 &&
            Math.abs(player.x - l3RightSpot.x) < 42 &&
            player.y > l3GroundY - 28
          ) {
            l3WcHidingTimer = 0.85;
            l3WcRustle = 0;
            spawnFloat(l3RightSpot.x, l3GroundY - 92, 'სწორი სპოტი! ...', '#1B4332', 1.05);
          }

          for (const ob of l3Obstacles) {
            if (
              player.invulnTimer <= 0 &&
              player.x > ob.x - 16 &&
              player.x < ob.x + ob.w + 16 &&
              player.y > l3GroundY - ob.h + 10
            ) {
              player.invulnTimer = 0.7;
              triggerShake(0.24, 7);
              player.vy = -345;
              player.x = Math.max(70, player.x - 34);
              spawnFloat(ob.x + 24, l3GroundY - 64, 'გადაახტი!', '#E76F51');
            }
          }
          for (const pk of l3Pickups) {
            if (!pk.got && Math.hypot(player.x - pk.x, player.y - 46 - pk.y) < 58) {
              pk.got = true;
              l3GotCount++;
              player.speedBoostTimer = 2.6;
              player.cheerTimer = 0.4;
              const c = bumpCombo();
              const pts = 50 + (c - 1) * 10;
              onAwardRef.current(pts, 'combo', c);
              spawnRing(pk.x, pk.y, 76, '#CFFBE2');
              spawnFloat(pk.x, pk.y - 38, `${pk.label}! +${pts}`, '#1B4332', 1.1);
              spawnBurst(pk.x, pk.y, 18, ['#1B4332', '#CFFBE2', '#E76F51'], 190, 160, 'star');
              setStatusLabel(`მზადაა ${l3GotCount}/3 — ადი დროშამდე!`);
            }
          }
          if (player.x >= l3Flag.x - 38) {
            markWin('მწვერვალი დაპყრობილია!', `გააქტიურდა ${l3GotCount}/3 გადაწყვეტა${l3WcDone ? ' · WC ✓' : ''}`, 110);
          }
        }

        if (level.id === 4) {
          for (const r of l4Rivals) {
            if (!completed) r.x = Math.min(l4FinishX - 24, r.x + r.baseSpeed * dt);
          }
          for (const b of l4Boosts) {
            if (!b.got && Math.hypot(player.x - b.x, player.y - b.y) < 46) {
              b.got = true;
              player.speedBoostTimer = 1.8;
              player.cheerTimer = 0.35;
              const c = bumpCombo();
              onAwardRef.current(40, 'combo', c);
              spawnRing(b.x, b.y, 64, '#E76F51');
              spawnFloat(b.x, b.y - 44, 'ბუსტი! +40', '#1B4332', 1.1);
              spawnBurst(b.x, b.y, 14, ['#E76F51', '#CFFBE2', '#FFFFFF'], 180, 140, 'star');
            }
          }
          if (player.x >= l4FinishX) {
            markWin('ჰაიკიდე პირველ ადგილზეა!', 'გაუსწარი ფრაგმენტირებულ კონკურენტებს', 150);
          }
        }

        if (level.id === 5) {
          for (let i = l5Tokens.length - 1; i >= 0; i--) {
            const t = l5Tokens[i];
            t.x += t.vx * dt;
            t.y += t.vy * dt;
            // Magnetic pull toward player when nearby!
            const dx = player.x - t.x;
            const dy = player.y - 36 - t.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 145 && dist > 1) {
              t.x += (dx / dist) * 185 * dt;
              t.y += (dy / dist) * 185 * dt;
            }
            if (t.x < 70 || t.x > CW - 70) t.vx *= -1;
            if (t.y < 140 || t.y > CH - 60) t.vy *= -1;

            if (dist < 58) {
              l5Hikers = Math.min(100, l5Hikers + t.value);
              const c = bumpCombo();
              const pts = (t.kind === 'club' ? 35 : 25) + (c - 1) * 5;
              onAwardRef.current(pts, 'combo', c);
              player.cheerTimer = 0.28;
              spawnRing(t.x, t.y, 64, '#CFFBE2');
              spawnFloat(t.x, t.y - 26, `+${t.value} მოლაშქრე`, '#1B4332', 1.05);
              spawnBurst(t.x, t.y, 12, ['#1B4332', '#E76F51', '#CFFBE2'], 150, 140, 'circle');
              l5Tokens.splice(i, 1);
              if (l5Hikers < 100) spawnL5Token();
            }
          }
          if (l5Tokens.length < 3 && l5Hikers < 100) spawnL5Token();
          if (l5Hikers >= 100 && !completed) {
            markWin('100 მოლაშქრე შეგროვდა!', 'შეგროვდა 100/100 მოლაშქრე', 120);
          } else if (!completed) {
            setStatusLabel(`მოიწვიე 100 მოლაშქრე (${l5Hikers}/100)`);
          }
        }

        if (level.id === 6) {
          l6SpawnTimer -= dt;
          if (l6SpawnTimer <= 0 && !completed) {
            l6SpawnTimer = 0.68;
            const roll = Math.random();
            if (roll < 0.22) {
              l6Drops.push({
                x: 90 + Math.random() * (CW - 180),
                y: 55,
                vy: 165 + Math.random() * 55,
                label: '-1k ხარჯი',
                amount: -1000,
                kind: 'cost',
              });
            } else if (roll < 0.5) {
              l6Drops.push({
                x: 90 + Math.random() * (CW - 180),
                y: 55,
                vy: 150 + Math.random() * 55,
                label: '+2.5k პრემ.',
                amount: 2500,
                kind: 'premium',
              });
            } else if (roll < 0.76) {
              l6Drops.push({
                x: 90 + Math.random() * (CW - 180),
                y: 55,
                vy: 155 + Math.random() * 50,
                label: '+2k ქირ.',
                amount: 2000,
                kind: 'rental',
              });
            } else {
              l6Drops.push({
                x: 90 + Math.random() * (CW - 180),
                y: 55,
                vy: 170 + Math.random() * 55,
                label: '+2.5k სპონს.',
                amount: 2500,
                kind: 'sponsor',
              });
            }
          }

          for (let i = l6Drops.length - 1; i >= 0; i--) {
            const d = l6Drops[i];
            d.y += d.vy * dt;
            if (Math.hypot(player.x - d.x, player.y - 45 - d.y) < 58) {
              l6Revenue = Math.max(0, l6Revenue + d.amount);
              if (d.amount > 0) {
                const c = bumpCombo();
                onAwardRef.current(35 + (c - 1) * 5, 'combo', c);
                player.cheerTimer = 0.25;
                spawnRing(d.x, d.y, 58, '#CFFBE2');
                spawnFloat(d.x, d.y - 26, d.label, '#1B4332', 1.05);
                spawnBurst(d.x, d.y, 12, ['#1B4332', '#F4A261', '#CFFBE2'], 150, 140, 'star');
              } else {
                combo = 0;
                setComboDisplay(1);
                triggerShake(0.24, 8);
                spawnFloat(d.x, d.y - 26, d.label, '#BA1A1A', 1.05);
                spawnBurst(d.x, d.y, 12, ['#BA1A1A', '#E76F51'], 135, 190, 'rect');
              }
              l6Drops.splice(i, 1);
              continue;
            }
            if (d.y > CH + 30) l6Drops.splice(i, 1);
          }

          if (l6Revenue > LEVEL_6_COSTS_GEL && !completed) {
            markWin(
              'მომგებიანი! შემოსავალი > ხარჯი',
              `შემოსავალი: ${l6Revenue.toLocaleString()} GEL`,
              140
            );
          } else if (!completed) {
            setStatusLabel(`შემოსავალი: ${l6Revenue.toLocaleString()} / 10 000 GEL`);
          }
        }

        // Update projectile parcels
        for (let i = parcels.length - 1; i >= 0; i--) {
          const p = parcels[i];
          p.t += dt;
          if (p.t >= p.dur) {
            if (p.onArrive) p.onArrive();
            parcels.splice(i, 1);
          }
        }

        // Update ring waves
        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i];
          r.life += dt;
          r.radius = 10 + (r.maxRadius - 10) * (r.life / r.maxLife);
          if (r.life >= r.maxLife) rings.splice(i, 1);
        }

        // Update particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.life >= p.maxLife) particles.splice(i, 1);
        }

        // Update floating texts
        for (let i = floats.length - 1; i >= 0; i--) {
          const f = floats[i];
          f.life += dt;
          f.y += f.vy * dt;
          if (f.life >= f.maxLife) floats.splice(i, 1);
        }
        // Smooth damped 2.5D camera follow & landing dip recovery
        const targetCamX = (player.x - CW / 2) / (CW / 2);
        const targetCamY = (player.y - CH * 0.56) / (CH / 2);
        camX += (targetCamX - camX) * Math.min(1, dt * 4.5);
        camY += (targetCamY - camY) * Math.min(1, dt * 4.5);
        camDip *= Math.max(0, 1 - dt * 10);
      }

      // --- RENDER SCENE ---
      ctx.save();
      if (shakeTimer > 0) {
        ctx.translate(
          (Math.random() - 0.5) * shakePower * 2,
          (Math.random() - 0.5) * shakePower * 2 + camDip
        );
      } else if (camDip > 0.1) {
        ctx.translate(0, camDip);
      }

      drawBackground();

      if (level.id === 1) {
        drawOpenTerrainFloor(ctx, CW, CH, camX, 275);

        // Soft glowing trail ribbon leading from start to summit flag
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = l1Compass.got ? 'rgba(207, 251, 226, 0.45)' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = l1Compass.got ? 22 : 16;
        ctx.beginPath();
        ctx.moveTo(140, 355);
        ctx.quadraticCurveTo(460, 415, l1Goal.x, l1Goal.y + 45);
        ctx.stroke();

        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -clock * 28;
        ctx.strokeStyle = l1Compass.got ? '#1B4332' : 'rgba(255,255,255,0.78)';
        ctx.lineWidth = l1Compass.got ? 5 : 3.5;
        ctx.beginPath();
        ctx.moveTo(140, 355);
        ctx.quadraticCurveTo(460, 415, l1Goal.x, l1Goal.y + 45);
        ctx.stroke();
        ctx.restore();

        // Depth-sorted 2.5D scene objects + player!
        const l1Entities: { y: number; draw: () => void }[] = [];

        for (const f of l1Fakes) {
          l1Entities.push({
            y: f.y + 54,
            draw: () => {
              const ds = getDepthScale(f.y + 54);
              ctx.save();
              ctx.translate(f.x, f.y + 54);
              // Grounded cast shadow
              ctx.fillStyle = 'rgba(11, 31, 23, 0.28)';
              ctx.beginPath();
              ctx.ellipse(14 * ds, 2, 22 * ds, 6 * ds, 0.1, 0, Math.PI * 2);
              ctx.fill();
              // 3D wooden crossroads post
              ctx.rotate(Math.sin(f.tilt * 20) * f.tilt);
              ctx.fillStyle = '#4A3226';
              ctx.fillRect(-5 * ds, -56 * ds, 10 * ds, 58 * ds);
              ctx.fillStyle = '#755341';
              ctx.fillRect(-5 * ds, -56 * ds, 4 * ds, 58 * ds);
              // Stone base mound
              ctx.fillStyle = '#2A5B40';
              ctx.beginPath();
              ctx.ellipse(0, 1, 13 * ds, 4.5 * ds, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();

              drawRichBadge(
                f.x,
                f.y,
                f.label,
                f.hit ? '#BA1A1A' : '#E76F51',
                f.hit ? '#BA1A1A' : '#621100',
                'warn',
                f.x,
                23,
                ds
              );
            },
          });
        }

        if (!l1Compass.got) {
          l1Entities.push({
            y: l1Compass.y,
            draw: () =>
              drawRichBadge(
                l1Compass.x,
                l1Compass.y,
                'სწორი კომპასი',
                '#1B4332',
                '#1B4332',
                'compass',
                2.2,
                25,
                getDepthScale(l1Compass.y)
              ),
          });
        }

        l1Entities.push({
          y: l1Goal.y + 45,
          draw: () =>
            drawFlag(
              l1Goal.x,
              l1Goal.y + 45,
              l1Compass.got || completed,
              'მწვერვალი',
              getDepthScale(l1Goal.y + 45)
            ),
        });

        l1Entities.push({
          y: player.y,
          draw: () => drawPlayer(player.x, player.y, 94, getDepthScale(player.y)),
        });

        l1Entities.sort((a, b) => a.y - b.y);
        for (const e of l1Entities) e.draw();

        // Soft volumetric fog layers drifting at different depths
        if (!l1Compass.got) {
          for (let i = 0; i < 6; i++) {
            const speed = 18 + (i % 3) * 12;
            const fx = ((i * 220 + clock * speed - camX * (18 + (i % 2) * 18)) % (CW + 320)) - 160;
            const fy = 110 + (i % 3) * 96;
            const fogGrad = ctx.createRadialGradient(fx, fy, 12, fx, fy, 130);
            fogGrad.addColorStop(0, 'rgba(248, 249, 250, 0.56)');
            fogGrad.addColorStop(1, 'rgba(248, 249, 250, 0)');
            ctx.fillStyle = fogGrad;
            ctx.beginPath();
            ctx.ellipse(fx, fy, 145, 52, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        drawChecklistHUD([
          { label: 'კომპასი', got: l1Compass.got },
          { label: 'მწვერვალი', got: completed },
        ]);
      }

      if (level.id === 2) {
        drawOpenTerrainFloor(ctx, CW, CH, camX, 270);

        // Glowing trail breadcrumbs connecting the 3 clues
        ctx.save();
        ctx.setLineDash([8, 10]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(player.x, player.y - 24);
        for (const c of l2Clues) {
          if (!c.got) ctx.lineTo(c.x, c.y);
        }
        ctx.stroke();
        ctx.restore();

        for (const st of l2Stars) {
          if (st.got) continue;
          const ds = getDepthScale(st.y);
          const sy = st.y + Math.sin(clock * 5 + st.x) * 4;
          drawVectorIcon(ctx, 'star', st.x, sy, 15 * ds, '#F4A261');
        }

        // Depth-sorted 2.5D rock + clues + player
        const l2Entities: { y: number; draw: () => void }[] = [
          {
            y: l2Rock.y,
            draw: () => {
              const ds = getDepthScale(l2Rock.y);
              ctx.save();
              // Cast ground shadow
              ctx.fillStyle = 'rgba(11, 31, 23, 0.3)';
              ctx.beginPath();
              ctx.ellipse(l2Rock.x + 6, l2Rock.y + 22 * ds, 22 * ds, 6 * ds, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.translate(l2Rock.x, l2Rock.y);
              ctx.rotate(l2Rock.rot);
              ctx.scale(ds, ds);
              // Faceted shaded boulder
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const a = (Math.PI * 2 * i) / 8;
                const rad = i % 2 === 0 ? 23 : 19;
                if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
                else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
              }
              ctx.closePath();
              ctx.fillStyle = '#334155';
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.85)';
              ctx.lineWidth = 2.2;
              ctx.stroke();
              ctx.fillStyle = '#64748B';
              ctx.beginPath();
              ctx.moveTo(-14, -10);
              ctx.lineTo(4, -18);
              ctx.lineTo(10, -2);
              ctx.lineTo(-6, 4);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            },
          },
          {
            y: player.y,
            draw: () => drawPlayer(player.x, player.y, 94, getDepthScale(player.y)),
          },
        ];

        for (const c of l2Clues) {
          if (!c.got) {
            l2Entities.push({
              y: c.y,
              draw: () =>
                drawRichBadge(
                  c.x,
                  c.y,
                  c.label,
                  c.color,
                  c.color,
                  c.icon,
                  c.x * 0.01,
                  26,
                  getDepthScale(c.y)
                ),
            });
          }
        }
        l2Entities.sort((a, b) => a.y - b.y);
        for (const e of l2Entities) e.draw();

        drawChecklistHUD(l2Clues.map((c) => ({ label: c.label, got: c.got })));
      }

      if (level.id === 3) {
        drawGroundStrip(l3GroundY + 2);

        // Decoy wrong WC spot: open trail (too public!)
        if (!l3WcDone) {
          ctx.save();
          ctx.strokeStyle = 'rgba(186, 26, 26, 0.75)';
          ctx.fillStyle = 'rgba(254, 202, 202, 0.28)';
          ctx.lineWidth = 2.2;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.ellipse(l3WrongSpot.x, l3GroundY + 3, 36, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = '700 11px "Instrument Sans", sans-serif';
          const badTxt = 'ღია ბილიკი ✕';
          const btw = ctx.measureText(badTxt).width;
          drawRoundedRectPath(ctx, l3WrongSpot.x - btw / 2 - 8, l3GroundY - 28, btw + 16, 18, 9);
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fill();
          ctx.fillStyle = '#BA1A1A';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(badTxt, l3WrongSpot.x, l3GroundY - 19);
          ctx.restore();
        }

        // Right secluded WC spot glow ring behind bush
        const drawRightBush = (frontLayer: boolean) => {
          const wobble = l3WcHidingTimer > 0 ? Math.sin(l3WcRustle) * 4.5 : 0;
          const bx = l3RightSpot.x;
          const by = l3GroundY + 4;
          ctx.save();
          if (!frontLayer) {
            // Beckoning emerald halo ring when urgent
            if (l3WcUrgent && !l3WcDone) {
              const pulse = 1 + Math.sin(clock * 6) * 0.1;
              ctx.strokeStyle = 'rgba(207, 251, 226, 0.9)';
              ctx.fillStyle = 'rgba(207, 251, 226, 0.26)';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.ellipse(bx, by, 52 * pulse, 13 * pulse, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            // Grounded cast shadow
            ctx.fillStyle = 'rgba(11, 31, 23, 0.34)';
            ctx.beginPath();
            ctx.ellipse(bx + 10, by + 3, 46, 10, 0.08, 0, Math.PI * 2);
            ctx.fill();

            // Wooden WC mini-sign beside bush
            ctx.fillStyle = '#4A3226';
            ctx.fillRect(bx + 30, by - 66, 6, 66);
            drawRoundedRectPath(ctx, bx + 12, by - 82, 42, 22, 6);
            ctx.fillStyle = l3WcDone ? '#1B4332' : '#FFFFFF';
            ctx.fill();
            ctx.strokeStyle = l3WcDone ? '#CFFBE2' : '#1B4332';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.font = '800 11px "Red Hat Text", sans-serif';
            ctx.fillStyle = l3WcDone ? '#CFFBE2' : '#1B4332';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(l3WcDone ? '✓ WC' : 'WC', bx + 33, by - 71);
          }

          if (frontLayer) {
            ctx.translate(bx + wobble, by);
            // Layered 3D cozy pine bush cluster hiding the hiker!
            const puffs = [
              { x: -24, y: -18, r: 22, c: '#1B4332' },
              { x: 22, y: -18, r: 22, c: '#1E4D39' },
              { x: 0, y: -32, r: 26, c: '#276749' },
              { x: -12, y: -12, r: 19, c: '#2F855A' },
              { x: 14, y: -12, r: 19, c: '#38A169' },
            ];
            for (const p of puffs) {
              ctx.fillStyle = p.c;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
              ctx.fill();
            }
            // Sunlit top-left highlights on bush foliage
            ctx.fillStyle = 'rgba(207, 251, 226, 0.28)';
            ctx.beginPath();
            ctx.arc(-8, -38, 12, 0, Math.PI * 2);
            ctx.fill();

            // Comic "..." bubble while rustling inside
            if (l3WcHidingTimer > 0) {
              drawRoundedRectPath(ctx, -22, -104, 44, 22, 11);
              ctx.fillStyle = '#FFFFFF';
              ctx.fill();
              ctx.strokeStyle = '#1B4332';
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.font = '800 13px "Source Code Pro", monospace';
              ctx.fillStyle = '#1B4332';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              const dots = '.'.repeat(1 + (Math.floor(clock * 8) % 3));
              ctx.fillText(dots, 0, -93);
            } else if (l3WcUrgent && !l3WcDone) {
              const floatY = -98 + Math.sin(clock * 6) * 5;
              const lbl = 'სწორი სპოტი +80';
              ctx.font = '700 11px "Instrument Sans", sans-serif';
              const tw = ctx.measureText(lbl).width;
              drawRoundedRectPath(ctx, -tw / 2 - 9, floatY - 10, tw + 18, 20, 10);
              ctx.fillStyle = '#1B4332';
              ctx.fill();
              ctx.fillStyle = '#CFFBE2';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(lbl, 0, floatY);
            }
          }
          ctx.restore();
        };

        drawRightBush(false);

        for (const ob of l3Obstacles) {
          drawFacetedRock(ctx, ob.x, l3GroundY + 4, ob.w, ob.h);
          drawVectorIcon(ctx, 'warn', ob.x + ob.w / 2, l3GroundY - ob.h / 2 + 8, 12, '#F4A261');
        }

        for (const pk of l3Pickups) {
          if (!pk.got) {
            drawRichBadge(pk.x, pk.y, pk.label, '#E76F51', '#1B4332', pk.icon, pk.x * 0.02, 23, 1.02);
          }
        }
        drawFlag(l3Flag.x, l3Flag.y + 4, completed, 'მწვერვალი');

        // Draw hiker behind bush while hiding, or in front otherwise!
        if (l3WcHidingTimer > 0) {
          drawPlayer(player.x, player.y, 92, 1.02);
          drawRightBush(true);
        } else {
          drawRightBush(true);
          drawPlayer(player.x, player.y, 92, 1.02);
        }

        drawChecklistHUD([
          ...l3Pickups.map((p) => ({ label: p.label, got: p.got })),
          { label: 'WC სპოტი', got: l3WcDone },
        ]);
      }

      if (level.id === 4) {
        // 3D perspective race lanes converging softly toward the horizon
        const lanes = [
          { y: 195, h: 46, inset: 86, isHero: false },
          { y: 265, h: 52, inset: 70, isHero: false },
          { y: 345, h: 60, inset: 50, isHero: true },
        ];
        lanes.forEach((lane) => {
          ctx.save();
          // Ground depth shelf beneath each lane
          drawRoundedRectPath(ctx, lane.inset, lane.y - lane.h / 2 + 7, CW - lane.inset * 2, lane.h, 14);
          ctx.fillStyle = lane.isHero ? 'rgba(18, 46, 34, 0.35)' : 'rgba(18, 46, 34, 0.16)';
          ctx.fill();

          // Main lane surface
          const laneGrad = ctx.createLinearGradient(0, lane.y - lane.h / 2, 0, lane.y + lane.h / 2);
          if (lane.isHero) {
            laneGrad.addColorStop(0, 'rgba(207, 251, 226, 0.72)');
            laneGrad.addColorStop(1, 'rgba(164, 236, 198, 0.56)');
          } else {
            laneGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
            laneGrad.addColorStop(1, 'rgba(226, 232, 240, 0.3)');
          }
          drawRoundedRectPath(ctx, lane.inset, lane.y - lane.h / 2, CW - lane.inset * 2, lane.h, 14);
          ctx.fillStyle = laneGrad;
          ctx.fill();
          ctx.strokeStyle = lane.isHero ? '#1B4332' : 'rgba(255,255,255,0.58)';
          ctx.lineWidth = lane.isHero ? 3 : 1.5;
          ctx.stroke();

          // Scrolling lane speed dashes
          ctx.setLineDash([14, 16]);
          ctx.lineDashOffset = lane.isHero && player.speedBoostTimer > 0 ? clock * 140 : clock * 26;
          ctx.strokeStyle = lane.isHero ? 'rgba(27,67,50,0.35)' : 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(lane.inset + 18, lane.y);
          ctx.lineTo(CW - lane.inset - 18, lane.y);
          ctx.stroke();
          ctx.restore();
        });

        // 3D checkered finish arch gate
        ctx.save();
        ctx.fillStyle = 'rgba(11, 31, 23, 0.25)';
        ctx.fillRect(l4FinishX + 6, 160, 26, 224);
        for (let r = 0; r < 14; r++) {
          ctx.fillStyle = r % 2 === 0 ? '#FFFFFF' : '#1B4332';
          ctx.fillRect(l4FinishX, 158 + r * 16, 12, 16);
          ctx.fillStyle = r % 2 === 1 ? '#FFFFFF' : '#1B4332';
          ctx.fillRect(l4FinishX + 12, 158 + r * 16, 12, 16);
        }
        // Top finish banner crossbar
        drawRoundedRectPath(ctx, l4FinishX - 18, 134, 60, 24, 8);
        ctx.fillStyle = '#1B4332';
        ctx.fill();
        ctx.font = '700 11px "Instrument Sans", sans-serif';
        ctx.fillStyle = '#CFFBE2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ფინიში', l4FinishX + 12, 146);
        ctx.restore();

        // Compute live race rank & render depth-scaled rivals
        let rank = 1;
        l4Rivals.forEach((r, idx) => {
          if (r.x > player.x) rank++;
          const rs = 0.86 + idx * 0.08;
          const hop = Math.abs(Math.sin(clock * 8 + r.y)) * 4;
          ctx.fillStyle = 'rgba(11, 31, 23, 0.22)';
          ctx.beginPath();
          ctx.ellipse(r.x + 3, r.y + 15 * rs, 18 * rs, 5 * rs, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(r.x, r.y - 2 - hop, 19 * rs, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = r.color;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(r.x, r.y - 6 - hop, 19 * rs, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '700 12px "Instrument Sans", sans-serif';
          ctx.fillStyle = '#1F2937';
          ctx.textAlign = 'center';
          ctx.fillText(r.label, r.x, r.y - 32 * rs);
        });

        for (const b of l4Boosts) {
          if (!b.got) {
            drawRichBadge(b.x, b.y - 8, 'ბუსტი', '#E76F51', '#1B4332', 'bolt', b.x, 19, 1.06);
          }
        }
        drawChecklistHUD([{ label: `ადგილი: ${rank}/3`, got: rank === 1 }]);
        drawPlayer(player.x, player.y + 10, 90, 1.08);
      }

      if (level.id === 5) {
        drawOpenTerrainFloor(ctx, CW, CH, camX, 270);

        // Magnetic pull radius floor ring around player
        ctx.save();
        ctx.strokeStyle = 'rgba(207, 251, 226, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(player.x, player.y - 4, 128, 42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Magnetic curved pull indicator arcs
        for (const t of l5Tokens) {
          const dist = Math.hypot(player.x - t.x, player.y - 36 - t.y);
          if (dist < 145) {
            ctx.save();
            ctx.strokeStyle = 'rgba(207, 251, 226, 0.85)';
            ctx.lineWidth = 2.4;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(player.x, player.y - 36);
            ctx.quadraticCurveTo((player.x + t.x) / 2, Math.min(player.y - 36, t.y) - 24, t.x, t.y);
            ctx.stroke();
            ctx.restore();
          }
        }

        const l5Entities: { y: number; draw: () => void }[] = [];

        const followerCount = Math.min(9, Math.floor(l5Hikers / 11));
        const jerseyColors = ['#1B4332', '#E76F51', '#274E3D', '#F4A261', '#3B7A57'];
        for (let f = followerCount; f >= 1; f--) {
          const idx = Math.min(player.trail.length - 1, f * 6);
          const pt = player.trail[idx];
          if (!pt) continue;
          const ds = getDepthScale(pt.y);
          l5Entities.push({
            y: pt.y,
            draw: () => {
              const by = pt.y - 18 * ds + Math.sin(clock * 8 + f) * 4;
              ctx.fillStyle = 'rgba(11, 31, 23, 0.24)';
              ctx.beginPath();
              ctx.ellipse(pt.x + 2, pt.y + 2, 13 * ds, 4 * ds, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = jerseyColors[f % jerseyColors.length];
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 2.5 * ds;
              ctx.beginPath();
              ctx.arc(pt.x, by, 13 * ds, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              drawVectorIcon(ctx, 'star', pt.x, by, 7 * ds, '#FFFFFF');
            },
          });
        }
        for (const t of l5Tokens) {
          l5Entities.push({
            y: t.y,
            draw: () =>
              drawRichBadge(
                t.x,
                t.y,
                t.label,
                t.kind === 'club' ? '#1B4332' : '#E76F51',
                t.kind === 'club' ? '#1B4332' : '#621100',
                t.kind === 'club' ? 'club' : 'social',
                t.x * 0.01,
                23,
                getDepthScale(t.y)
              ),
          });
        }
        l5Entities.push({
          y: player.y,
          draw: () => drawPlayer(player.x, player.y, 94, getDepthScale(player.y)),
        });

        l5Entities.sort((a, b) => a.y - b.y);
        for (const e of l5Entities) e.draw();
      }

      if (level.id === 6) {
        drawGroundStrip(404);

        const gw = 430;
        const gx = (CW - gw) / 2;
        // 3D beveled revenue bar shell
        drawRoundedRectPath(ctx, gx, 23, gw, 28, 14);
        ctx.fillStyle = 'rgba(11, 31, 23, 0.25)';
        ctx.fill();
        drawRoundedRectPath(ctx, gx, 20, gw, 28, 14);
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fill();

        const pct = Math.min(1, l6Revenue / 12500);
        if (pct > 0) {
          const barGrad = ctx.createLinearGradient(gx + 4, 24, gx + (gw - 8) * pct, 44);
          if (l6Revenue > LEVEL_6_COSTS_GEL) {
            barGrad.addColorStop(0, '#276749');
            barGrad.addColorStop(1, '#1B4332');
          } else {
            barGrad.addColorStop(0, '#F4A261');
            barGrad.addColorStop(1, '#E76F51');
          }
          drawRoundedRectPath(ctx, gx + 4, 24, Math.max(18, (gw - 8) * pct), 20, 10);
          ctx.fillStyle = barGrad;
          ctx.fill();
        }
        const costX = gx + (LEVEL_6_COSTS_GEL / 12500) * gw;
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(costX, 16);
        ctx.lineTo(costX, 52);
        ctx.stroke();

        ctx.font = '700 12px "Source Code Pro", monospace';
        ctx.fillStyle = '#1F2937';
        ctx.textAlign = 'center';
        ctx.fillText('ხარჯი 10k GEL', costX, 66);

        // Ground anticipation shadow markers + 3D depth-scaled falling badges
        for (const d of l6Drops) {
          const fallRatio = Math.max(0.25, Math.min(1, d.y / 404));
          const shadowSize = 8 + 18 * fallRatio;
          ctx.fillStyle =
            d.kind === 'cost' ? 'rgba(186,26,26,0.32)' : 'rgba(11,31,23,0.3)';
          ctx.beginPath();
          ctx.ellipse(d.x, 405, shadowSize, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();

          drawRichBadge(
            d.x,
            d.y,
            d.label,
            d.kind === 'cost' ? '#BA1A1A' : d.kind === 'sponsor' ? '#E76F51' : '#1B4332',
            d.kind === 'cost' ? '#BA1A1A' : '#1B4332',
            d.kind === 'cost' ? 'cost' : d.kind === 'sponsor' ? 'can' : 'coin',
            0,
            21,
            0.85 + fallRatio * 0.2
          );
        }
        drawPlayer(player.x, player.y, 94, 1.03);
      }

      if (level.id === 7) {
        drawGroundStrip(404);
        const alloc = allocRef.current;

        for (const st of l7Stations) {
          const val = alloc[st.key];
          const matched = val === st.target;
          const b = stationBounce[st.key];
          const sc = b > 0 ? 1 + Math.sin(b * 20) * 0.08 : 1;
          drawGrantStation3D(
            ctx,
            st.x,
            st.y,
            sc,
            st.label,
            val,
            st.target,
            st.color,
            matched,
            clock
          );
        }
        drawPlayer(player.x, player.y, 94, 1.03);
      }

      // Arcing parcel projectiles
      for (const p of parcels) {
        const u = Math.min(1, p.t / p.dur);
        const px = p.sx + (p.tx - p.sx) * u;
        const py = p.sy + (p.ty - p.sy) * u - Math.sin(u * Math.PI) * 115;
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, px - 18, py - 14, 36, 28, 7);
        ctx.fill();
        ctx.stroke();
        ctx.font = '700 11px "Source Code Pro", monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.label, px, py);
        ctx.restore();
      }

      // Expanding ring waves
      for (const r of rings) {
        const alpha = 1 - r.life / r.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha * 0.85);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4 * alpha + 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Particles (circles, confetti rects, stars)
      for (const p of particles) {
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.shape === 'rect') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else if (p.shape === 'star') {
          drawVectorIcon(ctx, 'star', 0, 0, p.size * 1.1, p.color);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating Popups
      for (const f of floats) {
        const alpha = 1 - f.life / f.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = `700 ${Math.round(18 * f.scale)}px "Instrument Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FFFFFF';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      // Cheering clapping crowd silhouettes during summit/finish ovation!
      if (ovationTimer > 0) {
        const fadeIn = Math.min(1, ovationTimer * 2.5);
        ctx.save();
        ctx.globalAlpha = fadeIn;
        const crowdXs = [70, 128, 186, 244, 780, 838, 896, 954];
        const shirtColors = ['#1B4332', '#E76F51', '#276749', '#F4A261'];
        crowdXs.forEach((cx, idx) => {
          const hop = Math.abs(Math.sin(clock * 11 + idx * 1.1)) * 11;
          const by = CH - 18 - hop;
          const clap = Math.sin(clock * 18 + idx * 0.7) * 5;
          const col = shirtColors[idx % shirtColors.length];

          // Cheering torso
          ctx.fillStyle = col;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, by + 16, 17, Math.PI, 0);
          ctx.fill();
          ctx.stroke();

          // Happy bobbing head
          ctx.fillStyle = '#F6C8A0';
          ctx.beginPath();
          ctx.arc(cx, by - 4, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Clapping raised hands!
          ctx.strokeStyle = '#F6C8A0';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx - 12, by + 6);
          ctx.lineTo(cx - 8 + clap, by - 22);
          ctx.moveTo(cx + 12, by + 6);
          ctx.lineTo(cx + 8 - clap, by - 22);
          ctx.stroke();
        });

        // Subtle celebratory top pill banner
        const bannerText = '👏 აპლოდისმენტები და ოვაციები!';
        ctx.font = '800 18px "Red Hat Text", sans-serif';
        const bw = ctx.measureText(bannerText).width + 38;
        const bx = (CW - bw) / 2;
        const by = 56 + Math.sin(clock * 6) * 3;
        drawRoundedRectPath(ctx, bx, by, bw, 38, 19);
        ctx.fillStyle = '#1B4332';
        ctx.fill();
        ctx.strokeStyle = '#CFFBE2';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bannerText, CW / 2, by + 19);
        ctx.restore();
      }

      // Foreground parallax foliage & atmospheric depth vignette
      drawForegroundDepthFrame(ctx, CW, CH, camX, clock);

      // Paused overlay
      if (pausedRef.current) {
        ctx.fillStyle = 'rgba(26, 28, 26, 0.45)';
        ctx.fillRect(0, 0, CW, CH);
        ctx.font = '700 32px "Red Hat Text", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText('პაუზა', CW / 2, CH / 2);
      }

      ctx.restore();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      virtualKeysRef.current.clear();
    };
  }, [level.id, level.bg]);

  const handleAutoGrant = () => {
    const next: GrantAllocation = { ...GRANT_TARGET };
    allocRef.current = next;
    onAllocationChange(next);
    if (!isWin) {
      setIsWin(true);
      setStatusLabel(`15 000 GEL → ${GRANT_TIMEFRAME} 1 000 მოლაშქრე!`);
      onAwardPoints(220, 'ovation');
      onUpdateLevelState(
        true,
        `აპი 7k / მარკეტინგი 5k / პარტნიორები 3k → ${GRANT_TIMEFRAME} 1 000 მომხმარებელი`
      );
    }
  };

  const setVirtualKey = (key: string, pressed: boolean) => {
    if (pressed) virtualKeysRef.current.add(key);
    else virtualKeysRef.current.delete(key);
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-3 px-4 py-4 sm:px-6 lg:px-12">
      {/* Playable 2.5D Diorama Canvas Frame */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-[0_20px_50px_-20px_rgba(27,67,50,0.35)]">
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          className="block h-auto w-full cursor-pointer select-none touch-none"
        />

        {/* Top-left clickable Level Progress Dots + Combo Badge */}
        <div className="absolute left-3 top-3 z-20 flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-lg border border-outline-variant/80 bg-surface-container-low/90 px-2.5 py-1.5 shadow-sm backdrop-blur-sm"
            role="navigation"
            aria-label="ტურზე გადასვლა"
          >
            {Array.from({ length: totalLevels }, (_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onJumpToLevel(idx)}
                aria-label={`ტური ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-200 ${
                  idx === levelIndex
                    ? 'w-6 bg-secondary'
                    : idx < levelIndex
                      ? 'w-2.5 bg-primary'
                      : 'w-2.5 bg-outline-variant hover:bg-primary/60'
                }`}
              />
            ))}
            <span className="ml-1 font-mono text-xs font-semibold text-on-surface tabular-nums">
              {levelIndex + 1}/{totalLevels}
            </span>
          </div>

          {comboDisplay >= 2 && (
            <span className="rounded-lg bg-secondary px-2.5 py-1 font-mono text-xs font-bold text-on-secondary shadow-md tabular-nums">
              კომბო ×{comboDisplay}
            </span>
          )}
        </div>

        {/* Level 5 Go-to-Market Brand Promo Visual */}
        {level.id === 5 && (
          <div className="absolute right-3 top-3 z-20 flex w-36 flex-col overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-container-low/92 p-1.5 shadow-lg backdrop-blur-sm sm:w-40">
            <img
              src={ASSETS.promo}
              alt="ჰაიკიდეს ბრენდის პრომო ვიზუალი"
              referrerPolicy="no-referrer"
              className="h-20 w-full rounded-lg object-cover sm:h-24"
            />
            <span className="mt-1 text-center text-[10px] font-bold text-primary">
              ბრენდის პრომო ვიზუალი
            </span>
          </div>
        )}
      </div>

      {/* Mobile Touch Controls (shown only on small screens) */}
      <div className="flex items-center justify-between gap-3 md:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="მარცხნივ"
            onPointerDown={() => setVirtualKey('left', true)}
            onPointerUp={() => setVirtualKey('left', false)}
            onPointerLeave={() => setVirtualKey('left', false)}
            className="inline-flex h-12 w-14 items-center justify-center rounded-lg border border-outline-variant bg-surface-container-low text-on-surface active:bg-primary-container"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="მარჯვნივ"
            onPointerDown={() => setVirtualKey('right', true)}
            onPointerUp={() => setVirtualKey('right', false)}
            onPointerLeave={() => setVirtualKey('right', false)}
            className="inline-flex h-12 w-14 items-center justify-center rounded-lg border border-outline-variant bg-surface-container-low text-on-surface active:bg-primary-container"
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {(level.id === 3 || level.id === 7) && (
          <button
            type="button"
            onPointerDown={() => virtualActionRef.current?.()}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary active:opacity-90"
          >
            {level.id === 3 ? (
              <>
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
                <span>ნახტომი</span>
              </>
            ) : (
              <>
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>ჩაგდება</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Bottom Compact Control & Story Strip (exact <=12 words Georgian text + Next Level) */}
      <article className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low px-5 py-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
            <span className={isWin ? 'flex items-center gap-1 text-primary' : 'text-secondary'}>
              {isWin && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {statusLabel}
            </span>
            <span className="text-on-surface-variant">
              {level.id === 3
                ? '←/→ ან A/D · Space ორმაგი ნახტომი'
                : level.id === 7
                  ? 'დააკლიკე ყუთებს ან Space'
                  : 'WASD / ისრები / კლიკი'}
            </span>
          </div>
          <h1 className="font-headline text-lg font-bold leading-snug text-on-surface sm:text-xl">
            {level.text}
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {level.id === 7 && (
            <button
              type="button"
              onClick={handleAutoGrant}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-primary/40 bg-primary-container px-4 py-2.5 text-sm font-semibold text-on-primary-container transition-colors hover:bg-primary hover:text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Coins className="h-4 w-4" aria-hidden="true" />
              <span>7k / 5k / 3k</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNextLevel}
            className={`inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-[0.99] ${
              isWin
                ? 'bg-primary text-on-primary shadow-md'
                : 'bg-secondary text-on-secondary hover:opacity-90'
            }`}
          >
            <span>{levelIndex === totalLevels - 1 ? 'შედეგი · ფინალი' : 'შემდეგი ტური'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </article>
    </main>
  );
}
