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
  ryu: { file: 'images/ryu.png', width: 36, height: 46, alt: 'Ryu as a child', note: 'Portrait from the game menu' },
  rei: { file: 'images/rei.png', width: 36, height: 46, alt: 'Rei, with yellow hair and pointed ears', note: 'Portrait from the game menu' },
  teepo: { file: 'images/teepo.png', width: 36, height: 46, alt: 'Teepo, a small boy with purple hair', note: 'Portrait from the game menu' },
  'mine-breath': { file: 'images/mine-breath.jpg', width: 600, height: 450, alt: 'The young dragon breathing fire across the cavern at two miners', note: 'Game screenshot, Dauna Mine' },
  'mine-question': { file: 'images/mine-question.jpg', width: 600, height: 450, alt: 'A miner asking the dragon if it is really a dragon, with Yes and No as answers', note: 'Game screenshot, Dauna Mine' },
  'mine-foreman': { file: 'images/mine-foreman.jpg', width: 600, height: 450, alt: 'A huge horned foreman facing the dragon by the crane', note: 'Game screenshot, Dauna Mine' },
  'mine-train': { file: 'images/mine-train.jpg', width: 600, height: 450, alt: 'The dragon in a cage on a small steam train', note: 'Game screenshot, Dauna Mine' },
  'tree-house': { file: 'images/tree-house.jpg', width: 720, height: 370, alt: 'Teepo waiting at the table in the tree house, beside a lit fireplace', note: 'Game screenshot, Cedar Woods' },
  'woods-rei': { file: 'images/woods-rei.jpg', width: 720, height: 384, alt: 'Rei hiding behind bushes near a wild boar', note: 'Game screenshot, Cedar Woods' },
  'map-woods': { file: 'images/map-woods.jpg', width: 720, height: 384, alt: 'Ryu on the world map beside a dense forest, under a label reading Cedar Woods', note: 'Game screenshot, world map' },
  'bunyan-road': { file: 'images/bunyan-road.jpg', width: 720, height: 405, alt: 'Ryu sitting on a dirt road in front of Bunyan, a huge bearded man', note: 'Game screenshot, Yraall Road' },
  'bunyan-house': { file: 'images/bunyan-house.jpg', width: 720, height: 403, alt: 'Ryu, Rei and Teepo tied up outside a thatched cabin while Bunyan stands over them', note: "Game screenshot, Bunyan's house" },
} satisfies Record<string, AppImage>;

export const imageById = (id: string): AppImage | undefined => (IMAGES as Record<string, AppImage>)[id];
