import { useEffect, useRef } from 'react';
import { GENE_BY_ID } from '../data/genes';
import type { GeneId } from '../types/game';

const LIT = `<path fill="#3d1270" d="M16 0l15 9v19L16 38 1 28V9z"/><path fill="#8f3fe6" d="M16 2l13 8v17L16 36 3 27V10z"/>
<path fill="#d59aff" d="M16 2L3 10l5 4 8-5z"/><path fill="#fadcff" d="M16 2l13 8-5 4-8-5z"/><path fill="#b566ff" d="M3 10l5 4v10l-5 3z"/><path fill="#7427c4" d="M29 10l-5 4v10l5 3z"/><path fill="#5f1ba8" d="M3 27l5-3 8 5v7zM29 27l-5-3-8 5v7z"/>
<path fill="#fff" d="M5 10h4v1H5zM6 11h2v1H6zM4 20h1v3H4z"/>`;
const DARK = `<path fill="#1f2224" d="M16 0l15 9v19L16 38 1 28V9z"/><path fill="#3a3e41" d="M16 2l13 8v17L16 36 3 27V10z"/><path fill="#4d5256" d="M16 2L3 10l5 4 8-5 8 5 5-4z"/><path fill="#2c3032" d="M3 27l5-3 8 5 8-5 5 3-13 9z"/>`;

/**
 * A dragon gene crystal. Drawn small and scaled up hard-edged so it reads as
 * pixel art. Without a gene it is an empty, unlit crystal.
 */
export function Gem({ gene, scale = 1 }: { gene?: GeneId; scale?: 1 | 2 }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = gene && GENE_BY_ID.get(gene);
    const symbol = g
      ? `<path transform="translate(-3 -1.5) scale(.38 .34)" fill="${g.hue}" stroke="#2a0a4d" stroke-width="7" paint-order="stroke" stroke-linejoin="round" fill-rule="evenodd" d="${g.glyph}"/>`
      : '';
    const img = new Image();
    img.onload = () => {
      const ctx = ref.current?.getContext('2d');
      ctx?.clearRect(0, 0, 32, 38);
      ctx?.drawImage(img, 0, 0, 32, 38);
    };
    img.src = `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="38" viewBox="0 0 32 38" shape-rendering="crispEdges">${g ? LIT + symbol : DARK}</svg>`,
    )}`;
    return () => {
      img.onload = null;
    };
  }, [gene]);
  return (
    <canvas
      ref={ref}
      width={32}
      height={38}
      aria-hidden="true"
      className={`pix max-w-full ${gene ? 'glow' : ''}`}
      style={{ width: 32 * scale, height: 'auto' }}
    />
  );
}
