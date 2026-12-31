/**
 * Every picture the app shows. Only confirmed official art or screenshots
 * belong here: if a place or character has none, the UI shows no picture.
 */
export interface AppImage {
  file: string;
  alt: string;
  width: number;
  height: number;
  note: string;
}

export const IMAGES = {
  world: { file: 'images/world.jpg', width: 760, height: 400, alt: 'Painting of a green coast and wide sea under a vast floating structure', note: 'Official painting' },
  'mine-chrysm': { file: 'images/mine-chrysm.jpg', width: 595, height: 278, alt: 'Two miners beside a huge violet chrysm crystal with a small dragon sealed inside', note: 'Game screenshot, Dauna Mine' },
  fishing: { file: 'images/fishing.jpg', width: 720, height: 548, alt: 'Ryu hauling on a fishing rod as a grinning Manillo surfaces', note: 'Official artwork' },
  ryu: { file: 'images/ryu.png', width: 192, height: 192, alt: 'Ryu as a child', note: 'Official artwork, cropped' },
} satisfies Record<string, AppImage>;

export const imageById = (id: string): AppImage | undefined => (IMAGES as Record<string, AppImage>)[id];
