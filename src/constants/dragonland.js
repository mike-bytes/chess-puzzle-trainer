export const DRAGONLAND_CHESS_PIECES = ['♟', '♞', '♝', '♜', '♛'];

export const DRAGONLAND_MARKER_POSITIONS = [
  { left: '8%', top: '29%' },
  { left: '15%', top: '40%' },
  { left: '25%', top: '45%' },
  { left: '33%', top: '49%' },
  { left: '40%', top: '42%' },
  { left: '51%', top: '30%' },
  { left: '64%', top: '33%' },
  { left: '74%', top: '40%' },
  { left: '85%', top: '38%' },
  { left: '89%', top: '57%' },
  { left: '84%', top: '69%' },
  { left: '74%', top: '70%' },
  { left: '63%', top: '72%' },
  { left: '52%', top: '69%' },
  { left: '39%', top: '69%' },
];

export const DRAGONLAND_SNOWFLAKES = Array.from({ length: 32 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  duration: `${18 + ((index * 5) % 15)}s`,
  delay: `-${(index * 7) % 25}s`,
  size: `${24 + ((index * 4) % 20)}px`,
  opacity: 0.3 + (index % 5) * 0.12,
  drift: `${((index % 5) - 2) * 50}px`,
}));

export const DRAGONLAND_MAP_IMAGES = {
  original: 'dragonland-map.webp',
  christmas: 'dragonland-christmas.webp',
};

export const DRAGONLAND_SCROLL_DURATION = 900;
