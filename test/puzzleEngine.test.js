import { test } from 'node:test';
import { strictEqual } from 'node:assert';
import { PuzzleEngine } from '../src/services/puzzleEngine.js';

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// Helper: run a test and capture assertion errors
async function runTest(fn) {
  try {
    await fn();
    return { passed: true, error: null };
  } catch (error) {
    return { passed: false, error };
  }
}

test('correct player move advances state', async () => {
  // Solution: 1. e4 e5 2. Nf3 (player moves: e2e4, g1f3)
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3']);

  const validation = engine.validateMove('e2e4');
  strictEqual(validation.accepted, true);

  const result = engine.applyPlayerMove('e2e4');
  strictEqual(result.accepted, true);

  const state = engine.state;
  strictEqual(state.solutionIndex, 1);
  strictEqual(state.progress.current, 1);
  strictEqual(state.progress.total, 2);
  strictEqual(state.completed, false);
  // FEN should reflect the position after 1. e4
  strictEqual(state.fen.split(' ')[1], 'b'); // black to move
});

test('incorrect but legal move is rejected without mutation', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3']);

  const before = engine.state.fen;

  // d2d4 is legal but not the expected solution move
  const validation = engine.validateMove('d2d4');
  strictEqual(validation.accepted, false);
  strictEqual(validation.reason, 'Incorrect move');
  strictEqual(validation.expected, 'e2e4');

  // State must be unchanged
  const after = engine.state;
  strictEqual(after.fen, before);
  strictEqual(after.solutionIndex, 0);
  strictEqual(after.progress.current, 0);

  // applyPlayerMove should also reject
  const result = engine.applyPlayerMove('d2d4');
  strictEqual(result.accepted, false);
  strictEqual(engine.state.fen, before);
});

test('illegal move is rejected without mutation', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3']);

  const before = engine.state.fen;

  // e2e5 is not a legal pawn move from e2
  const validation = engine.validateMove('e2e5');
  strictEqual(validation.accepted, false);
  strictEqual(validation.reason, 'Illegal move');

  // State must be unchanged
  const after = engine.state;
  strictEqual(after.fen, before);
  strictEqual(after.solutionIndex, 0);
  strictEqual(after.progress.current, 0);
});

test('progress tracking across multiple player moves', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3', 'b8c6']);

  // Initial state
  strictEqual(engine.state.progress.current, 0);
  strictEqual(engine.state.progress.total, 2);
  strictEqual(engine.state.completed, false);

  // After first player move (solutionIndex 0 -> 1)
  engine.applyPlayerMove('e2e4');
  strictEqual(engine.state.progress.current, 1);
  strictEqual(engine.state.solutionIndex, 1);

  // Simulate opponent's move (Stage 4.3 will do this automatically)
  // Apply e7e5 to the internal board, then advance index 1 -> 2
  engine.chess.move({ from: 'e7', to: 'e5' });
  engine.solutionIndex = 2;

  // After second player move (solutionIndex 2 -> 3)
  engine.applyPlayerMove('g1f3');
  strictEqual(engine.state.progress.current, 2);
  strictEqual(engine.state.solutionIndex, 3);
  strictEqual(engine.state.completed, true);
});

test('solution completion', async () => {
  // Single-move solution
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4']);

  strictEqual(engine.state.completed, false);
  strictEqual(engine.state.progress.total, 1);

  engine.applyPlayerMove('e2e4');
  strictEqual(engine.state.completed, true);
  strictEqual(engine.state.progress.current, 1);

  // Further moves should be rejected
  const result = engine.applyPlayerMove('d2d4');
  strictEqual(result.accepted, false);
  strictEqual(result.reason, 'Puzzle already completed');
});

test('empty solution', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, []);

  strictEqual(engine.state.progress.total, 0);
  strictEqual(engine.state.completed, false);
  strictEqual(engine.state.solutionIndex, 0);

  const result = engine.applyPlayerMove('e2e4');
  strictEqual(result.accepted, false);
  strictEqual(result.reason, 'No expected move at current solution index');
});

test('reset restores initial state', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3']);

  engine.applyPlayerMove('e2e4');
  strictEqual(engine.state.solutionIndex, 1);
  strictEqual(engine.state.progress.current, 1);

  engine.reset();
  strictEqual(engine.state.solutionIndex, 0);
  strictEqual(engine.state.progress.current, 0);
  strictEqual(engine.state.fen, INITIAL_FEN);
  strictEqual(engine.state.completed, false);
});

test('promotion UCI handling', async () => {
  // A position where promotion is the solution move
  // White pawn on a7 can promote to a8
  const promotionFen = '4k3/P7/8/8/8/8/8/K7 w - - 0 1';
  // a7a8q is a promotion to queen
  const engine = new PuzzleEngine(promotionFen, ['a7a8q']);

  const validation = engine.validateMove('a7a8q');
  strictEqual(validation.accepted, true);

  const result = engine.applyPlayerMove('a7a8q');
  strictEqual(result.accepted, true);
  strictEqual(engine.state.completed, true);
});

test('validateMove is non-mutating even for correct moves', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3']);

  const before = engine.state.fen;
  const beforeIndex = engine.state.solutionIndex;
  const beforeProgress = engine.state.progress.current;

  engine.validateMove('e2e4');

  const after = engine.state;
  strictEqual(after.fen, before);
  strictEqual(after.solutionIndex, beforeIndex);
  strictEqual(after.progress.current, beforeProgress);
});

test('applyOpponentMove plays the odd-index move without player progress', async () => {
  // Solution: 1. e4 e5 2. Nf3 (player: e2e4, g1f3; opponent: e7e5)
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3']);

  engine.applyPlayerMove('e2e4');
  strictEqual(engine.state.solutionIndex, 1);
  strictEqual(engine.state.progress.current, 1);

  const opponent = engine.applyOpponentMove();
  strictEqual(opponent.accepted, true);
  strictEqual(opponent.uci, 'e7e5');

  const state = engine.state;
  strictEqual(state.solutionIndex, 2);
  // Player progress must be unchanged by the opponent move.
  strictEqual(state.progress.current, 1);
  strictEqual(state.progress.total, 2);
  strictEqual(state.completed, false);
  // After 1...e5 it is White to move again.
  strictEqual(state.fen.split(' ')[1], 'w');
  strictEqual(opponent.fen, state.fen);
});

test('applyOpponentMove is rejected at the player turn without mutation', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e7e5', 'g1f3']);

  const before = engine.state.fen;
  const beforeIndex = engine.state.solutionIndex;

  // solutionIndex 0 is even -> a player move is expected, not an opponent move.
  const opponent = engine.applyOpponentMove();
  strictEqual(opponent.accepted, false);
  strictEqual(opponent.reason, 'Not opponent turn');

  const after = engine.state;
  strictEqual(after.fen, before);
  strictEqual(after.solutionIndex, beforeIndex);
  strictEqual(after.progress.current, 0);
});

test('applyOpponentMove is rejected once no reply remains', async () => {
  // Single-move solution: the player's only move leaves no opponent reply.
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4']);

  engine.applyPlayerMove('e2e4');
  strictEqual(engine.state.completed, true);

  const opponent = engine.applyOpponentMove();
  strictEqual(opponent.accepted, false);
  strictEqual(opponent.reason, 'No opponent move available');
  strictEqual(engine.state.solutionIndex, 1);
});

test('full alternation of player and opponent moves completes', async () => {
  const engine = new PuzzleEngine(INITIAL_FEN, [
    'e2e4',
    'e7e5',
    'g1f3',
    'b8c6',
  ]);

  strictEqual(engine.state.progress.total, 2);

  engine.applyPlayerMove('e2e4');
  strictEqual(engine.applyOpponentMove().accepted, true);
  strictEqual(engine.state.solutionIndex, 2);
  strictEqual(engine.state.progress.current, 1);

  engine.applyPlayerMove('g1f3');
  strictEqual(engine.applyOpponentMove().accepted, true);
  strictEqual(engine.state.solutionIndex, 4);
  strictEqual(engine.state.progress.current, 2);
  strictEqual(engine.state.completed, true);

  // Nothing further can be applied.
  strictEqual(engine.applyOpponentMove().accepted, false);
});

test('applyOpponentMove handles an opponent promotion', async () => {
  // Black to move (player is Black); White's reply promotes a7a8=Q.
  const promotionFen = '7k/P7/8/8/8/8/8/K7 b - - 0 1';
  const engine = new PuzzleEngine(promotionFen, ['h8g8', 'a7a8q']);

  const player = engine.applyPlayerMove('h8g8');
  strictEqual(player.accepted, true);
  strictEqual(engine.state.solutionIndex, 1);

  const opponent = engine.applyOpponentMove();
  strictEqual(opponent.accepted, true);
  strictEqual(opponent.uci, 'a7a8q');
  strictEqual(engine.state.solutionIndex, 2);
  // The promoted queen now sits on a8.
  strictEqual(opponent.fen.split(' ')[0].startsWith('Q'), true);
  strictEqual(engine.state.completed, true);
});

test('applyOpponentMove reports illegal opponent move without mutation', async () => {
  // Corrupt the opponent ply so it is illegal in the current position.
  const engine = new PuzzleEngine(INITIAL_FEN, ['e2e4', 'e2e4']);

  engine.applyPlayerMove('e2e4');
  const before = engine.state.fen;
  const beforeIndex = engine.state.solutionIndex;

  const opponent = engine.applyOpponentMove();
  strictEqual(opponent.accepted, false);
  strictEqual(opponent.reason, 'Illegal move');

  const after = engine.state;
  strictEqual(after.fen, before);
  strictEqual(after.solutionIndex, beforeIndex);
  strictEqual(after.progress.current, 1);
});
