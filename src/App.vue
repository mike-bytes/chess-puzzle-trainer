<template>
  <div class="app">
    <header class="app-header">
      <div class="header-content">
        <div class="header-brand">
          <div class="header-icon">♞</div>
          <div>
            <h1>Little Chess Club</h1>
            <p>A little practice, a lot of progress ♡</p>
          </div>
        </div>

        <button
          v-if="currentScreen !== 'dragonland'"
          class="header-back-button"
          @click="currentScreen = 'dragonland'"
        >
          ← Back to Dragonland
        </button>
      </div>
    </header>

    <main class="main-content">
      <!-- Dragonland landing screen -->
      <DragonlandMap
        v-if="currentScreen === 'dragonland'"
        :lessons="lessonNavigationItems"
        :current-lesson-id="currentLesson?.id"
        @select-lesson="handleLessonSelection"
      />

      <!-- Lesson overview screen -->
      <section
        v-else-if="currentScreen === 'overview' && selectedLesson"
        class="lesson-overview"
      >
        <section class="lesson-card">
          <p class="section-label">YOUR NEXT ADVENTURE</p>
          <h2>{{ selectedLesson.title }} ✨</h2>

          <p class="lesson-description">
            {{ selectedLesson.description }}
          </p>

          <h3>What you'll learn</h3>
          <p class="lesson-description">
            {{ selectedLesson.explanation }}
          </p>

          <div class="progress-grid">
            <div class="progress-item">
              <span class="progress-label">TOTAL PUZZLES COMPLETED</span>
              <strong>
                {{ selectedLessonProgress.totalPuzzlesCompleted }}
              </strong>
            </div>

            <div class="progress-item">
              <span class="progress-label">CURRENT RATING</span>
              <strong>
                {{ selectedLessonProgress.currentRating }}
              </strong>
            </div>
          </div>

          <button class="button button-primary" @click="startSelectedLesson">
            {{
              selectedLessonProgress.completed
                ? 'Replay Lesson'
                : 'Start Lesson'
            }}
            →
          </button>
        </section>
      </section>

      <!-- Puzzle practice screen -->
      <template v-else-if="currentScreen === 'puzzle'">
        <section v-if="currentLesson" class="lesson-card">
          <div class="lesson-heading">
            <div>
              <p class="section-label">YOUR LEARNING PATH</p>
              <h2>{{ currentLesson.title }} ✨</h2>
            </div>

            <span class="lesson-badge">
              {{
                completedCount >= puzzlesToComplete
                  ? 'Completed'
                  : 'In progress'
              }}
            </span>
          </div>

          <p class="lesson-description">
            {{ currentLesson.description }}
          </p>

          <div class="progress-grid">
            <div class="progress-item">
              <span class="progress-label">TOTAL PUZZLES COMPLETED</span>
              <strong>
                {{ currentLessonProgress?.totalPuzzlesCompleted ?? 0 }}
              </strong>
            </div>

            <div class="progress-item">
              <span class="progress-label">CURRENT RATING</span>
              <strong>{{ targetRating }}</strong>
            </div>
          </div>

          <div class="session-progress-label">
            {{
              currentLessonProgress?.completed
                ? 'REPLAY PROGRESS'
                : 'LESSON PROGRESS'
            }}
            — {{ completedCount }} / {{ puzzlesToComplete }}
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{
                width: `${(completedCount / puzzlesToComplete) * 100}%`,
              }"
            ></div>
          </div>
        </section>

        <section v-if="loading" class="message-card loading">
          <p>Finding your next puzzle... ♡</p>
        </section>

        <section v-else-if="error" class="message-card error">
          <p class="error-message">{{ error }}</p>

          <button class="button button-primary" @click="fetchPuzzle">
            Try again
          </button>
        </section>

        <section v-else-if="puzzle" class="puzzle-card">
          <p class="section-label">FIND THE BEST MOVE</p>

          <div class="puzzle-status-row">
            <div
              class="status-message"
              :class="
                moveFeedback
                  ? `feedback-${moveFeedback.type}`
                  : 'turn-instruction'
              "
            >
              {{ moveFeedback?.message || turnInstruction }}
            </div>

            <span class="rating-badge"> ★ {{ puzzle.rating }} </span>
          </div>

          <div class="board-container">
            <ChessBoard
              ref="chessBoardRef"
              :starting-fen="boardFen"
              :orientation="orientation"
              @fen-changed="onFenChanged"
              @move-made="handleMoveMade"
              @opponent-move-failed="handleOpponentMoveFailed"
              @opponent-move-complete="handleOpponentMoveComplete"
            />
          </div>

          <div class="puzzle-footer">
            <button
              v-if="
                engine?.state.completed && completedCount < puzzlesToComplete
              "
              class="button button-primary"
              @click="fetchPuzzle"
            >
              Next puzzle →
            </button>

            <template v-if="completedCount >= puzzlesToComplete">
              <p class="lesson-complete">Lesson completed! Great work! 🎉</p>

              <button
                class="button button-primary"
                @click="currentScreen = 'dragonland'"
              >
                ← Back to Dragonland
              </button>
            </template>
          </div>
        </section>

        <section v-else class="message-card">
          <p>No puzzle loaded.</p>

          <button class="button button-primary" @click="fetchPuzzle">
            Load puzzle
          </button>
        </section>

        <p class="encouragement">You got this! ♡</p>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import ChessBoard from './ChessBoard.vue';
import Dragonland from './components/DragonlandMap.vue';
import { PuzzleEngine } from './services/puzzleEngine';
import { PuzzleSessionService } from './services/puzzleSessionService';
import { LessonProgressService } from './services/lessonProgressService';
import { LESSONS, LESSON_CONFIG } from './lessons/lessonMetadata';

const session = new PuzzleSessionService();
const lessonProgress = new LessonProgressService();

const currentScreen = ref('dragonland');
const selectedLesson = ref(null);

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
const puzzlesToComplete = ref(LESSON_CONFIG.puzzlesToComplete);
const targetRating = ref(null);

const lessonNavigationItems = ref([]);
const progressVersion = ref(0);

const selectedLessonProgress = computed(() => {
  progressVersion.value;

  if (!selectedLesson.value) return null;

  return lessonProgress.getLessonProgress(selectedLesson.value.id);
});

const currentLessonProgress = computed(() => {
  progressVersion.value;

  if (!currentLesson.value) return null;

  return lessonProgress.getLessonProgress(currentLesson.value.id);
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

      chessBoardRef.value?.playOpponentMove(opponent.uci, !keepLocked);
    } else {
      chessBoardRef.value?.lockInput();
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

<style scoped>
.app {
  min-height: 100vh;
  background: #faf7fc;
  color: #494256;
  font-family: 'Nunito', 'Arial Rounded MT Bold', Arial, sans-serif;
}

.app-header {
  background: #8275a9;
  color: white;
  padding: 6px 14px;
}

.header-content {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.header-brand {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(255 255 255 / 18%);
  border-radius: 10px;
  font-size: 20px;
}

.header-content h1 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1.2;
}

.header-content p {
  margin: 0;
  color: #eee9f7;
  font-size: 0.68rem;
  line-height: 1.2;
}

.header-back-button {
  flex-shrink: 0;
  padding: 8px 13px;
  border: 1px solid rgb(255 255 255 / 35%);
  border-radius: 20px;
  background: rgb(255 255 255 / 15%);
  color: white;
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.2s ease;
}

.header-back-button:hover {
  background: rgb(255 255 255 / 25%);
}

.main-content {
  width: min(100%, 900px);
  margin: 0 auto;
  padding: 16px 14px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lesson-card,
.puzzle-card,
.message-card {
  background: #fff;
  border: 1px solid #eee7f3;
  border-radius: 16px;
  padding: 15px;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.lesson-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.section-label {
  margin: 0 0 2px;
  color: #998bad;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.lesson-heading h2,
.lesson-card h2 {
  margin: 0;
  font-size: 1.15rem;
  line-height: 1.3;
}

.lesson-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 20px;
  background: #edf4e9;
  color: #68845f;
  font-size: 0.68rem;
  font-weight: 800;
  white-space: nowrap;
}

.lesson-description {
  margin: 8px 0;
  color: #81788b;
  font-size: 0.85rem;
  line-height: 1.5;
}

.lesson-overview h3 {
  margin: 16px 0 5px;
  font-size: 0.95rem;
}

.progress-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
  margin-top: 12px;
}

.progress-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  background: #f6f2fa;
  border-radius: 10px;
}

.progress-item:last-child {
  background: #f1f5ed;
}

.progress-label {
  color: #958aa1;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.progress-item strong {
  font-size: 0.95rem;
}

.progress-track {
  height: 5px;
  margin-top: 10px;
  background: #eee8f2;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #a99bc9;
  border-radius: 10px;
  transition: width 0.3s ease;
}

.session-progress-label {
  margin-top: 10px;
  color: #958aa1;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.puzzle-status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.status-message {
  flex: 1;
  min-width: 0;
  min-height: 28px;
  margin: 0;
  display: flex;
  align-items: center;
  font-size: 1rem;
  font-weight: bold;
  color: #494256;
}

.turn-instruction {
  background: transparent;
  color: #494256;
}

.feedback-correct {
  color: #68845f;
}

.feedback-incorrect {
  color: #b45e75;
}

.rating-badge {
  flex-shrink: 0;
  padding: 5px 9px;
  border-radius: 20px;
  background: #fbf2dc;
  color: #96772e;
  font-size: 0.75rem;
  font-weight: 800;
}

.board-container {
  display: flex;
  justify-content: center;
  width: 100%;
  overflow: hidden;
}

.puzzle-footer {
  margin-top: 10px;
  text-align: center;
}

.lesson-complete {
  margin: 4px 0 0;
  color: #68845f;
  font-size: 0.9rem;
  font-weight: 800;
}

.encouragement {
  margin: 4px 0 8px;
  text-align: center;
  color: #a99bc9;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.button {
  padding: 9px 18px;
  border: none;
  border-radius: 20px;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 800;
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.button:active {
  transform: scale(0.98);
}

.button-primary {
  background: #9383b5;
  color: white;
}

.button-primary:hover {
  background: #7f6fa2;
}

.message-card {
  text-align: center;
  font-size: 0.9rem;
}

.loading {
  color: #81788b;
}

.error {
  color: #b45e75;
}

.error-message {
  margin: 0 0 10px;
}

@media (max-width: 480px) {
  .app-header {
    padding: 7px 10px;
  }

  .header-content {
    gap: 8px;
  }

  .header-content h1 {
    font-size: 0.95rem;
  }

  .header-content p {
    font-size: 0.62rem;
  }

  .header-back-button {
    padding: 7px 10px;
    font-size: 0.68rem;
  }

  .main-content {
    padding: 10px 10px 18px;
    gap: 10px;
  }

  .lesson-card,
  .puzzle-card,
  .message-card {
    padding: 10px 11px;
    border-radius: 14px;
  }

  .lesson-heading h2 {
    font-size: 1rem;
  }
}

@media (max-width: 360px) {
  .header-content p {
    display: none;
  }

  .header-back-button {
    padding: 6px 8px;
    font-size: 0.64rem;
  }

  .status-message {
    font-size: 0.82rem;
  }
}
</style>
