<template>
  <div class="app">
    <h1>Chess Puzzle Trainer</h1>

    <div v-if="currentLesson" class="lesson-details">
      <h2>{{ currentLesson.title }}</h2>
      <p>{{ currentLesson.description }}</p>
      <p>
        Puzzles completed: {{ completedCount }} /
        {{ puzzlesToComplete }}
      </p>
      <p>Target rating: {{ targetRating }}</p>
    </div>

    <div v-if="loading" class="loading">
      <p>Loading puzzle&#8230;</p>
    </div>

    <div v-else-if="error" class="error">
      <p class="error-message">{{ error }}</p>
      <button class="button" @click="fetchPuzzle">Try again</button>
    </div>

    <div v-else-if="puzzle" class="puzzle">
      <p class="turn-instruction">{{ turnInstruction }}</p>

      <ChessBoard
        ref="chessBoardRef"
        :starting-fen="boardFen"
        :orientation="orientation"
        @fen-changed="onFenChanged"
        @move-made="handleMoveMade"
        @opponent-move-failed="handleOpponentMoveFailed"
        @opponent-move-complete="handleOpponentMoveComplete"
      />

      <div
        v-if="moveFeedback"
        class="move-feedback"
        :class="`feedback-${moveFeedback.type}`"
      >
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

      <button
        v-if="engine?.state.completed && completedCount < puzzlesToComplete"
        class="button"
        @click="fetchPuzzle"
      >
        Next puzzle
      </button>

      <p v-if="completedCount >= puzzlesToComplete" class="lesson-complete">
        Lesson completed!
      </p>
    </div>

    <div v-else class="empty">
      <button class="button" @click="fetchPuzzle">Load puzzle</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import ChessBoard from './ChessBoard.vue';
import { PuzzleEngine } from './services/puzzleEngine';
import { PuzzleSessionService } from './services/puzzleSessionService';

const session = new PuzzleSessionService();

const puzzle = ref(null);
const loading = ref(false);
const error = ref(null);
const boardFen = ref(null);
const currentFen = ref(null);
const chessBoardRef = ref(null);
const engine = ref(null);
const moveFeedback = ref(null);
const puzzleSolvingSide = ref(null);

const currentLesson = ref(null);
const completedCount = ref(0);
const puzzlesToComplete = ref(10);
const targetRating = ref(null);

function syncSessionState() {
  const state = session.state;
  currentLesson.value = state.lesson;
  completedCount.value = state.completedCount;
  puzzlesToComplete.value = state.puzzlesToComplete;
  targetRating.value = state.targetRating;
}

const orientation = computed(() => {
  if (!puzzle.value) return 'white';

  const sideToMove = puzzle.value.fen.split(' ')[1];
  return sideToMove === 'w' ? 'white' : 'black';
});

const turnInstruction = computed(() => {
  if (!puzzleSolvingSide.value) return '';

  if (engine.value?.state.completed) {
    return 'Puzzle solved!';
  }

  return puzzleSolvingSide.value === 'w' ? 'White to play' : 'Black to play';
});

const puzzleProgress = computed(() => {
  if (!engine.value) return null;
  return engine.value.state.progress;
});

async function fetchPuzzle() {
  if (loading.value || session.state.completed) return;

  loading.value = true;
  error.value = null;
  moveFeedback.value = null;

  try {
    const nextPuzzle = await session.loadNextPuzzle();

    puzzle.value = nextPuzzle;
    boardFen.value = nextPuzzle.fen;
    currentFen.value = nextPuzzle.fen;
    puzzleSolvingSide.value = nextPuzzle.fen.split(' ')[1];
    engine.value = new PuzzleEngine(nextPuzzle.fen, nextPuzzle.solution);

    syncSessionState();
  } catch (err) {
    error.value = err.message || 'Failed to load puzzle. Please try again.';
  } finally {
    loading.value = false;
  }
}

/**
 * Record a completed puzzle exactly once.
 * The session clears its currentPuzzle after recording it.
 */
function completeCurrentPuzzle() {
  if (!engine.value?.state.completed) return;
  if (!session.state.currentPuzzle) return;

  session.recordCorrectPuzzle();
  syncSessionState();

  moveFeedback.value = {
    type: 'correct',
    message: session.state.completed
      ? 'Puzzle solved! Lesson completed!'
      : 'Puzzle solved! Well done.',
  };
}

/**
 * Handle the end of an opponent animation.
 * Only the final opponent response completes a puzzle.
 */
function handleOpponentMoveComplete() {
  completeCurrentPuzzle();
}

/**
 * Handle a move made on the board.
 */
function handleMoveMade(moveData) {
  if (!engine.value) return;

  const result = engine.value.applyPlayerMove(moveData.uci);

  if (result.accepted) {
    moveFeedback.value = {
      type: 'correct',
      message: 'Correct move!',
    };

    currentFen.value = engine.value.state.fen;

    const opponent = engine.value.applyOpponentMove();

    if (opponent.accepted) {
      const keepLocked = engine.value.state.completed;
      chessBoardRef.value?.playOpponentMove(opponent.uci, !keepLocked);
    } else {
      chessBoardRef.value?.lockInput();

      // No opponent reply remains, so the player move
      // completed the solution.
      completeCurrentPuzzle();
    }

    currentFen.value = engine.value.state.fen;
  } else {
    moveFeedback.value = {
      type: 'incorrect',
      message:
        result.reason === 'Illegal move' ? 'Illegal move.' : 'Incorrect move.',
    };

    // Only an incorrect legal move counts as a failed attempt.
    if (result.reason !== 'Illegal move') {
      session.recordIncorrectMove();
      syncSessionState();
    }

    currentFen.value = engine.value.state.fen;
    chessBoardRef.value?.rejectIncorrectMove();
  }
}

function onFenChanged(fen) {
  currentFen.value = fen;
}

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

// Start the first lesson.
session.startLesson('mate-in-1');
syncSessionState();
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

.lesson-details {
  margin-top: 20px;
  line-height: 1.5;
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

.feedback-correct,
.lesson-complete {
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
