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
      <ChessBoard :starting-fen="puzzle.fen" :orientation="orientation" />

      <div class="puzzle-details">
        <p class="puzzle-rating">&#9733; Rating: {{ puzzle.rating }}</p>
        <p class="puzzle-themes">Themes: {{ puzzle.themes.join(', ') }}</p>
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

async function fetchPuzzle() {
  loading.value = true;
  error.value = null;

  try {
    const nextPuzzle = await getNextPuzzle();
    puzzle.value = nextPuzzle;
  } catch (err) {
    error.value = err.message || 'Failed to load puzzle from Lichess. Please try again.';
  } finally {
    loading.value = false;
  }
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
  font-weight: bold;
  font-size: 1.1em;
}

.puzzle-themes {
  color: #555;
  font-size: 0.95em;
}

.button {
  margin-top: 16px;
  padding: 8px 16px;
  font-size: 1rem;
  cursor: pointer;
}
</style>