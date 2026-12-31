/** Draws the slate, metal and wood textures once and hands them to CSS as custom properties. */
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

  const tile = (name: string, size: number, pixel: (x: number, y: number) => Pixel) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return; // plain colours show instead
    const data = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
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
  tile('--metal', 64, (x, y) => {
    const n = noise(x / 8, y / 4, 8) * 18 + rnd() * 5 - 11;
    return [150 + n, 149 + n, 109 + n];
  });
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
}
