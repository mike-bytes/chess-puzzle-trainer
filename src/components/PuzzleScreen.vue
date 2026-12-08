<template>
  <div class="puzzle-screen">
    <div class="top-cards">
      <DragonProgress
        v-if="dragonProfile"
        :profile="dragonProfile"
        :companion-state="companionState"
      />

      <section v-if="lesson" class="lesson-card">
        <div class="lesson-heading">
          <div>
            <p class="section-label">TODAY'S LESSON</p>
            <h2>{{ lesson.title }} ✨</h2>
          </div>

          <span class="lesson-badge">
            {{
              completedCount >= puzzlesToComplete ? 'Completed' : 'In progress'
            }}
          </span>
        </div>

        <p class="lesson-description">
          {{ lesson.description }}
        </p>

        <div class="session-progress-label">
          LESSON PROGRESS — {{ completedCount }} / {{ puzzlesToComplete }}
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: `${(completedCount / puzzlesToComplete) * 100}%` }"
          ></div>
        </div>
      </section>
    </div>

    <section v-if="loading" class="message-card loading">
      <p>Finding your next puzzle... ♡</p>
    </section>

    <section v-else-if="error" class="message-card error">
      <p class="error-message">{{ error }}</p>

      <button class="button button-primary" @click="$emit('retry')">
        Try again
      </button>
    </section>

    <section v-else-if="puzzle" class="puzzle-card">
      <p class="section-label">FIND THE BEST MOVE</p>

      <div class="puzzle-status-row">
        <div
          class="status-message"
          :class="
            moveFeedback ? `feedback-${moveFeedback.type}` : 'turn-instruction'
          "
        >
          {{ moveFeedback?.message || turnInstruction }}
        </div>
      </div>

      <div class="board-container">
        <ChessBoard
          ref="chessBoardRef"
          :starting-fen="boardFen"
          :orientation="orientation"
          @fen-changed="$emit('fen-changed', $event)"
          @move-made="$emit('move-made', $event)"
          @opponent-move-failed="$emit('opponent-move-failed')"
          @opponent-move-complete="$emit('opponent-move-complete')"
        />
      </div>

      <div class="puzzle-footer">
        <button
          v-if="puzzleCompleted && completedCount < puzzlesToComplete"
          class="button button-primary"
          @click="$emit('next-puzzle')"
        >
          Next puzzle →
        </button>

        <template v-if="completedCount >= puzzlesToComplete">
          <p class="lesson-complete">Lesson completed! Great work! 🎉</p>

          <button class="button button-primary" @click="$emit('back')">
            ← Back to Dragonland
          </button>
        </template>
      </div>
    </section>

    <section v-else class="message-card">
      <p>No puzzle loaded.</p>

      <button class="button button-primary" @click="$emit('retry')">
        Load puzzle
      </button>
    </section>

    <p class="encouragement">You got this! ♡</p>
  </div>
</template>

<script>
import ChessBoard from './ChessBoard.vue';
import DragonProgress from './DragonProgress.vue';

export default {
  name: 'PuzzleScreen',

  components: {
    ChessBoard,
    DragonProgress,
  },

  props: {
    lesson: {
      type: Object,
      default: null,
    },
    lessonProgress: {
      type: Object,
      default: null,
    },
    dragonProfile: {
      type: Object,
      default: null,
    },
    companionState: {
      type: String,
      default: 'curious',
    },
    completedCount: {
      type: Number,
      required: true,
    },
    puzzlesToComplete: {
      type: Number,
      required: true,
    },
    targetRating: {
      type: Number,
      default: null,
    },
    loading: {
      type: Boolean,
      required: true,
    },
    error: {
      type: String,
      default: null,
    },
    puzzle: {
      type: Object,
      default: null,
    },
    puzzleCompleted: {
      type: Boolean,
      default: false,
    },
    boardFen: {
      type: String,
      default: null,
    },
    orientation: {
      type: String,
      default: 'white',
    },
    moveFeedback: {
      type: Object,
      default: null,
    },
    turnInstruction: {
      type: String,
      default: '',
    },
  },

  emits: [
    'retry',
    'fen-changed',
    'move-made',
    'opponent-move-failed',
    'opponent-move-complete',
    'next-puzzle',
    'back',
  ],

  methods: {
    playOpponentMove(...args) {
      return this.$refs.chessBoardRef?.playOpponentMove(...args);
    },

    lockInput() {
      return this.$refs.chessBoardRef?.lockInput();
    },

    rejectIncorrectMove() {
      return this.$refs.chessBoardRef?.rejectIncorrectMove();
    },
  },
};
</script>

<style scoped>
.puzzle-screen {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.top-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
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
  align-items: flex-start;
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

.lesson-heading h2 {
  margin: 0;
  font-size: 1.05rem;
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
  font-size: 0.8rem;
  line-height: 1.5;
}

.session-progress-label {
  margin-top: 10px;
  color: #958aa1;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.04em;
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

@media (max-width: 600px) {
  .top-cards {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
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
</style>
