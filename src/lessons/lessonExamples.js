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
          'Ra8# — checkmate! Black’s own pawns have trapped the king.',
      },
    ],
    conclusion:
      'The back rank is vulnerable because the king has no escape squares. Look for this weakness in your own games.',
    source: 'Wangyi',
    sourceUrl:
      'https://chess.hksapientia.org/en/problems/basic-exercise-back-rank-mate/',
  },

  'hanging-pieces': {
    id: 'hanging-pieces-example',
    title: 'Capturing a Hanging Piece',
    description: 'Capture an undefended enemy piece to win material.',
    source: 'Wangyi Chess',
    sourceUrl:
      'https://chess.hksapientia.org/en/problems/hanging-piece-basic-1/',
    startingFen: '4k3/8/8/3r4/8/8/3Q4/4K3 w - - 0 1',
    moves: [
      {
        uci: 'd2d5',
        explanation:
          'Qxd5! Our queen captures the undefended rook. Black cannot take our queen in return.',
      },
    ],
    conclusion:
      'A hanging piece is not adequately defended. Always check whether you can capture it safely.',
  },

  forks: {
    id: 'forks-example',
    title: 'The Knight Fork',
    description: 'Attack two enemy pieces with one move.',
    startingFen: '7k/8/3r4/N7/8/8/1b6/4K3 w - - 0 1',
    moves: [
      {
        uci: 'a5c4',
        explanation:
          'Nc4! Our knight attacks the rook and bishop at the same time. Black cannot save both!',
      },
    ],
    conclusion:
      'A fork attacks two or more enemy pieces at once. Knights are especially good at this tactic.',
  },

  pins: {
    id: 'pins-example',
    title: 'The Absolute Pin',
    description:
      'Pin an enemy queen against its king and win it with a protected sacrifice.',
    source: 'Lichess puzzle database (via Paper Generals)',
    sourceUrl: 'https://lichess.org/training/gBgCl',
    startingFen: '8/8/4k3/8/4q3/6RP/5P2/6K1 w - - 0 1',
    moves: [
      {
        uci: 'g3e3',
        explanation:
          'Our rook moves to e3, pinning the queen against its king. If the queen captures our rook, our pawn recaptures it.',
      },
    ],
    conclusion:
      'A pinned piece cannot safely move if it exposes something more valuable. Check whether your attacking piece is protected.',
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
        explanation: 'Our rook moves to h7 and checks the king.',
      },
      {
        uci: 'h5g5',
        explanation: 'The king moves away, exposing the rook behind it on h2.',
      },
      {
        uci: 'h7h2',
        explanation:
          'Our rook captures the exposed rook on h2. The skewer wins material!',
      },
    ],
    conclusion:
      'A skewer attacks a valuable piece first. When it moves, the piece behind it becomes vulnerable.',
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
        explanation: 'Our queen moves to h7 and gives check.',
      },
      {
        uci: 'h5g5',
        explanation:
          'The king escapes to g5. Now we need one more move to finish the attack.',
      },
      {
        uci: 'h7h4',
        explanation: 'Qh4# — checkmate! Our queen finds the final square.',
      },
    ],
    conclusion:
      'A mate in two means planning your move, anticipating the reply, and finding checkmate on the next move. Always consider your opponent’s response.',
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
          'Our knight captures on f6 and gives check. Moving it also reveals our rook’s attack on the black rook on d7.',
      },
      {
        uci: 'g7f6',
        explanation:
          'Black captures our checking knight, but the rook on d7 is still exposed.',
      },
      {
        uci: 'd1d7',
        explanation:
          'Rxd7! Our rook captures the exposed rook and wins material.',
      },
    ],
    conclusion:
      'A discovered attack happens when one piece moves and reveals an attack from another. It is especially powerful when the moving piece gives check.',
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
          'Black captures our queen on d5, forcing the pawn on c4 to recapture.',
      },
      {
        uci: 'c4d5',
        explanation:
          'Our pawn takes the queen, but the bishop on c5 has now lost its defender.',
      },
      {
        uci: 'e6c5',
        explanation: 'Black’s knight captures the undefended bishop on c5.',
      },
    ],
    conclusion:
      'Removing the defender means taking away the piece protecting another target. Once the defender is gone, the target can be captured.',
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
          'Black moves the bishop to h3 with check. White must respond.',
      },
      {
        uci: 'f1g1',
        explanation:
          'White moves the king to g1, leaving the rook on e1 unprotected.',
      },
      {
        uci: 'e8e1',
        explanation: 'Black captures the rook with Rxe1# — checkmate!',
      },
    ],
    conclusion:
      'Deflection forces an enemy piece away from an important defensive job. Here, the bishop’s check draws the king away and allows the rook to deliver checkmate.',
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
          'Our king moves to g7, taking away important escape squares from the knight.',
      },
      {
        uci: 'g5g4',
        explanation:
          'Black advances the pawn, but the knight is still trapped in the corner.',
      },
      {
        uci: 'g7h8',
        explanation: 'Kxh8! Our king captures the trapped knight.',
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
          'Our queen moves to e8 with check, forcing Black to block.',
      },
      {
        uci: 'g6f8',
        explanation: 'Black blocks the check with the knight on f8.',
      },
      {
        uci: 'e8f8',
        explanation: 'Our queen captures the knight with check.',
      },
      {
        uci: 'g8f8',
        explanation:
          'Black’s king captures our queen. That is part of the plan!',
      },
      {
        uci: 'e1e8',
        explanation: 'Re8# — our rook delivers checkmate!',
      },
    ],
    conclusion:
      'A mate in three means calculating your moves while anticipating the opponent’s replies. Look for forcing checks and sacrifices that leave the king with fewer choices.',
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
          'Black sacrifices the rook on f1 with check. The king is being lured onto a dangerous square.',
      },
      {
        uci: 'g1f1',
        explanation: 'White’s king captures the rook and steps onto f1.',
      },
      {
        uci: 'd7d1',
        explanation: 'Black’s queen moves to d1 and delivers checkmate!',
      },
    ],
    conclusion:
      'Attraction, or a decoy, lures an enemy piece onto a vulnerable square. Always check whether a tempting capture is actually a trap.',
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
          'Our knight captures on f6 with check. Moving away clears the diagonal for our queen.',
      },
      {
        uci: 'g7f6',
        explanation:
          'Black captures our checking knight, but the diagonal remains open.',
      },
      {
        uci: 'd3h7',
        explanation:
          'Qh7# — our queen uses the open diagonal to deliver checkmate!',
      },
    ],
    conclusion:
      'Clearance means moving a piece out of the way so another piece can use the line it was blocking.',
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
          'Our rook moves to e7, between the black queen and bishop. The queen can no longer protect the bishop.',
      },
      {
        uci: 'f7g6',
        explanation:
          'Black moves the queen away, leaving the bishop undefended.',
      },
      {
        uci: 'e7d7',
        explanation: 'Rxd7! Our rook captures the undefended bishop.',
      },
    ],
    conclusion:
      'Interference breaks a defensive connection by placing a piece between the defender and its target.',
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
          'Our rook captures the black rook on f7, clearing the e-file for our other rook.',
      },
      {
        uci: 'f8f7',
        explanation:
          'Black’s remaining rook captures our rook. The e-file is now open.',
      },
      {
        uci: 'e1e8',
        explanation: 'Our rook uses the open e-file to give check.',
      },
      {
        uci: 'f7f8',
        explanation: 'Black blocks the check by moving the rook to f8.',
      },
      {
        uci: 'h6f8',
        explanation:
          'Qxf8# — our queen captures the rook and delivers checkmate!',
      },
    ],
    conclusion:
      'This combination uses clearance to open an attacking line, followed by a forcing check and a final queen capture. Each move prepares the next.',
  },
};

export default LESSON_EXAMPLES;
