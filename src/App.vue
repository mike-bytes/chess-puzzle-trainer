<template>
  <div class="app">
    <AppHeader
      :current-screen="currentScreen"
      @back="currentScreen = 'dragonland'"
    />

    <main class="main-content">
      <DragonlandMap
        v-if="currentScreen === 'dragonland'"
        :lessons="lessonNavigationItems"
        :current-lesson-id="currentLesson?.id"
        @select-lesson="handleLessonSelection"
      />

      <LessonOverview
        v-else-if="currentScreen === 'overview' && selectedLesson"
        :lesson="selectedLesson"
        :example="selectedLessonExample"
        :progress="selectedLessonProgress"
        @start="startSelectedLesson"
      />

      <PuzzleScreen
        v-else-if="currentScreen === 'puzzle'"
        ref="puzzleScreenRef"
        :lesson="currentLesson"
        :lesson-progress="currentLessonProgress"
        :completed-count="completedCount"
        :puzzles-to-complete="puzzlesToComplete"
        :target-rating="targetRating"
        :loading="loading"
        :error="error"
        :puzzle="puzzle"
        :puzzle-completed="engine?.state.completed ?? false"
        :board-fen="boardFen"
        :orientation="orientation"
        :move-feedback="moveFeedback"
        :turn-instruction="turnInstruction"
        @retry="fetchPuzzle"
        @fen-changed="onFenChanged"
        @move-made="handleMoveMade"
        @opponent-move-failed="handleOpponentMoveFailed"
        @opponent-move-complete="handleOpponentMoveComplete"
        @next-puzzle="fetchPuzzle"
        @back="currentScreen = 'dragonland'"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

import AppHeader from './components/AppHeader.vue';
import LessonOverview from './components/LessonOverview.vue';
import PuzzleScreen from './components/PuzzleScreen.vue';
import DragonlandMap from './components/DragonlandMap.vue';

import { PuzzleEngine } from './services/puzzleEngine';
import { PuzzleSessionService } from './services/puzzleSessionService';
import { LessonProgressService } from './services/lessonProgressService';

import { LESSONS, LESSON_CONFIG } from './lessons/lessonMetadata';
import { LESSON_EXAMPLES } from './lessons/lessonExamples';

const session = new PuzzleSessionService();
const lessonProgress = new LessonProgressService();

const currentScreen = ref('dragonland');
const selectedLesson = ref(null);

const puzzle = ref(null);
const loading = ref(false);
const error = ref(null);
const boardFen = ref(null);
const currentFen = ref(null);
const puzzleScreenRef = ref(null);
const engine = ref(null);
const moveFeedback = ref(null);
const puzzleSolvingSide = ref(null);

const currentLesson = ref(null);
const completedCount = ref(0);
const puzzlesToComplete = ref(LESSON_CONFIG.puzzlesToComplete);
const targetRating = ref(null);

const lessonNavigationItems = ref([]);
const progressVersion = ref(0);

const selectedLessonProgress = computed(() => {
  progressVersion.value;

  if (!selectedLesson.value) return null;

  return lessonProgress.getLessonProgress(selectedLesson.value.id);
});

const selectedLessonExample = computed(() => {
  if (!selectedLesson.value) return null;

  return LESSON_EXAMPLES[selectedLesson.value.id] ?? null;
});

const currentLessonProgress = computed(() => {
  progressVersion.value;

  if (!currentLesson.value) return null;

  return lessonProgress.getLessonProgress(currentLesson.value.id);
});

const orientation = computed(() => {
  if (!puzzle.value) return 'white';

  const sideToMove = puzzle.value.fen.split(' ')[1];
  return sideToMove === 'w' ? 'white' : 'black';
});

const turnInstruction = computed(() => {
  if (!puzzleSolvingSide.value || engine.value?.state.completed) {
    return '';
  }

  return puzzleSolvingSide.value === 'w' ? 'White to play' : 'Black to play';
});

function syncLessonProgress() {
  const progress = lessonProgress.state;

  lessonNavigationItems.value = LESSONS.map((lesson) => ({
    ...lesson,
    ...progress.lessons[lesson.id],
  }));

  progressVersion.value += 1;
}

function syncSessionState() {
  const state = session.state;

  currentLesson.value = state.lesson;
  completedCount.value = state.completedCount;
  puzzlesToComplete.value = state.puzzlesToComplete;
  targetRating.value = state.targetRating;
}

function syncLessonRating() {
  if (!currentLesson.value) return;

  lessonProgress.updateLessonRating(
    currentLesson.value.id,
    session.state.targetRating
  );

  syncLessonProgress();
}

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

function handleLessonSelection(lessonId) {
  const progress = lessonProgress.getLessonProgress(lessonId);

  if (!progress.unlocked) return;

  selectedLesson.value = LESSONS.find((lesson) => lesson.id === lessonId);

  currentScreen.value = 'overview';
}

async function startSelectedLesson() {
  if (!selectedLesson.value || loading.value) return;

  const progress = lessonProgress.getLessonProgress(selectedLesson.value.id);

  lessonProgress.setCurrentLesson(selectedLesson.value.id);

  session.startLesson(
    selectedLesson.value.id,
    progress.currentRating,
    progress.completed ? 0 : progress.completedCount
  );

  puzzle.value = null;
  boardFen.value = null;
  currentFen.value = null;
  engine.value = null;
  puzzleSolvingSide.value = null;
  moveFeedback.value = null;
  error.value = null;

  syncSessionState();
  syncLessonProgress();

  currentScreen.value = 'puzzle';

  await fetchPuzzle();
}

function completeCurrentPuzzle() {
  if (!engine.value?.state.completed) return;
  if (!session.state.currentPuzzle) return;

  session.recordCorrectPuzzle();

  lessonProgress.recordPuzzleCompleted(
    currentLesson.value.id,
    session.state.targetRating
  );

  syncSessionState();
  syncLessonProgress();

  moveFeedback.value = {
    type: 'correct',
    message: session.state.completed ? 'Lesson completed!' : 'Puzzle solved!',
  };
}

function handleOpponentMoveComplete() {
  completeCurrentPuzzle();
}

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

      puzzleScreenRef.value?.playOpponentMove(opponent.uci, !keepLocked);
    } else {
      puzzleScreenRef.value?.lockInput();
      completeCurrentPuzzle();
    }

    currentFen.value = engine.value.state.fen;
  } else {
    moveFeedback.value = {
      type: 'incorrect',
      message:
        result.reason === 'Illegal move' ? 'Illegal move.' : 'Incorrect move.',
    };

    if (result.reason !== 'Illegal move') {
      session.recordIncorrectMove();
      syncSessionState();
      syncLessonRating();
    }

    currentFen.value = engine.value.state.fen;
    puzzleScreenRef.value?.rejectIncorrectMove();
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

function initializeLesson() {
  lessonProgress.load();

  const savedState = lessonProgress.state;
  const savedLessonId = savedState.currentLessonId;
  const savedLesson = savedState.lessons[savedLessonId];

  const lessonId = savedLesson?.unlocked ? savedLessonId : 'mate-in-1';

  const progress = savedState.lessons[lessonId];

  lessonProgress.setCurrentLesson(lessonId);

  session.startLesson(
    lessonId,
    progress.currentRating,
    progress.completed ? 0 : progress.completedCount
  );

  syncSessionState();
  syncLessonProgress();
}

initializeLesson();
</script>

<style>
.app {
  min-height: 100vh;
  background: #faf7fc;
  color: #494256;
  font-family: 'Nunito', 'Arial Rounded MT Bold', Arial, sans-serif;
}

.main-content {
  width: min(100%, 900px);
  margin: 0 auto;
  padding: 16px 14px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (max-width: 480px) {
  .main-content {
    padding: 10px 10px 18px;
    gap: 10px;
  }
}
</style>
