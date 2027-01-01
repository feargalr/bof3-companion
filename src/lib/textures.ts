/** Draws the textures and the strips of sky once and hands them to CSS as custom properties. */
type Pixel = [number, number, number];

export function applyTextures(root: CSSStyleDeclaration = document.documentElement.style) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grid = Array.from({ length: 4096 }, rnd);

  // Smooth noise that repeats every n cells, so tiles join up.
  const noise = (x: number, y: number, n: number) => {
    const a = Math.floor(x);
    const b = Math.floor(y);
    const at = (i: number, j: number) => grid[(((j % n) + n) % n) * 61 + (((i % n) + n) % n)];
    const ease = (t: number) => t * t * (3 - 2 * t);
    const top = at(a, b) + (at(a + 1, b) - at(a, b)) * ease(x - a);
    const bottom = at(a, b + 1) + (at(a + 1, b + 1) - at(a, b + 1)) * ease(x - a);
    return top + (bottom - top) * ease(y - b);
  };

  const tile = (name: string, size: number, pixel: (x: number, y: number) => Pixel, height = size) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return; // plain colours show instead
    const data = ctx.createImageData(size, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < size; x++) data.data.set([...pixel(x, y), 255], (y * size + x) * 4);
    }
    ctx.putImageData(data, 0, 0);
    root.setProperty(name, `url(${canvas.toDataURL()})`);
  };

  tile('--slate', 64, (x, y) => {
    const n = noise(x / 4, y / 4, 16) * 16 + rnd() * 7 - 12;
    const hue = noise(x / 8 + 3, y / 8, 8) * 10 - 5;
    return [70 + n + hue * 0.4, 70 + n - hue * 0.6, 65 + n - hue];
  });
  const metal = (name: string, [r, g, b]: Pixel) =>
    tile(name, 64, (x, y) => {
      const n = noise(x / 8, y / 4, 8) * 18 + rnd() * 5 - 11;
      return [r + n, g + n, b + n];
    });
  metal('--metal', [150, 149, 109]);
  metal('--brass', [186, 150, 70]);
  tile('--wood', 128, (x, y) => {
    const plank = Math.floor(x / 32);
    const k = x % 32;
    const e = (y - (plank % 2 ? 100 : 96) + 128) % 128;
    if (k === 0) return [34, 20, 11];
    if (e === 0) return [30, 18, 10];
    const nailRow = e === 5 || e === 122;
    if (nailRow && (k === 6 || k === 25)) return [38, 24, 15];
    if (nailRow && (k === 7 || k === 26)) return [128, 102, 76];
    let n =
      noise(k / 2 + plank * 9, y / 16, 8) * 40 +
      noise(k * 1.3 + plank * 5, y / 8, 16) * 14 +
      rnd() * 6 -
      [30, 22, 33, 25][plank];
    if (k === 1) n += 14;
    if (k === 31 || e === 127) n -= 16;
    if (e === 1) n += 9;
    return [89 + n, 62 + n * 0.78, 38 + n * 0.62];
  });

  // Castle masonry: 32x16 blocks, each a slightly different shade.
  const stone = (name: string, [r, g, b]: Pixel, mortar: Pixel) =>
    tile(name, 128, (x, y) => {
      const row = Math.floor(y / 16);
      const across = (x + (row % 2) * 16 + (row % 3) * 4) % 128;
      const k = across % 32;
      const j = y % 16;
      if (!j || !k) return mortar;
      const block = (row * 7 + Math.floor(across / 32) * 13) % 61;
      let n = noise(x / 4, y / 4, 32) * 16 + rnd() * 7 - 12 + (grid[block * 9] - 0.5) * 16;
      if (j === 1 || k === 1) n += 13;
      if (j === 15 || k === 31) n -= 14;
      return [r + n, g + n, b + n];
    });
  stone('--stone', [112, 122, 140], [58, 64, 80]);
  stone('--stone-dusk', [80, 78, 106], [36, 34, 56]);

  // Decorative sky, 200x56. Not a picture of any real place.
  const fade = (stops: Pixel[], t: number): Pixel => {
    const at = Math.min(1, t) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(at));
    return stops[i].map((v, k) => v + (stops[i + 1][k] - v) * (at - i)) as Pixel;
  };
  // Twelve flat bands, dithered where they meet.
  const banded = (x: number, y: number, height: number) => Math.floor((y / height) * 12 + ((x + y) % 2) * 0.5) / 12;

  // Clouds are flat-bottomed heaps of circles: [x, y, size] each, then [x, y, radius] for the circles.
  const clouds = [[34, 40, 1], [104, 24, 0.6], [162, 50, 1.3]];
  const puffs = [[-15, -2, 4], [-9, -4, 6], [0, -7, 9], [9, -4, 7], [16, -2, 4]];
  const inCloud = (x: number, y: number) =>
    clouds.some(
      ([cx, cy, k]) => y <= cy && puffs.some(([px, py, r]) => (x - cx - px * k) ** 2 + ((y - cy - py * k) * 1.25) ** 2 < (r * k) ** 2),
    );
  tile(
    '--sky-day',
    200,
    (x, y) => {
      if (!inCloud(x, y)) return fade([[52, 120, 196], [84, 156, 218], [134, 196, 234], [196, 228, 244]], banded(x, y, 56));
      if (!inCloud(x - 1, y - 1) || !inCloud(x, y - 1)) return [255, 255, 255];
      if (!inCloud(x + 1, y + 3) || !inCloud(x, y + 2)) return [190, 216, 238];
      return [236, 244, 251];
    },
    56,
  );
  tile(
    '--sky-dusk',
    200,
    (x, y) => {
      if (y < 38) {
        if (y < 22 && grid[(x * 31 + y * 197) % 4096] > 0.992) return [255, 244, 220];
        return fade([[44, 38, 86], [92, 62, 120], [176, 98, 122], [238, 162, 118]], banded(x, y, 38));
      }
      const n = noise(x / 8, y / 2, 25);
      return n > 0.66 ? [236, 160, 126] : [62 + n * 20, 56 + n * 16, 104 + n * 20];
    },
    56,
  );
}
