export const LESSON_EXAMPLES = {
  'mate-in-1': {
    id: 'mate-in-1',
    title: 'Back-Rank Checkmate',
    description: 'Use the rook to deliver checkmate along the back rank.',
    startingFen: '6k1/5ppp/8/8/8/8/1PP2PPP/R5K1 w - - 0 1',
    moves: [
      {
        uci: 'a1a8',
        explanation:
          'Ra8# — the rook delivers checkmate. Black’s own pawns block the king’s escape squares.',
      },
    ],
    conclusion:
      'The back-rank weakness makes this simple rook checkmate possible.',
    source: 'Wangyi',
    sourceUrl:
      'https://chess.hksapientia.org/en/problems/basic-exercise-back-rank-mate/',
  },

  'hanging-pieces': {
    id: 'hanging-pieces-example',
    title: 'Finding a Hanging Piece',
    description: 'Use a forcing move to win an exposed piece.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/hanging-piece',
    startingFen: '6k1/p3r1bp/1p3p2/5N2/8/8/PP5P/3r1RK1 w - - 0 30',
    moves: [
      {
        uci: 'f5e7',
        explanation:
          'The knight captures the rook on e7 with check. Black must respond to the check.',
      },
      {
        uci: 'g8f7',
        explanation: 'The black king moves to f7 to escape check.',
      },
      {
        uci: 'f1d1',
        explanation:
          'White captures the other black rook on d1, winning additional material.',
      },
    ],
    conclusion:
      'A hanging piece is insufficiently protected. Look for forcing captures and checks that prevent the opponent from saving their material.',
  },

  forks: {
    id: 'forks-example',
    title: 'The Knight Fork',
    description: 'Attack two valuable pieces at once.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/fork',
    startingFen: '2r3k1/p5p1/2p3N1/2Pp4/1n4Pp/5P1P/1PP2B2/5K2 w - - 1 29',
    moves: [
      {
        uci: 'g6e7',
        explanation:
          'The knight jumps to e7 with check while attacking the black rook on c8.',
      },
      {
        uci: 'g8f7',
        explanation:
          'Black moves the king out of check, but cannot save the rook.',
      },
      {
        uci: 'e7c8',
        explanation: 'White captures the rook with the knight.',
      },
    ],
    conclusion:
      'A fork attacks two or more targets simultaneously. A check is especially powerful because the opponent must respond to the king threat.',
  },

  pins: {
    id: 'pins-example',
    title: 'The Absolute Pin',
    description: 'Use a bishop to pin a knight against the king.',
    source: 'Wangyi',
    sourceUrl:
      'https://chess.hksapientia.org/en/problems/bishop-pin-intermediate-1/',
    startingFen:
      'r1bqk2r/pppp1ppp/2n2n2/4p3/4P3/3B1N2/PPP2PPP/RNBQKBNR w KQkq - 0 1',
    moves: [
      {
        uci: 'd3b5',
        explanation:
          'The bishop moves to b5, pinning the knight on c6 against the black king on e8.',
      },
    ],
    conclusion:
      'An absolute pin prevents a piece from legally moving because doing so would expose its own king to check.',
  },

  skewers: {
    id: 'skewers-example',
    title: 'The Rook Skewer',
    description: 'Force a valuable piece to move and expose another.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/skewer',
    startingFen: '8/p2R4/1p1p4/2pPp2k/4Pp2/5P2/7r/5K2 w - - 0 42',
    moves: [
      {
        uci: 'd7h7',
        explanation: 'The rook moves to h7 and checks the black king on h5.',
      },
      {
        uci: 'h5g5',
        explanation:
          'The king moves out of check, exposing the black rook on h2.',
      },
      {
        uci: 'h7h2',
        explanation: 'White captures the exposed rook on h2.',
      },
    ],
    conclusion:
      'A skewer attacks a valuable piece first. When that piece moves out of danger, the piece behind it becomes vulnerable.',
  },

  'mate-in-2': {
    id: 'mate-in-2-example',
    title: 'The Queen Checkmate',
    description: 'Force checkmate with a sequence of two moves.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/mate-in-2',
    startingFen: '8/Q7/6p1/5p1k/4p1p1/5qP1/5P2/6K1 w - - 0 62',
    moves: [
      {
        uci: 'a7h7',
        explanation:
          'The queen moves to h7 and checks the black king along the h-file.',
      },
      {
        uci: 'h5g5',
        explanation: 'The king moves to g5 to escape the check.',
      },
      {
        uci: 'h7h4',
        explanation: 'The queen moves to h4 and delivers checkmate.',
      },
    ],
    conclusion:
      'A mate in two requires a first move, an opponent response, and a second move that delivers checkmate. Consider the opponent’s possible defences.',
  },

  'discovered-attacks': {
    id: 'discovered-attacks-example',
    title: 'The Discovered Attack',
    description: 'Reveal a rook attack while giving check.',
    source: 'Chessonomy',
    sourceUrl: 'https://www.chessonomy.com/puzzles/discovered-attacks',
    startingFen: 'r5k1/1p1r1pp1/p3pnp1/2qN4/8/1Q5P/PP3PP1/3RR1K1 w - - 2 35',
    moves: [
      {
        uci: 'd5f6',
        explanation:
          'The knight captures on f6 and gives check. By leaving d5, it also reveals the rook on d1 attacking the black rook on d7.',
      },
      {
        uci: 'g7f6',
        explanation:
          'Black captures the checking knight. However, the rook on d7 is still exposed to the white rook.',
      },
      {
        uci: 'd1d7',
        explanation:
          'White captures the exposed rook with Rxd7, winning material.',
      },
    ],
    conclusion:
      'A discovered attack happens when one piece moves out of the way and reveals an attack from another piece. Combining it with check can make the tactic especially powerful.',
  },

  'removing-the-defender': {
    id: 'removing-the-defender-example',
    title: 'Remove the Queen Defender',
    description: 'Exchange queens to expose an undefended bishop.',
    source: 'Lichess',
    sourceUrl: 'https://lichess.org/training/8PQWe',
    startingFen: '6k1/pp1q2p1/4n3/2BQ4/2P5/PP5P/6P1/7K b - - 0 39',
    moves: [
      {
        uci: 'd7d5',
        explanation:
          'Black captures White’s queen on d5. This forces the white pawn on c4 to recapture.',
      },
      {
        uci: 'c4d5',
        explanation:
          'White recaptures the queen, but the queen was also defending the bishop on c5. That protection is now gone.',
      },
      {
        uci: 'e6c5',
        explanation:
          'Black’s knight captures the undefended bishop on c5, winning material.',
      },
    ],
    conclusion:
      'Removing the defender means eliminating a piece that protects another target. Once the defender is gone, the target can be captured.',
  },

  deflection: {
    id: 'deflection-example',
    title: 'Deflect the King',
    description: 'Force the king away from its defensive duty.',
    source: 'Chess Moment',
    sourceUrl: 'https://www.chessmoment.com/',
    startingFen: '4r1k1/1p4p1/p1p1bp2/3p4/1R6/1P1P2P1/1PP2P1P/4RK2 b - - 3 27',
    moves: [
      {
        uci: 'e6h3',
        explanation:
          'Black moves the bishop to h3 and gives check. White must respond to the attack on the king.',
      },
      {
        uci: 'f1g1',
        explanation:
          'White moves the king to g1, leaving the rook on e1 without its king’s protection.',
      },
      {
        uci: 'e8e1',
        explanation: 'Black captures the rook with Rxe1, delivering checkmate.',
      },
    ],
    conclusion:
      'Deflection forces an enemy piece away from an important defensive responsibility. Here, the bishop’s check draws the king away and allows the rook to deliver checkmate.',
  },

  'trapped-pieces': {
    id: 'trapped-pieces-example',
    title: 'The Trapped Knight',
    description: 'Restrict a knight’s escape squares and capture it.',
    source: 'Lichess',
    sourceUrl: 'https://lichess.org/training/EyMgk',
    startingFen: '7n/7P/5K2/6p1/7k/8/8/8 w - - 4 54',
    moves: [
      {
        uci: 'f6g7',
        explanation:
          'White moves the king to g7, controlling important escape squares around the black knight on h8.',
      },
      {
        uci: 'g5g4',
        explanation:
          'Black advances the pawn, but the knight remains trapped in the corner.',
      },
      {
        uci: 'g7h8',
        explanation: 'White captures the trapped knight with Kxh8.',
      },
    ],
    conclusion:
      'A trapped piece has no safe escape squares. Restrict its movement first, then capture it when it cannot get away.',
  },

  'mate-in-3': {
    id: 'mate-in-3-example',
    title: 'The Back-Rank Combination',
    description: 'Calculate a forcing sequence that leads to checkmate.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/mate-in-3',
    startingFen: '6k1/5ppp/rq3bn1/8/B3Q3/7P/1P1r1PP1/1R2R1K1 w - - 7 30',
    moves: [
      {
        uci: 'e4e8',
        explanation:
          'The queen moves to e8 and gives check, forcing Black to block the attack.',
      },
      {
        uci: 'g6f8',
        explanation: 'Black moves the knight to f8 to block the check.',
      },
      {
        uci: 'e8f8',
        explanation: 'White captures the knight with check.',
      },
      {
        uci: 'g8f8',
        explanation: 'Black’s king captures the queen.',
      },
      {
        uci: 'e1e8',
        explanation: 'White delivers checkmate with the rook on e8.',
      },
    ],
    conclusion:
      'A mate in three requires calculating three of your moves while accounting for the opponent’s responses. Look for forcing checks and sacrifices that restrict the king.',
  },

  attraction: {
    id: 'attraction-example',
    title: 'Lure the King',
    description: 'Sacrifice a rook to draw the king into checkmate.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/attraction',
    startingFen: '6k1/p2q1p2/1p2p1pQ/4P3/1P6/P6R/5PPP/3r1BK1 b - - 4 30',
    moves: [
      {
        uci: 'd1f1',
        explanation:
          'Black sacrifices the rook on f1 with check. White can capture it, but doing so draws the king away from its original square.',
      },
      {
        uci: 'g1f1',
        explanation: 'White’s king captures the rook and is lured onto f1.',
      },
      {
        uci: 'd7d1',
        explanation: 'Black moves the queen to d1 and delivers checkmate.',
      },
    ],
    conclusion:
      'Attraction, also called a decoy, lures an enemy piece onto a vulnerable square. Here, the rook sacrifice draws the king into a mating position.',
  },

  clearance: {
    id: 'clearance-example',
    title: 'Clear the Queen’s Diagonal',
    description: 'Move a piece to open a decisive attacking line.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/clearance',
    startingFen:
      'r2q1rk1/1ppb1pp1/p2bpn1p/8/1n1PN3/3QPN2/PPB2PPP/R1B1K2R w KQ - 4 13',
    moves: [
      {
        uci: 'e4f6',
        explanation:
          'The knight captures on f6 with check. By leaving e4, it clears the diagonal between the queen on d3 and h7.',
      },
      {
        uci: 'g7f6',
        explanation: 'Black captures the checking knight with the pawn.',
      },
      {
        uci: 'd3h7',
        explanation:
          'White’s queen uses the newly cleared diagonal to deliver checkmate on h7.',
      },
    ],
    conclusion:
      'Clearance means moving a piece out of the way so another piece can use the square, file, rank, or diagonal it was blocking.',
  },

  interference: {
    id: 'interference-example',
    title: 'Interrupt the Defense',
    description:
      'Block the connection between an enemy defender and its target.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/interference',
    startingFen: '7k/pp1b1qp1/5r1p/4R3/1P1p4/8/P4PQ1/4R1K1 w - - 2 36',
    moves: [
      {
        uci: 'e5e7',
        explanation:
          'White moves the rook to e7. It gets between the black queen on f7 and the bishop on d7, interrupting the queen’s defense.',
      },
      {
        uci: 'f7g6',
        explanation:
          'Black moves the queen away, but the bishop on d7 is no longer protected by it.',
      },
      {
        uci: 'e7d7',
        explanation: 'White captures the undefended bishop with Rxd7.',
      },
    ],
    conclusion:
      'Interference breaks an enemy defensive connection by placing a piece between the defender and its target.',
  },

  'mixed-tactics': {
    id: 'mixed-tactics-example',
    title: 'A Combined Tactical Attack',
    description: 'Combine clearance and forcing moves to deliver checkmate.',
    source: 'MentoChess',
    sourceUrl: 'https://mentochess.com/chess-puzzles/mate-in-3',
    startingFen: '5rk1/1pp1Rr1p/5ppQ/3p1q2/p1nB4/2P5/PP3PPP/4R2K w - - 6 28',
    moves: [
      {
        uci: 'e7f7',
        explanation:
          'White’s rook captures the black rook on f7. This also clears the e-file for the other white rook.',
      },
      {
        uci: 'f8f7',
        explanation: 'Black’s remaining rook captures the white rook.',
      },
      {
        uci: 'e1e8',
        explanation: 'White uses the cleared e-file to give check.',
      },
      {
        uci: 'f7f8',
        explanation: 'Black moves the rook to f8 to block the check.',
      },
      {
        uci: 'h6f8',
        explanation: 'White’s queen captures the rook and delivers checkmate.',
      },
    ],
    conclusion:
      'This combination uses clearance to open an attacking line, followed by forcing checks and a final queen capture to deliver checkmate.',
  },
};

export default LESSON_EXAMPLES;
