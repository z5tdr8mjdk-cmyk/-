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

const CW = 1024;
const CH = 480;

type SoundType = 'best' | 'alt' | 'step' | 'jump' | 'combo' | 'firework';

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

      const speedBonus = Math.max(0, Math.round(timeLeftRef.current * 2));
      const totalAward = bonusPoints + speedBonus;
      if (totalAward > 0) {
        onAwardRef.current(totalAward, 'best');
        spawnFloat(
          player.x,
          player.y - 110,
          `+${bonusPoints}${speedBonus > 0 ? ` (+${speedBonus} დრო)` : ''}`,
          '#1B4332',
          1.2
        );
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
        const scale = Math.max(CW / iw, CH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        // Subtle parallax pan reacting to player X!
        const panOffset = ((player.x - CW / 2) / CW) * -18;
        ctx.drawImage(img, (CW - dw) / 2 + panOffset, (CH - dh) / 2, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, CH);
        grad.addColorStop(0, '#E76F51');
        grad.addColorStop(0.5, '#F8F9FA');
        grad.addColorStop(1, '#1B4332');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CW, CH);
      }

      // Warm diagonal sunbeam glow
      const beam = ctx.createLinearGradient(0, 0, CW * 0.65, CH * 0.7);
      beam.addColorStop(0, 'rgba(255, 240, 210, 0.22)');
      beam.addColorStop(0.5, 'rgba(255, 240, 210, 0.05)');
      beam.addColorStop(1, 'rgba(27, 67, 50, 0.16)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, CW, CH);

      // Soaring alpine birds
      ctx.strokeStyle = 'rgba(31, 41, 55, 0.35)';
      ctx.lineWidth = 2;
      for (const b of birds) {
        const flap = Math.sin(clock * 6 + b.wing) * 5;
        ctx.beginPath();
        ctx.moveTo(b.x - 10, b.y + flap);
        ctx.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y);
        ctx.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 10, b.y + flap);
        ctx.stroke();
      }

      // Floating sunlit dust motes
      for (const m of dustMotes) {
        const alpha = 0.25 + 0.25 * Math.sin(clock * 2 + m.phase);
        ctx.fillStyle = `rgba(255, 252, 235, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawGroundStrip = (yTop: number) => {
      const grad = ctx.createLinearGradient(0, yTop, 0, CH);
      grad.addColorStop(0, '#1B4332');
      grad.addColorStop(1, '#122E22');
      ctx.fillStyle = grad;
      ctx.fillRect(0, yTop, CW, CH - yTop);
      ctx.fillStyle = '#CFFBE2';
      ctx.fillRect(0, yTop, CW, 4);

      // Swaying grass blades
      ctx.strokeStyle = '#3B7A57';
      ctx.lineWidth = 2.5;
      for (let gx = 18; gx < CW; gx += 46) {
        const sway = Math.sin(clock * 3.5 + gx * 0.05) * 4;
        ctx.beginPath();
        ctx.moveTo(gx, yTop + 4);
        ctx.quadraticCurveTo(gx + sway, yTop - 6, gx + sway * 1.4, yTop - 13);
        ctx.stroke();
      }
    };

    const drawPlayer = (px: number, py: number, heightPx = 94) => {
      // Boost afterimages
      for (const ai of afterimages) {
        const sp = charSpriteRef.current;
        if (!sp) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0, ai.life * 0.35);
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

      const shadowScale = level.id === 3 ? Math.max(0.35, 1 - (l3GroundY - py) / 230) : 1;
      ctx.fillStyle = 'rgba(26, 28, 26, 0.3)';
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 25 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden/mint power aura
      if (player.speedBoostTimer > 0 || (level.id === 3 && l3GotCount >= 3)) {
        const pulse = 1 + Math.sin(clock * 12) * 0.06;
        ctx.strokeStyle = 'rgba(207, 251, 226, 0.92)';
        ctx.fillStyle = 'rgba(207, 251, 226, 0.18)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(px, py - heightPx * 0.48, heightPx * 0.56 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      const moving = Math.abs(player.vx) > 25 || Math.abs(player.vy) > 25;
      const bob = moving ? Math.abs(Math.sin(player.walkPhase * 2)) * 8 : Math.sin(clock * 3) * 2.5;
      const cheerJump = player.cheerTimer > 0 ? Math.abs(Math.sin(player.cheerTimer * 14)) * 13 : 0;
      const tilt = moving ? Math.sin(player.walkPhase) * 0.065 : 0;

      ctx.translate(px, py - bob - cheerJump);
      ctx.rotate(tilt);
      ctx.scale(player.facing * player.scaleX, player.scaleY);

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
    };

    const drawFlag = (x: number, y: number, active: boolean, label?: string) => {
      ctx.save();
      // Glowing halo when ready
      if (active) {
        const halo = 26 + Math.sin(clock * 6) * 6;
        ctx.fillStyle = 'rgba(207, 251, 226, 0.35)';
        ctx.beginPath();
        ctx.arc(x, y - 62, halo, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#1F2937';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 88);
      ctx.stroke();

      const wave = Math.sin(clock * 6) * 5;
      ctx.fillStyle = active ? '#1B4332' : '#E76F51';
      ctx.beginPath();
      ctx.moveTo(x, y - 88);
      ctx.lineTo(x + 54, y - 70 + wave);
      ctx.lineTo(x, y - 50);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#CFFBE2';
      ctx.beginPath();
      ctx.arc(x, y - 90, 5.5, 0, Math.PI * 2);
      ctx.fill();

      if (label) {
        ctx.font = '700 13px "Instrument Sans", sans-serif';
        const tw = ctx.measureText(label).width;
        drawRoundedRect(ctx, x - tw / 2 - 11, y - 122, tw + 22, 24, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fill();
        ctx.fillStyle = '#1B4332';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x, y - 110);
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
      radius = 24
    ) => {
      const by = y + Math.sin(clock * 4 + bobOffset) * 5;
      ctx.save();
      // Pulsing outer glow ring
      const pulse = 1 + Math.sin(clock * 5 + bobOffset) * 0.12;
      ctx.strokeStyle = bg;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, by, radius * pulse + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(26,28,26,0.2)';
      ctx.beginPath();
      ctx.ellipse(x, y + radius + 9, radius * 0.72, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = bg;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, by, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawVectorIcon(ctx, icon, x, by, radius * 0.62, '#FFFFFF');

      if (label) {
        ctx.font = '700 12px "Instrument Sans", sans-serif';
        const tw = ctx.measureText(label).width;
        drawRoundedRect(ctx, x - tw / 2 - 9, by - radius - 26, tw + 18, 20, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x, by - radius - 16);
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
              spawnBurst(player.x, l3GroundY + 3, 6, ['#F8F9FA', '#DDE4DE'], 70, 140);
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
            markWin('მწვერვალი დაპყრობილია!', `გააქტიურდა ${l3GotCount}/3 გადაწყვეტა`, 110);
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
      }

      // --- RENDER SCENE ---
      ctx.save();
      if (shakeTimer > 0) {
        ctx.translate(
          (Math.random() - 0.5) * shakePower * 2,
          (Math.random() - 0.5) * shakePower * 2
        );
      }

      drawBackground();

      if (level.id === 1) {
        ctx.save();
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -clock * 28;
        ctx.strokeStyle = l1Compass.got ? '#1B4332' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = l1Compass.got ? 6 : 4;
        ctx.beginPath();
        ctx.moveTo(140, 355);
        ctx.quadraticCurveTo(460, 415, l1Goal.x, l1Goal.y + 45);
        ctx.stroke();
        ctx.restore();

        // Painted wooden crossroads traps
        for (const f of l1Fakes) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(Math.sin(f.tilt * 20) * f.tilt);
          ctx.fillStyle = '#5C4033';
          ctx.fillRect(-4, 0, 8, 56);
          ctx.restore();
          drawRichBadge(
            f.x,
            f.y,
            f.label,
            f.hit ? '#BA1A1A' : '#E76F51',
            f.hit ? '#BA1A1A' : '#621100',
            'warn',
            f.x,
            23
          );
        }
        if (!l1Compass.got) {
          drawRichBadge(
            l1Compass.x,
            l1Compass.y,
            'სწორი კომპასი',
            '#1B4332',
            '#1B4332',
            'compass',
            2.2,
            25
          );
        }
        drawFlag(l1Goal.x, l1Goal.y + 45, l1Compass.got || completed, 'მწვერვალი');

        // Soft volumetric fog clouds
        if (!l1Compass.got) {
          ctx.fillStyle = 'rgba(248, 249, 250, 0.52)';
          for (let i = 0; i < 5; i++) {
            const fx = ((i * 250 + clock * 26) % (CW + 260)) - 130;
            const fy = 115 + (i % 3) * 90;
            ctx.beginPath();
            ctx.ellipse(fx, fy, 125, 44, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        drawChecklistHUD([
          { label: 'კომპასი', got: l1Compass.got },
          { label: 'მწვერვალი', got: completed },
        ]);
        drawPlayer(player.x, player.y, 94);
      }

      if (level.id === 2) {
        for (const st of l2Stars) {
          if (st.got) continue;
          const sy = st.y + Math.sin(clock * 5 + st.x) * 4;
          drawVectorIcon(ctx, 'star', st.x, sy, 15, '#F4A261');
        }
        // Textured moving boulder
        ctx.save();
        ctx.translate(l2Rock.x, l2Rock.y);
        ctx.rotate(l2Rock.rot);
        ctx.fillStyle = '#454745';
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#6B7280';
        ctx.beginPath();
        ctx.arc(-5, -5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        for (const c of l2Clues) {
          if (!c.got) {
            drawRichBadge(c.x, c.y, c.label, c.color, c.color, c.icon, c.x * 0.01, 26);
          }
        }
        drawChecklistHUD(l2Clues.map((c) => ({ label: c.label, got: c.got })));
        drawPlayer(player.x, player.y, 94);
      }

      if (level.id === 3) {
        drawGroundStrip(l3GroundY + 2);

        for (const ob of l3Obstacles) {
          ctx.fillStyle = '#374151';
          drawRoundedRect(ctx, ob.x, l3GroundY - ob.h + 4, ob.w, ob.h, 13);
          ctx.fill();
          ctx.strokeStyle = '#E5E7EB';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          drawVectorIcon(ctx, 'warn', ob.x + ob.w / 2, l3GroundY - ob.h / 2 + 4, 12, '#F4A261');
        }

        for (const pk of l3Pickups) {
          if (!pk.got) {
            drawRichBadge(pk.x, pk.y, pk.label, '#E76F51', '#1B4332', pk.icon, pk.x * 0.02, 23);
          }
        }
        drawFlag(l3Flag.x, l3Flag.y + 4, completed, 'მწვერვალი');
        drawChecklistHUD(l3Pickups.map((p) => ({ label: p.label, got: p.got })));
        drawPlayer(player.x, player.y, 92);
      }

      if (level.id === 4) {
        const laneYs = [195, 265, 345];
        laneYs.forEach((ly, i) => {
          ctx.fillStyle = i === 2 ? 'rgba(207, 251, 226, 0.5)' : 'rgba(255, 255, 255, 0.28)';
          drawRoundedRect(ctx, 64, ly - 32, CW - 128, 54, 14);
          ctx.fill();
          ctx.strokeStyle = i === 2 ? '#1B4332' : 'rgba(255,255,255,0.45)';
          ctx.lineWidth = i === 2 ? 2.5 : 1.5;
          ctx.stroke();
        });

        for (let r = 0; r < 14; r++) {
          ctx.fillStyle = r % 2 === 0 ? '#FFFFFF' : '#1B4332';
          ctx.fillRect(l4FinishX, 160 + r * 16, 12, 16);
          ctx.fillStyle = r % 2 === 1 ? '#FFFFFF' : '#1B4332';
          ctx.fillRect(l4FinishX + 12, 160 + r * 16, 12, 16);
        }

        // Compute live race rank!
        let rank = 1;
        for (const r of l4Rivals) {
          if (r.x > player.x) rank++;
          const hop = Math.abs(Math.sin(clock * 8 + r.y)) * 4;
          ctx.fillStyle = r.color;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(r.x, r.y - 6 - hop, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = '700 12px "Instrument Sans", sans-serif';
          ctx.fillStyle = '#1F2937';
          ctx.textAlign = 'center';
          ctx.fillText(r.label, r.x, r.y - 32);
        }

        for (const b of l4Boosts) {
          if (!b.got) {
            drawRichBadge(b.x, b.y - 8, 'ბუსტი', '#E76F51', '#1B4332', 'bolt', b.x, 19);
          }
        }
        drawChecklistHUD([{ label: `ადგილი: ${rank}/3`, got: rank === 1 }]);
        drawPlayer(player.x, player.y + 8, 88);
      }

      if (level.id === 5) {
        // Magnetic pull indicator lines
        for (const t of l5Tokens) {
          const dist = Math.hypot(player.x - t.x, player.y - 36 - t.y);
          if (dist < 145) {
            ctx.save();
            ctx.strokeStyle = 'rgba(207, 251, 226, 0.75)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(player.x, player.y - 36);
            ctx.lineTo(t.x, t.y);
            ctx.stroke();
            ctx.restore();
          }
        }

        const followerCount = Math.min(9, Math.floor(l5Hikers / 11));
        const jerseyColors = ['#1B4332', '#E76F51', '#274E3D', '#F4A261', '#3B7A57'];
        for (let f = followerCount; f >= 1; f--) {
          const idx = Math.min(player.trail.length - 1, f * 6);
          const pt = player.trail[idx];
          if (!pt) continue;
          const by = pt.y - 18 + Math.sin(clock * 8 + f) * 4;
          ctx.fillStyle = jerseyColors[f % jerseyColors.length];
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(pt.x, by, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawVectorIcon(ctx, 'star', pt.x, by, 7, '#FFFFFF');
        }
        for (const t of l5Tokens) {
          drawRichBadge(
            t.x,
            t.y,
            t.label,
            t.kind === 'club' ? '#1B4332' : '#E76F51',
            t.kind === 'club' ? '#1B4332' : '#621100',
            t.kind === 'club' ? 'club' : 'social',
            t.x * 0.01,
            23
          );
        }
        drawPlayer(player.x, player.y, 94);
      }

      if (level.id === 6) {
        drawGroundStrip(404);

        const gw = 430;
        const gx = (CW - gw) / 2;
        drawRoundedRect(ctx, gx, 20, gw, 28, 14);
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fill();

        const pct = Math.min(1, l6Revenue / 12500);
        if (pct > 0) {
          drawRoundedRect(ctx, gx + 4, 24, Math.max(18, (gw - 8) * pct), 20, 10);
          ctx.fillStyle = l6Revenue > LEVEL_6_COSTS_GEL ? '#1B4332' : '#E76F51';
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

        // Ground anticipation shadow markers + falling items
        for (const d of l6Drops) {
          const shadowSize = Math.max(8, 22 * (d.y / 404));
          ctx.fillStyle =
            d.kind === 'cost' ? 'rgba(186,26,26,0.28)' : 'rgba(27,67,50,0.25)';
          ctx.beginPath();
          ctx.ellipse(d.x, 405, shadowSize, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          drawRichBadge(
            d.x,
            d.y,
            d.label,
            d.kind === 'cost' ? '#BA1A1A' : d.kind === 'sponsor' ? '#E76F51' : '#1B4332',
            d.kind === 'cost' ? '#BA1A1A' : '#1B4332',
            d.kind === 'cost' ? 'cost' : d.kind === 'sponsor' ? 'can' : 'coin',
            0,
            21
          );
        }
        drawPlayer(player.x, player.y, 94);
      }

      if (level.id === 7) {
        drawGroundStrip(404);
        const alloc = allocRef.current;

        for (const st of l7Stations) {
          const val = alloc[st.key];
          const matched = val === st.target;
          const b = stationBounce[st.key];
          const sc = b > 0 ? 1 + Math.sin(b * 20) * 0.08 : 1;

          ctx.save();
          ctx.translate(st.x, st.y);
          ctx.scale(sc, sc);
          drawRoundedRect(ctx, -90, -72, 180, 128, 18);
          ctx.fillStyle = matched ? '#CFFBE2' : 'rgba(255,255,255,0.96)';
          ctx.fill();
          ctx.strokeStyle = matched ? '#1B4332' : st.color;
          ctx.lineWidth = matched ? 4.5 : 3;
          ctx.stroke();

          ctx.font = '700 16px "Red Hat Text", sans-serif';
          ctx.fillStyle = '#1F2937';
          ctx.textAlign = 'center';
          ctx.fillText(st.label, 0, -40);

          ctx.font = '700 20px "Source Code Pro", monospace';
          ctx.fillStyle = matched ? '#1B4332' : st.color;
          ctx.fillText(`${val.toLocaleString()} GEL`, 0, -8);

          // Live fill bar inside each station card
          drawRoundedRect(ctx, -70, 10, 140, 10, 5);
          ctx.fillStyle = '#E2E3E0';
          ctx.fill();
          const fpct = Math.min(1, val / st.target);
          if (fpct > 0) {
            drawRoundedRect(ctx, -70, 10, Math.max(10, 140 * fpct), 10, 5);
            ctx.fillStyle = matched ? '#1B4332' : st.color;
            ctx.fill();
          }

          ctx.font = '600 12px "Instrument Sans", sans-serif';
          ctx.fillStyle = '#454745';
          ctx.fillText(`მიზანი: ${st.target.toLocaleString()} · დააკლიკე`, 0, 38);
          ctx.restore();
        }
        drawPlayer(player.x, player.y, 94);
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
      onAwardPoints(220, 'best');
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
      {/* Playable 2D Canvas Frame */}
      <div className="relative w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low">
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          className="block h-auto w-full cursor-pointer select-none touch-none"
        />

        {/* Top-left clickable Level Progress Dots + Combo Badge */}
        <div className="absolute left-3 top-3 z-20 flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-low/95 px-2.5 py-1.5"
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
            <span className="rounded-md bg-secondary px-2.5 py-1 font-mono text-xs font-bold text-on-secondary shadow-sm tabular-nums">
              კომბო ×{comboDisplay}
            </span>
          )}
        </div>

        {/* Level 5 Go-to-Market Brand Promo Visual */}
        {level.id === 5 && (
          <div className="absolute right-3 top-3 z-20 flex w-36 flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low/95 p-1.5 shadow-sm sm:w-40">
            <img
              src={ASSETS.promo}
              alt="ჰაიკიდეს ბრენდის პრომო ვიზუალი"
              referrerPolicy="no-referrer"
              className="h-20 w-full rounded object-cover sm:h-24"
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
