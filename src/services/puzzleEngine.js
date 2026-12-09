import { Chess } from 'chess.js';

/**
 * Puzzle move validation engine.
 *
 * Independent of Vue and Chessground. Uses chess.js for move legality
 * and position tracking against a Lichess solution array.
 *
 * The solution array contains alternating player and opponent UCI moves in
 * format (e.g. ['e2e4', 'e7e5', 'g1f3', 'b8c6']). A single `solutionIndex`
 * advances by one after each successfully applied move. Player moves are at
 * even indices; opponent moves are at odd indices (handled by Stage 4.3).
 *
 * `progress.current` counts successfully applied player moves.
 * `progress.total` is derived from the player moves in the solution.
 */
export class PuzzleEngine {
  /**
   * @param {string} fen - Starting FEN for the puzzle
   * @param {string[]} solution - Alternating player/opponent UCI moves
   */
  constructor(fen, solution = []) {
    this.initialFen = fen;
    this.solution = solution;
    this.chess = new Chess(fen);
    this.solutionIndex = 0;
    this.playerMovesCount = 0;
  }

  /**
   * Read-only state snapshot.
   * @returns {Object} { fen, solutionIndex, progress, completed }
   */
  get state() {
    const totalPlayerMoves = Math.ceil(this.solution.length / 2);
    return {
      fen: this.chess.fen(),
      solutionIndex: this.solutionIndex,
      progress: {
        current: this.playerMovesCount,
        total: Math.ceil(this.solution.length / 2),
      },
      completed:
        this.solution.length > 0 && this.solutionIndex >= this.solution.length,
    };
  }

  /**
   * Non-mutating validation of a UCI move.
   *
   * @param {string} uci - UCI move string (e.g. 'e2e4' or 'e7e8q')
   * @returns {Object} { accepted: boolean, reason?: string, expected?: string, move?: Object }
   */
  validateMove(uci) {
    if (this.state.completed) {
      return { accepted: false, reason: 'Puzzle already completed' };
    }

    const expected = this.solution[this.solutionIndex];
    if (!expected) {
      return {
        accepted: false,
        reason: 'No expected move at current solution index',
      };
    }

    const promotion = uci.length === 5 ? uci[4] : undefined;
    let move;

    try {
      move = this.chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion,
      });
    } catch {
      return { accepted: false, reason: 'Illegal move' };
    }

    if (!move) {
      return { accepted: false, reason: 'Illegal move' };
    }

    // Check whether the attempted move produces immediate checkmate.
    const isCheckmate = this.chess.isCheckmate();

    // Keep validation non-mutating.
    this.chess.undo();

    // Any legal immediate checkmate is accepted.
    if (isCheckmate) {
      return { accepted: true, move, isCheckmate: true };
    }

    if (move.lan !== expected) {
      return {
        accepted: false,
        reason: 'Incorrect move',
        expected,
        attempted: move.lan,
      };
    }

    return { accepted: true, move, isCheckmate: false };
  }

  /**
   * Validate and apply a correct player move.
   *
   * @param {string} uci - UCI move string
   * @returns {Object} { accepted: boolean, reason?: string, move?: Object, fen?: string }
   */
  applyPlayerMove(uci) {
    const validation = this.validateMove(uci);
    if (!validation.accepted) {
      return validation;
    }

    const promotion = uci.length === 5 ? uci[4] : undefined;
    let move;

    try {
      move = this.chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion,
      });
    } catch {
      return { accepted: false, reason: 'Illegal move' };
    }

    if (!move) {
      return { accepted: false, reason: 'Illegal move' };
    }

    if (validation.isCheckmate) {
      // Checkmate completes the puzzle regardless of the remaining solution.
      this.solutionIndex = this.solution.length;
      this.playerMovesCount = Math.ceil(this.solution.length / 2);
    } else {
      this.solutionIndex += 1;
      this.playerMovesCount += 1;
    }

    return {
      accepted: true,
      move,
      fen: this.chess.fen(),
    };
  }

  /**
   * Apply the opponent's next solution move (odd solution index).
   *
   * Advances `solutionIndex` past the opponent ply without incrementing
   * `playerMovesCount`, so the player's progress is unaffected. Returns
   * `accepted: false` (without mutating state) when it is not the opponent's
   * turn or when no opponent move remains (including a trailing reply after
   * the player's final move, which is still played).
   *
   * @returns {Object} { accepted: boolean, reason?: string, uci?: string, move?: Object, fen?: string }
   */
  applyOpponentMove() {
    // Completion guard: reject moves after the entire solution is exhausted.
    if (this.state.completed) {
      return { accepted: false, reason: 'Puzzle already completed' };
    }

    // Player moves live at even indices; the opponent move is at the odd index.
    if (this.solutionIndex % 2 === 0) {
      return { accepted: false, reason: 'Not opponent turn' };
    }

    const uci = this.solution[this.solutionIndex];
    if (!uci) {
      return { accepted: false, reason: 'No opponent move available' };
    }

    const promotion = uci.length === 5 ? uci[4] : undefined;
    let move;

    try {
      move = this.chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion,
      });
    } catch {
      return { accepted: false, reason: 'Illegal move' };
    }

    if (!move) {
      return { accepted: false, reason: 'Illegal move' };
    }

    this.solutionIndex += 1;

    return {
      accepted: true,
      uci,
      move,
      fen: this.chess.fen(),
    };
  }

  /**
   * Restore a previously saved puzzle position and progress.
   *
   * @param {Object} snapshot
   * @param {string} snapshot.fen
   * @param {number} snapshot.solutionIndex
   * @param {number} snapshot.playerMovesCount
   */
  restore(snapshot) {
    if (
      !snapshot ||
      typeof snapshot.fen !== 'string' ||
      !Number.isInteger(snapshot.solutionIndex) ||
      snapshot.solutionIndex < 0 ||
      snapshot.solutionIndex > this.solution.length ||
      !Number.isInteger(snapshot.playerMovesCount) ||
      snapshot.playerMovesCount < 0 ||
      snapshot.playerMovesCount > Math.ceil(this.solution.length / 2)
    ) {
      throw new Error('Invalid puzzle engine snapshot');
    }

    // Validate the FEN before changing the current engine state.
    const restoredChess = new Chess(snapshot.fen);

    this.chess = restoredChess;
    this.solutionIndex = snapshot.solutionIndex;
    this.playerMovesCount = snapshot.playerMovesCount;

    return this.state;
  }

  /**
   * Restore the initial position and reset progress.
   */
  reset() {
    this.chess = new Chess(this.initialFen);
    this.solutionIndex = 0;
    this.playerMovesCount = 0;
  }
}
