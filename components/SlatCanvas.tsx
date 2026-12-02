'use client';

import React, { useEffect, useRef } from 'react';

const maskCache = new Map<string, HTMLCanvasElement>();

export interface SlatConfig {
  xSquares?: number;
  ySquares?: number;
  blackPoint?: number;
  whitePoint?: number;
  threshold?: number;
  gamma?: number;
  minSquareWidth?: number;
  maxSquareWidth?: number;
  bgOpacity?: number;
  fillOpacity?: number;
}

interface SlatImageCanvasProps {
  src?: string;
  mode?: 'image' | 'wordmark' | 'band';
  wordmarkText?: string;
  bgColor?: string;
  fillColor?: string;
  className?: string;
  config?: SlatConfig;
  animateIn?: boolean;
  animateOnView?: boolean;
  ambientShimmer?: boolean;
  cut?: number;
  cutWhite?: number;
  flipX?: boolean;
  invert?: boolean;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function createSeededRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildWordmarkTexture(
  text: string,
  cols: number,
  fontFamily: string
): HTMLCanvasElement {
  const W = 2400;
  const H = 440;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 250px ${fontFamily}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  const measured = ctx.measureText(text).width || W * 0.8;
  const scaleX = (W * 0.94) / measured;
  ctx.translate(W / 2, 325);
  ctx.scale(scaleX, 1.04);
  ctx.fillText(text, 0, 0);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, W, H);
  const data = imgData.data;
  const colW = W / cols;
  const rng = createSeededRng(7);

  for (let c = 0; c < cols; c++) {
    const xStart = Math.floor(c * colW);
    const xEnd = Math.floor((c + 1) * colW);
    const brightness = 0.7 + rng() * 0.2;

    let minY = H;
    let maxY = -1;
    const midX = Math.min(W - 1, Math.floor((xStart + xEnd) / 2));

    for (let y = 0; y < H; y++) {
      const idx = (y * W + midX) * 4;
      if (data[idx] > 40) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }

    // Apply brightness modulation inside glyph pixels
    for (let y = 0; y < H; y++) {
      for (let x = xStart; x < xEnd; x++) {
        const idx = (y * W + x) * 4;
        if (data[idx] > 20) {
          const val = Math.round(data[idx] * brightness);
          data[idx] = val;
          data[idx + 1] = val;
          data[idx + 2] = val;
        }
      }
    }

    // Add seeded top & bottom vertical drips
    if (maxY >= minY) {
      const topDrip = Math.floor(rng() * rng() * 58);
      const botDrip = Math.floor(rng() * rng() * 88);
      const stripeW = Math.max(2, Math.floor(colW * 0.34));
      const stripeStart = Math.floor((xStart + xEnd) / 2 - stripeW / 2);
      const stripeEnd = Math.min(W, stripeStart + stripeW);
      const dripVal = Math.round(255 * brightness);

      for (let y = Math.max(0, minY - topDrip); y < minY; y++) {
        for (let x = stripeStart; x < stripeEnd; x++) {
          const idx = (y * W + x) * 4;
          data[idx] = dripVal;
          data[idx + 1] = dripVal;
          data[idx + 2] = dripVal;
          data[idx + 3] = 255;
        }
      }

      for (let y = maxY + 1; y <= Math.min(H - 1, maxY + botDrip); y++) {
        for (let x = stripeStart; x < stripeEnd; x++) {
          const idx = (y * W + x) * 4;
          data[idx] = dripVal;
          data[idx + 1] = dripVal;
          data[idx + 2] = dripVal;
          data[idx + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return off;
}

function buildBandTexture(): HTMLCanvasElement {
  const W = 600;
  const H = 200;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const rng = createSeededRng(11);
  for (let i = 0; i < W; i++) {
    const lift = 0.5 + 0.3 * Math.sin((i / W) * 2.2 * Math.PI + 1.3) + rng() * 0.12;
    const stop = Math.max(0.12, Math.min(0.92, 0.6 - lift * 0.4));
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgb(4,4,4)');
    grad.addColorStop(stop, 'rgb(62,62,62)');
    grad.addColorStop(1, 'rgb(255,255,255)');
    ctx.fillStyle = grad;
    ctx.fillRect(i, 0, 1, H);
  }
  return off;
}

function downsampleAndBakeMask(
  source: HTMLImageElement | HTMLCanvasElement,
  cols: number,
  rows: number,
  cut: number,
  cutWhite: number,
  erodeEdges: boolean
): HTMLCanvasElement {
  const srcW = source instanceof HTMLImageElement ? source.naturalWidth || 600 : source.width;
  const srcH = source instanceof HTMLImageElement ? source.naturalHeight || 400 : source.height;
  const scaleW = Math.max(1, Math.min(6, Math.floor(srcW / Math.max(1, cols)) || 1));
  const scaleH = Math.max(1, Math.min(6, Math.floor(srcH / Math.max(1, rows)) || 1));
  const targetW = Math.max(1, cols * scaleW);
  const targetH = Math.max(1, rows * scaleH);

  let curCanvas = document.createElement('canvas');
  curCanvas.width = Math.max(1, srcW);
  curCanvas.height = Math.max(1, srcH);
  const curCtx = curCanvas.getContext('2d');
  if (!curCtx) return curCanvas;

  curCtx.clearRect(0, 0, curCanvas.width, curCanvas.height);
  curCtx.drawImage(source, 0, 0, curCanvas.width, curCanvas.height);

  while (curCanvas.width / 2 >= targetW && curCanvas.height / 2 >= targetH) {
    const nextW = Math.max(targetW, Math.floor(curCanvas.width / 2));
    const nextH = Math.max(targetH, Math.floor(curCanvas.height / 2));
    const nextCanvas = document.createElement('canvas');
    nextCanvas.width = nextW;
    nextCanvas.height = nextH;
    const nextCtx = nextCanvas.getContext('2d');
    if (!nextCtx) break;
    nextCtx.clearRect(0, 0, nextW, nextH);
    nextCtx.imageSmoothingEnabled = true;
    nextCtx.imageSmoothingQuality = 'high';
    nextCtx.drawImage(curCanvas, 0, 0, nextW, nextH);
    curCanvas = nextCanvas;
  }

  const hiCanvas = document.createElement('canvas');
  hiCanvas.width = targetW;
  hiCanvas.height = targetH;
  const hiCtx = hiCanvas.getContext('2d');
  if (!hiCtx) return hiCanvas;
  hiCtx.clearRect(0, 0, targetW, targetH);
  hiCtx.imageSmoothingEnabled = true;
  hiCtx.imageSmoothingQuality = 'high';
  hiCtx.drawImage(curCanvas, 0, 0, targetW, targetH);

  const srcData = hiCtx.getImageData(0, 0, targetW, targetH).data;
  const cut255 = cut * 255;
  const cutWhite255 = cutWhite * 255;

  const isPxVoid = (px: number, py: number) => {
    const x = Math.max(0, Math.min(targetW - 1, px));
    const y = Math.max(0, Math.min(targetH - 1, py));
    const idx = (y * targetW + x) * 4;
    const r = srcData[idx];
    const g = srcData[idx + 1];
    const b = srcData[idx + 2];
    const a = srcData[idx + 3];
    if (a < 15) return true;
    if (cut > 0 && r < cut255 && g < cut255 && b < cut255) return true;
    if (cutWhite < 1.0 && r > cutWhite255 && g > cutWhite255 && b > cutWhite255) return true;
    return false;
  };

  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = cols;
  gridCanvas.height = rows;
  const gridCtx = gridCanvas.getContext('2d');
  if (!gridCtx) return gridCanvas;
  const outImg = gridCtx.createImageData(cols, rows);
  const out = outImg.data;
  const sampleCount = scaleW * scaleH;

  for (let row = 0; row < rows; row++) {
    const y0 = row * scaleH;
    const sy = y0 + Math.floor(scaleH / 2);
    for (let col = 0; col < cols; col++) {
      const x0 = col * scaleW;
      const sx = x0 + Math.floor(scaleW / 2);
      const outIdx = (row * cols + col) * 4;

      const voidPixel = erodeEdges
        ? isPxVoid(sx, sy) ||
          isPxVoid(sx - 1, sy - 1) ||
          isPxVoid(sx, sy - 1) ||
          isPxVoid(sx + 1, sy - 1) ||
          isPxVoid(sx - 1, sy) ||
          isPxVoid(sx + 1, sy) ||
          isPxVoid(sx - 1, sy + 1) ||
          isPxVoid(sx, sy + 1) ||
          isPxVoid(sx + 1, sy + 1)
        : isPxVoid(sx, sy);

      if (voidPixel) {
        out[outIdx] = 0;
        out[outIdx + 1] = 0;
        out[outIdx + 2] = 0;
        out[outIdx + 3] = 0;
      } else {
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let sumA = 0;
        for (let dy = 0; dy < scaleH; dy++) {
          const rowOff = (y0 + dy) * targetW;
          for (let dx = 0; dx < scaleW; dx++) {
            const sIdx = (rowOff + x0 + dx) * 4;
            sumR += srcData[sIdx];
            sumG += srcData[sIdx + 1];
            sumB += srcData[sIdx + 2];
            sumA += srcData[sIdx + 3];
          }
        }
        out[outIdx] = Math.round(sumR / sampleCount);
        out[outIdx + 1] = Math.round(sumG / sampleCount);
        out[outIdx + 2] = Math.round(sumB / sampleCount);
        out[outIdx + 3] = Math.round(sumA / sampleCount);
      }
    }
  }

  gridCtx.putImageData(outImg, 0, 0);
  return gridCanvas;
}

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform sampler2D u_tex;
  uniform vec2 u_grid;
  uniform float u_blackPoint;
  uniform float u_whitePoint;
  uniform float u_threshold;
  uniform float u_gamma;
  uniform float u_minW;
  uniform float u_maxW;
  uniform float u_flipX;
  uniform vec3 u_bg;
  uniform float u_bgOpacity;
  uniform vec3 u_fill;
  uniform float u_fillOpacity;
  uniform float u_invert;
  uniform vec2 u_res;
  uniform float u_shimmerPhase;
  uniform float u_shimmerAmp;
  varying vec2 v_uv;

  void main() {
    vec2 lc = vec2(v_uv.x, 1.0 - v_uv.y);
    if (u_flipX > 0.5) {
      lc.x = 1.0 - lc.x;
    }

    // Determine the column index and column center in X
    float colIdx = floor(lc.x * u_grid.x);
    float colCenterX = (colIdx + 0.5) / u_grid.x;

    // Sample along the vertical column center in X, continuous in Y for silky smooth vertical staves
    vec2 samplePos = vec2(colCenterX, lc.y);
    vec4 center = texture2D(u_tex, samplePos);

    if (center.a < 0.04) {
      gl_FragColor = vec4(u_bg, u_bgOpacity);
      return;
    }

    vec3 rgb = u_gamma == 1.0 ? center.rgb : pow(max(center.rgb, vec3(0.0001)), vec3(u_gamma));
    float denom = max(abs(u_whitePoint - u_blackPoint), 0.001);
    float signDir = u_whitePoint >= u_blackPoint ? 1.0 : -1.0;
    vec3 leveled = clamp((rgb * 255.0 - u_blackPoint) / (denom * signDir), 0.0, 1.0);
    float br = ((leveled.r + leveled.g + leveled.b) / 3.0) * center.a;

    if (br > u_threshold / 255.0) {
      gl_FragColor = vec4(u_bg, u_bgOpacity);
      return;
    }

    float cellLocalX = fract(lc.x * u_grid.x);
    float tone = u_invert > 0.5 ? br : (1.0 - br);
    float wave = 0.0;
    if (u_shimmerAmp > 0.0) {
      wave = sin(lc.y * 9.0 + colCenterX * 4.5 - u_shimmerPhase) * u_shimmerAmp;
    }
    float lw = clamp(tone * (u_maxW - u_minW) + u_minW + wave, 0.0, 1.0);

    // Physical pixel size in normalized cell space (1 physical screen pixel = u_grid.x / u_res.x)
    float pxInCell = u_grid.x / max(u_res.x, 1.0);
    float halfW = lw * 0.5;
    float dist = abs(cellLocalX - 0.5);

    // Anti-alias transition width: exactly 0.5 - 1.0 screen pixel for clean, crisp edges on all screens
    float aa = max(0.004, pxInCell * 0.45);
    float shapeCov = 1.0 - smoothstep(max(0.0, halfW - aa), halfW + aa, dist);

    // Subpixel coverage attenuation: if a line is physically narrower than 1 display pixel,
    // fade its opacity instead of artificially clamping its width into a thick bar
    float subpxAtten = clamp(lw / max(pxInCell * 0.75, 0.0001), 0.0, 1.0);
    float cov = shapeCov * (lw < pxInCell * 0.75 ? subpxAtten : 1.0);

    if (u_bgOpacity < 0.01) {
      gl_FragColor = vec4(u_fill, u_fillOpacity * cov);
    } else {
      vec4 bgCol = vec4(u_bg, u_bgOpacity);
      vec4 fgCol = vec4(u_fill, u_fillOpacity);
      gl_FragColor = mix(bgCol, fgCol, cov);
    }
  }
`;

export function SlatCanvas({
  src,
  mode = 'image',
  wordmarkText = 'BARREL HOUSE',
  bgColor = '#0b0a09',
  fillColor = '#f4efe6',
  className = '',
  config,
  animateIn = false,
  animateOnView = false,
  ambientShimmer = false,
  cut = 0.025,
  cutWhite = 1.1,
  flipX = false,
  invert,
}: SlatImageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const xSquares = config?.xSquares ?? 140;
  const ySquares = config?.ySquares ?? 70;
  const targetBP = config?.blackPoint ?? 20;
  const targetWP = config?.whitePoint ?? 230;
  const thresh = config?.threshold ?? 255;
  const gamma = config?.gamma ?? 1;
  const minW = config?.minSquareWidth ?? -0.02;
  const maxW = config?.maxSquareWidth ?? 1.02;
  const bgOp = config?.bgOpacity ?? 1;
  const fillOp = config?.fillOpacity ?? 1;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let cleanupWebGL: (() => void) | null = null;
    let initialized = false;

    const initWebGL = () => {
      if (initialized || disposed) return;
      initialized = true;

      const gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
      });
      if (!gl || gl.isContextLost()) return;

      const dpr = typeof window !== 'undefined' ? Math.min(3, Math.max(1, window.devicePixelRatio || 1)) : 1;
      const initW = Math.max(1, Math.round((canvas.clientWidth || 300) * dpr));
      const initH = Math.max(1, Math.round((canvas.clientHeight || 150) * dpr));
      canvas.width = initW;
      canvas.height = initH;

      const compileShader = (type: number, source: string) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, source);
        gl.compileShader(sh);
        return sh;
      };

      const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vs || !fs) return;

      const prog = gl.createProgram();
      if (!prog) return;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );

      const aPos = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const uGrid = gl.getUniformLocation(prog, 'u_grid');
      const uBP = gl.getUniformLocation(prog, 'u_blackPoint');
      const uWP = gl.getUniformLocation(prog, 'u_whitePoint');
      const uThresh = gl.getUniformLocation(prog, 'u_threshold');
      const uGamma = gl.getUniformLocation(prog, 'u_gamma');
      const uMinW = gl.getUniformLocation(prog, 'u_minW');
      const uMaxW = gl.getUniformLocation(prog, 'u_maxW');
      const uFlipX = gl.getUniformLocation(prog, 'u_flipX');
      const uBg = gl.getUniformLocation(prog, 'u_bg');
      const uBgOp = gl.getUniformLocation(prog, 'u_bgOpacity');
      const uFill = gl.getUniformLocation(prog, 'u_fill');
      const uFillOp = gl.getUniformLocation(prog, 'u_fillOpacity');
      const uInvert = gl.getUniformLocation(prog, 'u_invert');
      const uRes = gl.getUniformLocation(prog, 'u_res');
      const uShimmerPhase = gl.getUniformLocation(prog, 'u_shimmerPhase');
      const uShimmerAmp = gl.getUniformLocation(prog, 'u_shimmerAmp');

      let ready = false;
      let inView = true;
      let hasRevealed = !animateOnView;
      let rafId = 0;
      let startTs = 0;
      const isWordmark = mode === 'wordmark';
      const erodeEdges = mode === 'image' && cutWhite <= 1.0;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const bgRgb = hexToRgbNorm(bgColor);
      const fillRgb = hexToRgbNorm(fillColor);

      const renderFrame = (ts: number) => {
        if (!ready || !inView) return;
        if (!startTs && hasRevealed) startTs = ts;

        const shouldAnimateReveal = (animateIn || animateOnView) && !reducedMotion;
        let currentBP = targetBP;
        let currentWP = targetWP;
        if (shouldAnimateReveal) {
          const elapsed = startTs ? Math.max(0, (ts - startTs - 120) / 1450) : 0;
          const t = Math.min(1, elapsed);
          const eased = 1 - Math.pow(1 - t, 3);
          if (isWordmark) {
            currentBP = 254.0 + (targetBP - 254.0) * eased;
          } else if (animateOnView) {
            currentBP = 250.0 + (targetBP - 250.0) * eased;
            currentWP = 255.0 + (targetWP - 255.0) * eased;
          } else {
            currentWP = 255.5 + (targetWP - 255.5) * eased;
          }
        }

        const shimmerOn = ambientShimmer && !reducedMotion;
        const shimmerPhase = shimmerOn ? ts * 0.0018 : 0;
        const shimmerAmp = shimmerOn ? 0.055 : 0;

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform2f(uGrid, xSquares, ySquares);
        gl.uniform1f(uBP, currentBP);
        gl.uniform1f(uWP, currentWP);
        gl.uniform1f(uThresh, thresh);
        gl.uniform1f(uGamma, gamma);
        gl.uniform1f(uMinW, minW);
        gl.uniform1f(uMaxW, maxW);
        gl.uniform1f(uFlipX, flipX ? 1 : 0);
        gl.uniform3f(uBg, bgRgb[0], bgRgb[1], bgRgb[2]);
        gl.uniform1f(uBgOp, bgOp);
        gl.uniform3f(uFill, fillRgb[0], fillRgb[1], fillRgb[2]);
        gl.uniform1f(uFillOp, fillOp);
        const shouldInvert = invert !== undefined ? invert : isWordmark;
        gl.uniform1f(uInvert, shouldInvert ? 1 : 0);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uShimmerPhase, shimmerPhase);
        gl.uniform1f(uShimmerAmp, shimmerAmp);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        const revealRunning = shouldAnimateReveal && (!startTs || ts - startTs < 1750);
        if (inView && (revealRunning || shimmerOn)) {
          rafId = requestAnimationFrame(renderFrame);
        }
      };

      const uploadSource = (source: HTMLImageElement | HTMLCanvasElement, cacheKey?: string) => {
        let avg = cacheKey ? maskCache.get(cacheKey) : undefined;
        if (!avg) {
          avg = downsampleAndBakeMask(
            source,
            xSquares,
            ySquares,
            cut,
            cutWhite,
            erodeEdges
          );
          if (cacheKey) {
            maskCache.set(cacheKey, avg);
          }
        }
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, avg);
        ready = true;
        renderFrame(performance.now());
      };

      const resizeObserver = new ResizeObserver((entries) => {
        const curDpr = typeof window !== 'undefined' ? Math.min(3, Math.max(1, window.devicePixelRatio || 1)) : 1;
        for (const entry of entries) {
          const w = Math.max(1, Math.round(entry.contentRect.width * curDpr));
          const h = Math.max(1, Math.round(entry.contentRect.height * curDpr));
          if (Math.abs(canvas.width - w) > 2 || Math.abs(canvas.height - h) > 2) {
            canvas.width = w;
            canvas.height = h;
            renderFrame(performance.now());
          }
        }
      });
      resizeObserver.observe(canvas);

      const activeObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true;
          inView = visible;
          if (visible) {
            if (!hasRevealed) {
              hasRevealed = true;
              startTs = performance.now();
            }
            if (ready) {
              cancelAnimationFrame(rafId);
              renderFrame(performance.now());
            }
          } else {
            cancelAnimationFrame(rafId);
          }
        },
        { rootMargin: animateOnView ? '0px 0px -8% 0px' : '20% 0px 20% 0px' }
      );
      activeObserver.observe(canvas);

      if (mode === 'wordmark') {
        const resolvedFontFamily =
          getComputedStyle(document.body).fontFamily || 'Montserrat, Arial, sans-serif';
        Promise.all([
          document.fonts.ready,
          document.fonts.load(`700 100px ${resolvedFontFamily}`).catch(() => []),
        ])
          .catch(() => {})
          .finally(() => {
            if (disposed) return;
            const fontToUse =
              getComputedStyle(document.body).fontFamily || resolvedFontFamily;
            const cacheKey = `wordmark:${wordmarkText}:${xSquares}:${ySquares}`;
            const cached = maskCache.get(cacheKey);
            if (cached) {
              uploadSource(cached, cacheKey);
            } else {
              const texCanvas = buildWordmarkTexture(wordmarkText, xSquares, fontToUse);
              uploadSource(texCanvas, cacheKey);
            }
          });
      } else if (mode === 'band') {
        const cacheKey = `band:${xSquares}:${ySquares}`;
        const cached = maskCache.get(cacheKey);
        if (cached) {
          uploadSource(cached, cacheKey);
        } else {
          const texCanvas = buildBandTexture();
          uploadSource(texCanvas, cacheKey);
        }
      } else if (src) {
        const cacheKey = `img:${src}:${xSquares}:${ySquares}:${cut}:${cutWhite}:${erodeEdges}`;
        const cached = maskCache.get(cacheKey);
        if (cached) {
          uploadSource(cached, cacheKey);
        } else {
          const img = new window.Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            if (!disposed) uploadSource(img, cacheKey);
          };
          img.src = src;
        }
      }

      cleanupWebGL = () => {
        cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        activeObserver.disconnect();
        if (tex) gl.deleteTexture(tex);
        if (buf) gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      };
    };

    // Defer WebGL setup until canvas is near the viewport
    const bootObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          bootObserver.disconnect();
          initWebGL();
        }
      },
      { rootMargin: '300px 0px 300px 0px' }
    );
    bootObserver.observe(canvas);

    return () => {
      disposed = true;
      bootObserver.disconnect();
      if (cleanupWebGL) cleanupWebGL();
    };
  }, [
    src,
    mode,
    wordmarkText,
    bgColor,
    fillColor,
    animateIn,
    animateOnView,
    ambientShimmer,
    cut,
    cutWhite,
    flipX,
    invert,
    xSquares,
    ySquares,
    targetBP,
    targetWP,
    thresh,
    gamma,
    minW,
    maxW,
    bgOp,
    fillOp,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
    />
  );
}
