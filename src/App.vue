<template>
  <div class="app">
    <h1>Chess Puzzle Trainer</h1>

    <div v-if="loading" class="loading">
      <p>Loading puzzle&#8230;</p>
    </div>

    <div v-else-if="error" class="error">
      <p class="error-message">{{ error }}</p>
      <button class="button" @click="fetchPuzzle">Try again</button>
    </div>

    <div v-else-if="puzzle" class="puzzle">
      <ChessBoard
        ref="chessBoardRef"
        :starting-fen="boardFen"
        :orientation="orientation"
        @fen-changed="onFenChanged"
        @move-made="handleMoveMade"
        @opponent-move-failed="handleOpponentMoveFailed"
      />

      <p class="turn-instruction">{{ turnInstruction }}</p>

      <div v-if="moveFeedback" class="move-feedback" :class="`feedback-${moveFeedback.type}`">
        {{ moveFeedback.message }}
      </div>

      <div class="puzzle-details">
        <p class="puzzle-rating">&#9733; Rating: {{ puzzle.rating }}</p>
        <p class="puzzle-themes">
          Themes: {{ puzzle.themes.map(formatTheme).join(', ') }}
        </p>
        <p v-if="puzzleProgress" class="puzzle-progress">
          Move {{ puzzleProgress.current }} of {{ puzzleProgress.total }}
        </p>
      </div>

      <button class="button" @click="fetchPuzzle">Load another puzzle</button>
    </div>

    <div v-else class="empty">
      <button class="button" @click="fetchPuzzle">Load puzzle</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import ChessBoard from './ChessBoard.vue';
import { getNextPuzzle } from './services/puzzleService';
import { PuzzleEngine } from './services/puzzleEngine';

const puzzle = ref(null);
const loading = ref(false);
const error = ref(null);
const boardFen = ref(null);
const currentFen = ref(null);
const chessBoardRef = ref(null);
const engine = ref(null);
const moveFeedback = ref(null);
const puzzleSolvingSide = ref(null);

/**
 * Board orientation follows the side to move in the puzzle position.
 * 'w' -> white at the bottom, 'b' -> black at the bottom.
 */
const orientation = computed(() => {
  if (!puzzle.value) {
    return 'white';
  }
  const sideToMove = puzzle.value.fen.split(' ')[1];
  return sideToMove === 'w' ? 'white' : 'black';
});

/**
 * Player turn instruction derived from the original puzzle-solving side.
 * 'w' -> White to play, 'b' -> Black to play.
 * Remains constant throughout the puzzle, regardless of the live position.
 */
const turnInstruction = computed(() => {
  if (!puzzleSolvingSide.value) return '';
  if (engine.value && engine.value.state.completed) {
    return 'Puzzle solved!';
  }
  return puzzleSolvingSide.value === 'w'
    ? 'White to play — find the best move'
    : 'Black to play — find the best move';
});

/**
 * Puzzle progress derived from the engine state.
 */
const puzzleProgress = computed(() => {
  if (!engine.value) return null;
  return engine.value.state.progress;
});

async function fetchPuzzle() {
  loading.value = true;
  error.value = null;
  moveFeedback.value = null;

  try {
    const nextPuzzle = await getNextPuzzle();
    puzzle.value = nextPuzzle;
    boardFen.value = nextPuzzle.fen;
    currentFen.value = nextPuzzle.fen;
    puzzleSolvingSide.value = nextPuzzle.fen.split(' ')[1];
    engine.value = new PuzzleEngine(nextPuzzle.fen, nextPuzzle.solution);
  } catch (err) {
    error.value =
      err.message || 'Failed to load puzzle from Lichess. Please try again.';
  } finally {
    loading.value = false;
  }
}

/**
 * Handle a move made on the board.
 * ChessBoard applies legal moves before emitting, so an incorrect but legal
 * puzzle move must be reverted here.
 */
function handleMoveMade(moveData) {
  if (!engine.value) return;

  const result = engine.value.applyPlayerMove(moveData.uci);

  if (result.accepted) {
    moveFeedback.value = {
      type: 'correct',
      message: 'Correct move!',
    };
    // Do NOT touch boardFen here: changing the starting-fen prop would fire
    // ChessBoard's watcher and re-enable the opponent's pieces. The board is
    // already at the correct position (it applied the move before emitting),
    // and reverts use ChessBoard's internal revertFen, not boardFen.
    currentFen.value = engine.value.state.fen;

    // Automatically play the opponent's reply, then let the player continue.
    const opponent = engine.value.applyOpponentMove();
    if (opponent.accepted) {
      // Keep input locked after the final reply if the puzzle is now solved.
      const keepLocked = engine.value.state.completed;
      chessBoardRef.value?.playOpponentMove(opponent.uci, !keepLocked);
    } else {
      // No opponent reply remains (solution exhausted): lock the board.
      chessBoardRef.value?.lockInput();
    }
    // Keep the live FEN in sync with the engine's committed position.
    currentFen.value = engine.value.state.fen;
  } else {
    moveFeedback.value = {
      type: 'incorrect',
      message:
        result.reason === 'Illegal move' ? 'Illegal move.' : 'Incorrect move.',
    };
    // Do not remount the board: keep the incorrect position visible, then
    // let ChessBoard animate the piece back to its original square so the
    // player can try again. A rejected move does not mutate the engine, so
    // boardFen stays in sync with the puzzle engine without remounting.
    // Removed boardFen update: it was previously intended to keep the starting-FEN
    // prop in sync, but it can trigger the startingFen watcher which races with
    // rejectIncorrectMove() and disrupts the forward animation. The engine state
    // is already captured via revertFen in ChessBoard.vue events.move callback.
    currentFen.value = engine.value.state.fen;
    chessBoardRef.value?.rejectIncorrectMove();
  }
}

function onFenChanged(fen) {
  currentFen.value = fen;
}

/**
 * Recover from an unexpected opponent-move failure.
 * The engine has already advanced past the opponent ply, but the board could
 * not reproduce the move, leaving the two out of sync. Resync the board to the
 * engine's committed position (via the starting-fen watcher) and surface the
 * problem instead of silently continuing from an inconsistent position.
 */
function handleOpponentMoveFailed() {
  moveFeedback.value = {
    type: 'incorrect',
    message: 'Opponent move could not be played. Please reload the puzzle.',
  };
  if (engine.value) {
    boardFen.value = engine.value.state.fen;
    currentFen.value = engine.value.state.fen;
  }
}

/**
 * Convert a camelCase Lichess theme identifier into a readable label.
 * Inserts a space before each uppercase letter, then capitalizes the
 * first letter of every word. Unknown/future identifiers are handled
 * gracefully by applying the same transformation.
 *
 * @param {string} theme - camelCase theme identifier (e.g. 'veryLong', 'endgame')
 * @returns {string} readable label (e.g. 'Very Long', 'Endgame')
 */
function formatTheme(theme) {
  if (typeof theme !== 'string' || theme.length === 0) {
    return theme;
  }
  return theme
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

fetchPuzzle();
</script>

<style scoped>
.app {
  font-family: Arial, sans-serif;
  text-align: center;
  padding: 20px;
  max-width: 520px;
  margin: 0 auto;
}

.loading {
  margin-top: 40px;
  color: #555;
}

.error {
  margin-top: 40px;
  color: #b00020;
}

.error-message {
  margin-bottom: 12px;
}

.puzzle {
  margin-top: 24px;
}

.puzzle-details {
  margin-top: 16px;
  line-height: 1.6;
}

.puzzle-rating {
  font-size: 1em;
}

.puzzle-themes {
  color: #555;
  font-size: 0.95em;
}

.turn-instruction {
  font-weight: bold;
  margin-top: 12px;
  font-size: 1rem;
  color: #333;
  text-align: center;
}

.move-feedback {
  margin-top: 12px;
  font-weight: bold;
  font-size: 0.95rem;
}

.feedback-correct {
  color: #006400;
}

.feedback-incorrect {
  color: #b00020;
}

.button {
  margin-top: 16px;
  padding: 8px 16px;
  font-size: 1rem;
  cursor: pointer;
}
</style>
