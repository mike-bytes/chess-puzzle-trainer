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
        :starting-fen="puzzle.fen"
        :orientation="orientation"
        @fen-changed="currentFen = $event"
      />

      <p class="turn-instruction">{{ turnInstruction }}</p>

      <div class="puzzle-details">
        <p class="puzzle-rating">&#9733; Rating: {{ puzzle.rating }}</p>
        <p class="puzzle-themes">
          Themes: {{ puzzle.themes.map(formatTheme).join(', ') }}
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

const puzzle = ref(null);
const loading = ref(false);
const error = ref(null);
const currentFen = ref(null);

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
 * Player turn instruction derived from the current FEN.
 * 'w' -> White to play, 'b' -> Black to play.
 */
const turnInstruction = computed(() => {
  if (!currentFen.value) return '';
  const sideToMove = currentFen.value.split(' ')[1];
  return sideToMove === 'w'
    ? 'White to play — find the best move'
    : 'Black to play — find the best move';
});

async function fetchPuzzle() {
  loading.value = true;
  error.value = null;

  try {
    const nextPuzzle = await getNextPuzzle();
    puzzle.value = nextPuzzle;
    currentFen.value = nextPuzzle.fen;
  } catch (err) {
    error.value =
      err.message || 'Failed to load puzzle from Lichess. Please try again.';
  } finally {
    loading.value = false;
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

.button {
  margin-top: 16px;
  padding: 8px 16px;
  font-size: 1rem;
  cursor: pointer;
}
</style>
