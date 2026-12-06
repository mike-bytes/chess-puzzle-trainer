export const LESSON_CONFIG = {
  puzzlesToComplete: 10,
  ratingAdjustment: {
    correct: 15,
    incorrect: -25,
  },
};

const LESSON_THEMES = [
  'mateIn1',
  'hangingPiece',
  'fork',
  'pin',
  'skewer',
  'mateIn2',
  'discoveredAttack',
  'capturingDefender',
  'deflection',
  'trappedPiece',
  'mateIn3',
  'attraction',
  'clearance',
  'interference',
];

const lessons = [
  {
    id: 'checkmate-in-1',
    title: 'Checkmate in 1',
    description:
      'Learn to recognize opportunities to deliver checkmate in a single move.',
    explanation:
      'Checkmate occurs when the opponent’s king is in check and has no legal way to escape.',
    example: null,
    theme: 'mateIn1',
    order: 1,
    startingRating: 800,
    ratingMin: 400,
    ratingMax: 1600,
  },
  {
    id: 'hanging-pieces',
    title: 'Hanging Pieces',
    description:
      'Learn to identify undefended enemy pieces that can be captured.',
    explanation:
      'A hanging piece is an undefended piece that can be captured without sufficient compensation.',
    example: null,
    theme: 'hangingPiece',
    order: 2,
    startingRating: 850,
    ratingMin: 400,
    ratingMax: 1800,
  },
  {
    id: 'forks',
    title: 'Forks',
    description: 'Learn how to attack multiple enemy pieces simultaneously.',
    explanation:
      'A fork occurs when one piece attacks two or more enemy pieces at the same time, often forcing the opponent to lose material.',
    example: null,
    theme: 'fork',
    order: 3,
    startingRating: 850,
    ratingMin: 400,
    ratingMax: 1900,
  },
  {
    id: 'pins',
    title: 'Pins',
    description:
      'Learn how to restrict enemy pieces by pinning them to more valuable pieces.',
    explanation:
      'A pin occurs when a piece cannot safely move because doing so would expose a more valuable piece behind it.',
    example: null,
    theme: 'pin',
    order: 4,
    startingRating: 1000,
    ratingMin: 400,
    ratingMax: 2100,
  },
  {
    id: 'skewers',
    title: 'Skewers',
    description:
      'Learn to attack a valuable piece and capture another piece behind it.',
    explanation:
      'A skewer attacks a valuable piece first. When that piece moves out of danger, a less valuable piece behind it becomes vulnerable.',
    example: null,
    theme: 'skewer',
    order: 5,
    startingRating: 850,
    ratingMin: 400,
    ratingMax: 1900,
  },
  {
    id: 'checkmate-in-2',
    title: 'Checkmate in 2',
    description:
      'Learn to calculate a sequence that forces checkmate on the second move.',
    explanation:
      'You must find a first move that forces the opponent into a position where you can deliver checkmate on your next move.',
    example: null,
    theme: 'mateIn2',
    order: 6,
    startingRating: 950,
    ratingMin: 400,
    ratingMax: 2200,
  },
  {
    id: 'discovered-attacks',
    title: 'Discovered Attacks',
    description: 'Learn to uncover attacks by moving a piece out of the way.',
    explanation:
      'A discovered attack happens when one piece moves away and reveals an attack from another piece behind it.',
    example: null,
    theme: 'discoveredAttack',
    order: 7,
    startingRating: 1000,
    ratingMin: 400,
    ratingMax: 2200,
  },
  {
    id: 'removing-the-defender',
    title: 'Removing the Defender',
    description:
      'Learn to capture or eliminate a piece protecting an important target.',
    explanation:
      'Removing the defender means eliminating a piece that protects another piece or important square, making the target vulnerable.',
    example: null,
    theme: 'capturingDefender',
    order: 8,
    startingRating: 1100,
    ratingMin: 400,
    ratingMax: 2300,
  },
  {
    id: 'deflection',
    title: 'Deflection',
    description:
      'Learn to lure an enemy piece away from its defensive responsibility.',
    explanation:
      'A deflection forces an enemy piece away from a square or piece it is protecting, creating a tactical opportunity.',
    example: null,
    theme: 'deflection',
    order: 9,
    startingRating: 1100,
    ratingMin: 400,
    ratingMax: 2300,
  },
  {
    id: 'trapped-pieces',
    title: 'Trapped Pieces',
    description:
      'Learn to recognize enemy pieces that have no safe escape squares.',
    explanation:
      'A trapped piece has no safe squares to move to and can often be captured.',
    example: null,
    theme: 'trappedPiece',
    order: 10,
    startingRating: 1200,
    ratingMin: 400,
    ratingMax: 2400,
  },
  {
    id: 'checkmate-in-3',
    title: 'Checkmate in 3',
    description: 'Learn to calculate longer forced checkmate sequences.',
    explanation:
      'You must calculate a sequence of moves that forces the opponent into checkmate after three moves by your side.',
    example: null,
    theme: 'mateIn3',
    order: 11,
    startingRating: 1150,
    ratingMin: 400,
    ratingMax: 2400,
  },
  {
    id: 'attraction',
    title: 'Attraction',
    description: 'Learn to lure an enemy piece onto a vulnerable square.',
    explanation:
      'Attraction encourages an opponent’s piece to move to a square where it becomes vulnerable to an attack or combination.',
    example: null,
    theme: 'attraction',
    order: 12,
    startingRating: 1300,
    ratingMin: 400,
    ratingMax: 2500,
  },
  {
    id: 'clearance',
    title: 'Clearance',
    description:
      'Learn to create tactical opportunities by clearing a square, file, or diagonal.',
    explanation:
      'A clearance move vacates a square or line so another piece can use it to attack or deliver checkmate.',
    example: null,
    theme: 'clearance',
    order: 13,
    startingRating: 1400,
    ratingMin: 400,
    ratingMax: 2600,
  },
  {
    id: 'interference',
    title: 'Interference',
    description: 'Learn to disrupt the coordination between enemy pieces.',
    explanation:
      'Interference occurs when a piece is placed between two enemy pieces, disrupting their ability to defend or support each other.',
    example: null,
    theme: 'interference',
    order: 14,
    startingRating: 1350,
    ratingMin: 400,
    ratingMax: 2500,
  },
  {
    id: 'mixed-tactics',
    title: 'Mixed Tactics',
    description:
      'Combine everything you have learned to solve puzzles involving different tactical themes.',
    explanation:
      'Mixed tactics challenge you to identify the right tactical idea without being told which theme to look for.',
    example: null,
    theme: [...LESSON_THEMES],
    order: 15,
    startingRating: 1100,
    ratingMin: 400,
    ratingMax: 2600,
  },
];

export { LESSON_THEMES };
export default lessons;
