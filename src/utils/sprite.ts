/**
 * Loads the uploaded hiker character JPEG and keys out the contiguous
 * white studio background using a fast border flood-fill so she blends
 * seamlessly onto the 2D mountain game canvas without a white box.
 */
function shouldUseAnonymousCors(src: string): boolean {
  if (typeof window === 'undefined') return false;
  if (!/^https?:\/\//i.test(src)) return false;
  try {
    return new URL(src).origin !== window.location.origin;
  } catch {
    return false;
  }
}

export function loadCutoutCharacter(src: string): Promise<HTMLCanvasElement | HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (shouldUseAnonymousCors(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const w = img.naturalWidth || 300;
        const h = img.naturalHeight || 400;
        // Scale down slightly for fast pixel processing & crisp canvas rendering
        const maxH = 360;
        const scale = h > maxH ? maxH / h : 1;
        const tw = Math.max(1, Math.round(w * scale));
        const th = Math.max(1, Math.round(h * scale));

        const off = document.createElement('canvas');
        off.width = tw;
        off.height = th;
        const ctx = off.getContext('2d');
        if (!ctx) {
          resolve(img);
          return;
        }
        ctx.drawImage(img, 0, 0, tw, th);
        const imgData = ctx.getImageData(0, 0, tw, th);
        const d = imgData.data;

        const isNearWhite = (idx: number) =>
          d[idx] > 235 && d[idx + 1] > 235 && d[idx + 2] > 235;

        const visited = new Uint8Array(tw * th);
        const queue: number[] = [];

        // Seed border pixels
        for (let x = 0; x < tw; x++) {
          const top = x;
          const bot = (th - 1) * tw + x;
          if (!visited[top] && isNearWhite(top * 4)) {
            visited[top] = 1;
            queue.push(top);
          }
          if (!visited[bot] && isNearWhite(bot * 4)) {
            visited[bot] = 1;
            queue.push(bot);
          }
        }
        for (let y = 0; y < th; y++) {
          const left = y * tw;
          const right = y * tw + (tw - 1);
          if (!visited[left] && isNearWhite(left * 4)) {
            visited[left] = 1;
            queue.push(left);
          }
          if (!visited[right] && isNearWhite(right * 4)) {
            visited[right] = 1;
            queue.push(right);
          }
        }

        // BFS flood-fill only background whites connected to edges
        let head = 0;
        while (head < queue.length) {
          const p = queue[head++];
          const pi = p * 4;
          d[pi + 3] = 0;

          const x = p % tw;
          const y = (p - x) / tw;
          if (x > 0 && !visited[p - 1] && isNearWhite((p - 1) * 4)) {
            visited[p - 1] = 1;
            queue.push(p - 1);
          }
          if (x < tw - 1 && !visited[p + 1] && isNearWhite((p + 1) * 4)) {
            visited[p + 1] = 1;
            queue.push(p + 1);
          }
          if (y > 0 && !visited[p - tw] && isNearWhite((p - tw) * 4)) {
            visited[p - tw] = 1;
            queue.push(p - tw);
          }
          if (y < th - 1 && !visited[p + tw] && isNearWhite((p + tw) * 4)) {
            visited[p + tw] = 1;
            queue.push(p + tw);
          }
        }

        ctx.putImageData(imgData, 0, 0);

        // Trim transparent padding for accurate hitboxes
        let minX = tw,
          minY = th,
          maxX = 0,
          maxY = 0;
        for (let y = 0; y < th; y++) {
          for (let x = 0; x < tw; x++) {
            if (d[(y * tw + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX > minX && maxY > minY) {
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;
          if (cw >= 10 && ch >= 10) {
            const cropped = document.createElement('canvas');
            cropped.width = cw;
            cropped.height = ch;
            const cctx = cropped.getContext('2d');
            if (cctx) {
              cctx.drawImage(off, minX, minY, cw, ch, 0, 0, cw, ch);
              resolve(cropped);
              return;
            }
          }
          resolve(img);
          return;
        }
        resolve(img);
      } catch {
        resolve(img);
      }
    };
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (shouldUseAnonymousCors(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}
