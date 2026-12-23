/**
 * Reusable 2.5D / pseudo-3D spatial rendering helpers for the Haikide Canvas game stage.
 * Renders multi-faceted sunlit/shadowed snow-capped Caucasus peaks, volumetric clouds,
 * aerial perspective mist, two-tone 3D alpine pine groves, perspective terrain shelves,
 * faceted boulders, foreground depth-framing trees, and 3D grant crates at 60fps.
 */

export function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/** Computes a subtle 2.5D perspective scale factor for open-plane levels (higher Y = closer). */
export function getDepthScale(y: number, minY = 140, maxY = 430): number {
  const t = Math.max(0, Math.min(1, (y - minY) / (maxY - minY)));
  return 0.84 + t * 0.24;
}

/** Draws a single faceted 3D mountain peak split into sunlit left face, shadowed right face, and snowcap. */
function drawFacetedPeak3D(
  ctx: CanvasRenderingContext2D,
  apexX: number,
  apexY: number,
  baseY: number,
  leftSpread: number,
  rightSpread: number,
  ridgeOffsetX: number,
  litColor: string,
  shadowColor: string,
  snowLit: string,
  snowShadow: string
): void {
  const lx = apexX - leftSpread;
  const rx = apexX + rightSpread;
  const midX = apexX + ridgeOffsetX;

  // Sunlit left face (upper-left sun source)
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(lx, baseY);
  ctx.lineTo(midX, baseY);
  ctx.closePath();
  ctx.fillStyle = litColor;
  ctx.fill();

  // Cool shadowed right face
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(midX, baseY);
  ctx.lineTo(rx, baseY);
  ctx.closePath();
  ctx.fillStyle = shadowColor;
  ctx.fill();

  // Snowcap facets following the exact peak geometry
  const h = baseY - apexY;
  const snowH = h * 0.36;
  const snowY = apexY + snowH;
  const slx = apexX - leftSpread * 0.36;
  const srx = apexX + rightSpread * 0.36;
  const smx = apexX + ridgeOffsetX * 0.36;
  const jagL = apexX - leftSpread * 0.17;
  const jagR = apexX + rightSpread * 0.19;

  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(slx, snowY);
  ctx.lineTo(jagL, snowY - 7);
  ctx.lineTo(smx, snowY + 9);
  ctx.closePath();
  ctx.fillStyle = snowLit;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(smx, snowY + 9);
  ctx.lineTo(jagR, snowY - 5);
  ctx.lineTo(srx, snowY + 3);
  ctx.closePath();
  ctx.fillStyle = snowShadow;
  ctx.fill();

  // Subtle sunlit ridge spine rim highlight
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(lx, baseY);
  ctx.lineTo(apexX, apexY);
  ctx.lineTo(midX, baseY);
  ctx.stroke();
}

/** Draws a two-tone 3D layered alpine pine tree with sunlit left boughs and deep forest right boughs. */
function drawPineTree3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBase: number,
  height: number,
  width: number,
  sway: number,
  litColor: string,
  shadowColor: string,
  trunkColor: string
): void {
  // Subtle angled ground cast shadow
  ctx.fillStyle = 'rgba(11, 31, 23, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x + width * 0.32, yBase + 2, width * 0.52, Math.max(2.5, width * 0.14), 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Tapered trunk
  const tw = Math.max(2.5, width * 0.16);
  ctx.fillStyle = trunkColor;
  ctx.fillRect(x - tw / 2, yBase - height * 0.22, tw, height * 0.23);

  // 3 stacked conical tiers split into lit left + shadowed right facets
  const tiers = [
    { top: 0.96, bot: 0.44, halfW: 0.28 },
    { top: 0.72, bot: 0.26, halfW: 0.42 },
    { top: 0.48, bot: 0.14, halfW: 0.54 },
  ];
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    const tierTopX = x + sway * (0.45 + (2 - i) * 0.25);
    const tierTopY = yBase - height * t.top;
    const tierBotY = yBase - height * t.bot;
    const hw = width * t.halfW;
    const centerX = x + sway * (0.15 + (2 - i) * 0.1);

    // Sunlit left facet
    ctx.beginPath();
    ctx.moveTo(tierTopX, tierTopY);
    ctx.lineTo(centerX - hw, tierBotY);
    ctx.lineTo(centerX, tierBotY + 3);
    ctx.closePath();
    ctx.fillStyle = litColor;
    ctx.fill();

    // Shadowed right facet
    ctx.beginPath();
    ctx.moveTo(tierTopX, tierTopY);
    ctx.lineTo(centerX, tierBotY + 3);
    ctx.lineTo(centerX + hw, tierBotY);
    ctx.closePath();
    ctx.fillStyle = shadowColor;
    ctx.fill();
  }
}

/** Draws a puffy 3D cloud with warm sunlit top and soft shaded underbelly. */
function drawCloud3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // Shaded underbelly
  ctx.fillStyle = 'rgba(180, 198, 210, 0.78)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft sunlit puffs
  ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
  const puffs = [
    { px: -30, py: 2, r: 18 },
    { px: -6, py: -8, r: 26 },
    { px: 24, py: -1, r: 21 },
    { px: 42, py: 6, r: 13 },
  ];
  for (const p of puffs) {
    ctx.beginPath();
    ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws a rich multi-plane 3D Caucasus mountain & alpine forest backdrop reacting to damped camera parallax.
 */
export function drawParallaxRidges(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  camX: number,
  camY: number,
  levelId: number,
  clock = 0
): void {
  // 1. Soft atmospheric sky-haze gradient behind peaks (aerial perspective)
  const skyMist = ctx.createLinearGradient(0, ch * 0.14, 0, ch * 0.8);
  if (levelId === 1) {
    skyMist.addColorStop(0, 'rgba(248, 249, 250, 0.04)');
    skyMist.addColorStop(0.5, 'rgba(248, 249, 250, 0.26)');
    skyMist.addColorStop(1, 'rgba(27, 67, 50, 0.18)');
  } else {
    skyMist.addColorStop(0, 'rgba(255, 244, 224, 0.06)');
    skyMist.addColorStop(0.55, 'rgba(255, 247, 234, 0.16)');
    skyMist.addColorStop(1, 'rgba(27, 67, 50, 0.14)');
  }
  ctx.fillStyle = skyMist;
  ctx.fillRect(0, ch * 0.14, cw, ch * 0.68);

  // 2. Drifting 3D volumetric clouds nestled around the high peaks
  const clouds = [
    { base: 140, y: 108, sc: 0.72, spd: 9, a: 0.48 },
    { base: 560, y: 84, sc: 0.9, spd: 6.5, a: 0.42 },
    { base: 890, y: 122, sc: 0.66, spd: 11, a: 0.44 },
  ];
  for (const c of clouds) {
    const cx = ((c.base + clock * c.spd - camX * 14) % (cw + 280)) - 140;
    drawCloud3D(ctx, cx, c.y - camY * 5, c.sc, c.a);
  }

  // 3. Far monumental 3D faceted snow-capped Caucasus range (0.14x parallax)
  ctx.save();
  ctx.translate(-camX * 22, -camY * 7);
  ctx.globalAlpha = 0.56;
  drawFacetedPeak3D(
    ctx,
    130,
    198,
    400,
    210,
    185,
    18,
    '#7E9690',
    '#3F5B58',
    'rgba(255,248,236,0.9)',
    'rgba(196,214,222,0.82)'
  );
  drawFacetedPeak3D(
    ctx,
    440,
    172,
    410,
    235,
    215,
    -24,
    '#8CA099',
    '#415E5B',
    'rgba(255,250,238,0.94)',
    'rgba(190,210,220,0.84)'
  );
  drawFacetedPeak3D(
    ctx,
    785,
    188,
    410,
    220,
    240,
    20,
    '#829790',
    '#3A5552',
    'rgba(255,247,232,0.9)',
    'rgba(186,207,218,0.82)'
  );
  drawFacetedPeak3D(
    ctx,
    1020,
    212,
    410,
    165,
    185,
    -12,
    '#7B918B',
    '#39524F',
    'rgba(255,247,232,0.86)',
    'rgba(182,202,214,0.8)'
  );
  ctx.restore();

  // 4. Mid-air valley mist veil creating dramatic 3D separation between far & near peaks
  const veil = ctx.createLinearGradient(0, 260, 0, 390);
  veil.addColorStop(0, 'rgba(248, 249, 250, 0)');
  veil.addColorStop(0.55, 'rgba(248, 249, 250, 0.24)');
  veil.addColorStop(1, 'rgba(27, 67, 50, 0.14)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 260, cw, 130);

  // 5. Closer sculpted 3D mountain foothills (0.30x parallax)
  ctx.save();
  ctx.translate(-camX * 40, -camY * 10);
  ctx.globalAlpha = 0.62;
  drawFacetedPeak3D(
    ctx,
    240,
    274,
    460,
    255,
    230,
    24,
    '#3E7A5B',
    '#1B4332',
    'rgba(218,245,228,0.22)',
    'rgba(155,196,174,0.16)'
  );
  drawFacetedPeak3D(
    ctx,
    635,
    262,
    465,
    270,
    250,
    -20,
    '#438261',
    '#183D2D',
    'rgba(220,248,230,0.22)',
    'rgba(150,192,170,0.16)'
  );
  drawFacetedPeak3D(
    ctx,
    980,
    284,
    465,
    210,
    220,
    18,
    '#3B7557',
    '#16392A',
    'rgba(210,240,222,0.2)',
    'rgba(145,186,164,0.14)'
  );

  // Subtle curved alpine valley ridge lip
  const hillGrad = ctx.createLinearGradient(0, 326, 0, ch);
  hillGrad.addColorStop(0, 'rgba(47, 108, 76, 0.36)');
  hillGrad.addColorStop(1, 'rgba(18, 46, 34, 0.56)');
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(-140, ch + 40);
  ctx.quadraticCurveTo(180, 318, 460, 344);
  ctx.quadraticCurveTo(790, 316, cw + 160, 348);
  ctx.lineTo(cw + 160, ch + 40);
  ctx.closePath();
  ctx.fill();

  // Mid-distance 3D pine grove perched along the valley crest
  for (let tx = -40; tx < cw + 140; tx += 58) {
    const baseY = 342 + Math.sin(tx * 0.014) * 10;
    const h = 34 + ((Math.abs(tx) * 7) % 18);
    const w = h * 0.58;
    const sway = Math.sin(clock * 1.9 + tx * 0.05) * 2.4;
    drawPineTree3D(
      ctx,
      tx,
      baseY,
      h,
      w,
      sway,
      'rgba(58, 126, 89, 0.65)',
      'rgba(20, 56, 40, 0.72)',
      'rgba(62, 42, 32, 0.55)'
    );
  }
  ctx.restore();
}

/** Draws a subtle 2.5D sunlit mountain floor / contoured terraces for open exploration levels. */
export function drawOpenTerrainFloor(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  camX: number,
  horizonY = 305
): void {
  ctx.save();
  const floorGrad = ctx.createLinearGradient(0, horizonY, 0, ch);
  floorGrad.addColorStop(0, 'rgba(27, 67, 50, 0)');
  floorGrad.addColorStop(0.28, 'rgba(34, 84, 61, 0.18)');
  floorGrad.addColorStop(1, 'rgba(13, 36, 26, 0.4)');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, horizonY, cw, ch - horizonY);

  // Subtle 3D curved topographic contour terraces curving in perspective
  for (let i = 1; i <= 3; i++) {
    const y = horizonY + i * ((ch - horizonY) / 3.5);
    ctx.strokeStyle = `rgba(207, 251, 226, ${(0.12 + i * 0.05).toFixed(2)})`;
    ctx.lineWidth = 1.4 + i * 0.3;
    ctx.beginPath();
    ctx.moveTo(0, y + 6);
    ctx.bezierCurveTo(
      cw * 0.3 - camX * (10 + i * 8),
      y - 12 - i * 4,
      cw * 0.7 - camX * (14 + i * 9),
      y + 16 + i * 3,
      cw,
      y - 2
    );
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws a 2.5D beveled ground strip with perspective trail stones, wildflowers, and swaying grass. */
export function drawPerspectiveGround(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  yTop: number,
  clock: number,
  camX: number
): void {
  // Ground top bevel plane (creates real depth shelf the hiker stands ON)
  const shelfH = 26;
  const shelfGrad = ctx.createLinearGradient(0, yTop - 6, 0, yTop + shelfH);
  shelfGrad.addColorStop(0, '#58A478');
  shelfGrad.addColorStop(0.42, '#2E6648');
  shelfGrad.addColorStop(1, '#1B4332');
  ctx.fillStyle = shelfGrad;
  ctx.fillRect(0, yTop - 5, cw, shelfH);

  // Deep stratified cliff/earth face below the shelf
  const earthGrad = ctx.createLinearGradient(0, yTop + shelfH - 5, 0, ch);
  earthGrad.addColorStop(0, '#1B4332');
  earthGrad.addColorStop(0.5, '#122E22');
  earthGrad.addColorStop(1, '#091A13');
  ctx.fillStyle = earthGrad;
  ctx.fillRect(0, yTop + shelfH - 5, cw, ch - (yTop + shelfH - 5));

  // Crisp sunlit rim highlight on trail edge
  ctx.fillStyle = 'rgba(207, 251, 226, 0.88)';
  ctx.fillRect(0, yTop - 5, cw, 3.5);

  // Perspective-angled stone strata / trail markers on the shelf
  ctx.save();
  const scrollShift = -camX * 78;
  ctx.strokeStyle = 'rgba(207, 251, 226, 0.16)';
  ctx.lineWidth = 2;
  const vanishX = cw / 2;
  for (let i = -9; i <= 9; i++) {
    const baseTopX = vanishX + i * 70 + (scrollShift % 70);
    const baseBotX = vanishX + i * 102 + (scrollShift % 102);
    ctx.beginPath();
    ctx.moveTo(baseTopX, yTop - 1);
    ctx.lineTo(baseBotX, yTop + shelfH - 3);
    ctx.stroke();
  }

  // Soft 3D stratified rock shelves inside cliff wall
  for (let sx = -40; sx < cw + 80; sx += 92) {
    const px = sx + (scrollShift % 92);
    const py = yTop + 30 + ((Math.abs(sx) * 3) % 24);
    drawRoundedRectPath(ctx, px, py, 50, 12, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    drawRoundedRectPath(ctx, px + 4, py + 7, 42, 6, 3);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fill();
  }
  ctx.restore();

  // Back-row grass tufts (smaller, darker — behind feet)
  ctx.strokeStyle = '#2A5B40';
  ctx.lineWidth = 2;
  for (let gx = 8; gx < cw; gx += 38) {
    const bx = gx - camX * 22;
    const sway = Math.sin(clock * 3.1 + gx * 0.06) * 3;
    ctx.beginPath();
    ctx.moveTo(bx, yTop - 3);
    ctx.quadraticCurveTo(bx + sway, yTop - 11, bx + sway * 1.4, yTop - 17);
    ctx.stroke();
  }

  // Front-row grass tufts + tiny alpine wildflowers catching sunset glow
  ctx.strokeStyle = '#52A072';
  ctx.lineWidth = 2.6;
  for (let gx = 24; gx < cw; gx += 52) {
    const sway = Math.sin(clock * 3.8 + gx * 0.045) * 4.5;
    const bx = gx - camX * 48;
    ctx.beginPath();
    ctx.moveTo(bx, yTop + 4);
    ctx.quadraticCurveTo(bx + sway, yTop - 6, bx + sway * 1.4, yTop - 13);
    ctx.stroke();

    if (gx % 104 === 24) {
      ctx.fillStyle = gx % 208 === 24 ? '#F4A261' : '#FFF8E7';
      ctx.beginPath();
      ctx.arc(bx + sway * 1.4, yTop - 14, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Draws a faceted 3D boulder/rock obstacle with sunset top highlight, cool shadow facet,
 * and angled cast ground shadow.
 */
export function drawFacetedRock(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBottom: number,
  w: number,
  h: number
): void {
  ctx.save();
  // Cast ground shadow to bottom-right (sun from top-left)
  ctx.fillStyle = 'rgba(11, 31, 23, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.62, yBottom + 5, w * 0.72, 8, 0.08, 0, Math.PI * 2);
  ctx.fill();

  const lx = x;
  const rx = x + w;
  const ty = yBottom - h;

  // Main silhouette polygon
  ctx.beginPath();
  ctx.moveTo(lx - 4, yBottom + 2);
  ctx.lineTo(lx + w * 0.14, ty + h * 0.25);
  ctx.lineTo(lx + w * 0.48, ty);
  ctx.lineTo(rx - w * 0.12, ty + h * 0.22);
  ctx.lineTo(rx + 4, yBottom + 2);
  ctx.closePath();
  ctx.fillStyle = '#334155';
  ctx.fill();

  // Warm sunlit left facet
  ctx.beginPath();
  ctx.moveTo(lx - 4, yBottom + 2);
  ctx.lineTo(lx + w * 0.14, ty + h * 0.25);
  ctx.lineTo(lx + w * 0.48, ty);
  ctx.lineTo(lx + w * 0.44, yBottom + 2);
  ctx.closePath();
  ctx.fillStyle = '#64748B';
  ctx.fill();

  // Bright top rim facet
  ctx.beginPath();
  ctx.moveTo(lx + w * 0.14, ty + h * 0.25);
  ctx.lineTo(lx + w * 0.48, ty);
  ctx.lineTo(rx - w * 0.12, ty + h * 0.22);
  ctx.lineTo(lx + w * 0.46, ty + h * 0.36);
  ctx.closePath();
  ctx.fillStyle = '#94A3B8';
  ctx.fill();

  // Crisp highlight stroke
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(lx + w * 0.14, ty + h * 0.25);
  ctx.lineTo(lx + w * 0.48, ty);
  ctx.lineTo(rx - w * 0.12, ty + h * 0.22);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws fast-moving 3D foreground framing pines & corner rocks + subtle golden diorama vignette
 * so the player feels immersed inside a lush 3D Caucasus valley.
 */
export function drawForegroundDepthFrame(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  camX: number,
  clock: number
): void {
  const fgShift = -camX * 56;

  ctx.save();
  // Bottom-left 3D foreground pine cluster (moves faster than midground for strong parallax!)
  drawPineTree3D(
    ctx,
    18 + fgShift * 0.72,
    ch + 16,
    98,
    56,
    Math.sin(clock * 1.8) * 3.5,
    'rgba(32, 86, 58, 0.62)',
    'rgba(10, 32, 22, 0.76)',
    'rgba(48, 32, 24, 0.65)'
  );
  drawPineTree3D(
    ctx,
    56 + fgShift * 0.62,
    ch + 20,
    68,
    40,
    Math.sin(clock * 2.1 + 1.2) * 2.6,
    'rgba(38, 96, 66, 0.52)',
    'rgba(12, 36, 25, 0.68)',
    'rgba(48, 32, 24, 0.55)'
  );

  // Bottom-right 3D foreground pine cluster
  drawPineTree3D(
    ctx,
    cw - 18 + fgShift * 0.72,
    ch + 16,
    102,
    58,
    Math.sin(clock * 1.7 + 0.8) * 3.8,
    'rgba(32, 86, 58, 0.62)',
    'rgba(10, 32, 22, 0.76)',
    'rgba(48, 32, 24, 0.65)'
  );
  drawPineTree3D(
    ctx,
    cw - 58 + fgShift * 0.62,
    ch + 22,
    70,
    42,
    Math.sin(clock * 2.3 + 2.1) * 2.8,
    'rgba(38, 96, 66, 0.52)',
    'rgba(12, 36, 25, 0.68)',
    'rgba(48, 32, 24, 0.55)'
  );

  // Subtle warm-to-deep radial diorama vignette
  const vig = ctx.createRadialGradient(cw / 2, ch * 0.48, cw * 0.34, cw / 2, ch * 0.5, cw * 0.69);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(11, 29, 21, 0.3)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, cw, ch);

  // Very subtle upper glass specular sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, 62);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, cw, 62);

  ctx.restore();
}

/** Draws a 3D isometric-extruded crate/station card for Level 7 grant allocation. */
export function drawGrantStation3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sc: number,
  label: string,
  val: number,
  target: number,
  color: string,
  matched: boolean,
  clock: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  const w = 180;
  const h = 128;
  const depth = 14;
  const x0 = -w / 2;
  const y0 = -72;

  // Ground cast shadow under the floating 3D pedestal
  ctx.fillStyle = 'rgba(11, 31, 23, 0.28)';
  ctx.beginPath();
  ctx.ellipse(8, y0 + h + 28, 92, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing emerald victory aura when station hits exact target
  if (matched) {
    const pulse = 1 + Math.sin(clock * 6) * 0.03;
    ctx.save();
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = 'rgba(207, 251, 226, 0.9)';
    ctx.lineWidth = 6;
    drawRoundedRectPath(ctx, x0 - 6, y0 - 6, w + 12, h + depth + 12, 22);
    ctx.stroke();
    ctx.restore();
  }

  // Right/bottom extruded 3D side wall (gives real block thickness!)
  drawRoundedRectPath(ctx, x0 + 6, y0 + depth, w, h, 18);
  ctx.fillStyle = matched ? '#123124' : color;
  ctx.globalAlpha = 0.88;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Top bevel lid highlight
  drawRoundedRectPath(ctx, x0 + 2, y0 - 5, w - 4, 22, 12);
  ctx.fillStyle = matched ? '#E6FDF0' : 'rgba(255,255,255,0.92)';
  ctx.fill();

  // Front crisp card face
  const faceGrad = ctx.createLinearGradient(0, y0, 0, y0 + h);
  if (matched) {
    faceGrad.addColorStop(0, '#E3FCEF');
    faceGrad.addColorStop(1, '#B8F2D2');
  } else {
    faceGrad.addColorStop(0, '#FFFFFF');
    faceGrad.addColorStop(1, '#F1F3EF');
  }
  drawRoundedRectPath(ctx, x0, y0, w, h, 18);
  ctx.fillStyle = faceGrad;
  ctx.fill();
  ctx.strokeStyle = matched ? '#1B4332' : color;
  ctx.lineWidth = matched ? 4 : 3;
  ctx.stroke();

  // Subtle top glossy reflection
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  drawRoundedRectPath(ctx, x0 + 8, y0 + 5, w - 16, 18, 9);
  ctx.fill();

  // Labels & counters
  ctx.font = '700 16px "Red Hat Text", sans-serif';
  ctx.fillStyle = '#1F2937';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, -40);

  ctx.font = '700 21px "Source Code Pro", monospace';
  ctx.fillStyle = matched ? '#1B4332' : color;
  ctx.fillText(`${val.toLocaleString()} GEL`, 0, -7);

  // Recessed 3D progress slot
  drawRoundedRectPath(ctx, -70, 10, 140, 12, 6);
  ctx.fillStyle = '#D5DBD6';
  ctx.fill();
  const fpct = Math.min(1, val / target);
  if (fpct > 0) {
    const barGrad = ctx.createLinearGradient(-70, 10, -70 + Math.max(12, 140 * fpct), 22);
    barGrad.addColorStop(0, matched ? '#276749' : color);
    barGrad.addColorStop(1, matched ? '#1B4332' : '#1B4332');
    drawRoundedRectPath(ctx, -70, 11, Math.max(12, 140 * fpct), 10, 5);
    ctx.fillStyle = barGrad;
    ctx.fill();
  }

  ctx.font = '600 12px "Instrument Sans", sans-serif';
  ctx.fillStyle = '#454745';
  ctx.fillText(`მიზანი: ${target.toLocaleString()} · დააკლიკე`, 0, 39);

  ctx.restore();
}
