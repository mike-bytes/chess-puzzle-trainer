<template>
  <div class="puzzle-screen">
    <div class="top-cards">
      <DragonProgress
        v-if="dragonProfile"
        :profile="dragonProfile"
        :companion-state="companionState"
        @open-profile="$emit('open-dragon-profile')"
      />

      <button
        v-if="lesson"
        type="button"
        class="lesson-card lesson-card-button"
        @click="$emit('return-to-tutorial')"
        aria-label="Return to lesson tutorial"
      >
        <div class="lesson-heading">
          <div>
            <p class="section-label">TODAY'S LESSON</p>
            <h2>{{ lesson.title }} ✨</h2>
          </div>

          <span v-if="completedCount >= puzzlesToComplete" class="lesson-badge">
            Completed
          </span>
        </div>

        <p class="lesson-description">
          {{ lesson.description }}
        </p>

        <div class="session-progress-label">
          IN PROGRESS — {{ completedCount }} / {{ puzzlesToComplete }}
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: `${(completedCount / puzzlesToComplete) * 100}%` }"
          ></div>
        </div>
      </button>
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
    'open-dragon-profile',
    'return-to-tutorial',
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
  gap: 8px;
  min-width: 0;
  width: 100%;
}

.top-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
  gap: 10px;
  min-width: 0;
}

.lesson-card,
.puzzle-card,
.message-card {
  min-width: 0;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #eee7f3;
  border-radius: 14px;
  padding: 12px;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.lesson-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
}

.lesson-card-button {
  width: 100%;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.lesson-card-button:hover h2 {
  color: #806b9c;
}

.lesson-card-button:focus-visible {
  outline: 3px solid #9383b5;
  outline-offset: 4px;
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
  font-size: 1rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.lesson-badge {
  display: inline-block;
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: 20px;
  background: #edf4e9;
  color: #68845f;
  font-size: 0.65rem;
  font-weight: 800;
  white-space: nowrap;
}

.lesson-description {
  margin: 6px 0;
  color: #81788b;
  font-size: 0.75rem;
  line-height: 1.35;
}

.session-progress-label {
  margin-top: 6px;
  color: #958aa1;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.progress-track {
  height: 5px;
  margin-top: 6px;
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

.puzzle-card {
  padding: 10px;
}

.puzzle-card > .section-label {
  text-align: center;
}

.puzzle-status-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.status-message {
  flex: 1;
  min-width: 0;
  min-height: 22px;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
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
  min-width: 0;
  overflow: hidden;
}

.puzzle-footer {
  margin-top: 6px;
  text-align: center;
}

.lesson-complete {
  margin: 4px 0 8px;
  color: #68845f;
  font-size: 0.85rem;
  font-weight: 800;
}

.encouragement {
  margin: 2px 0;
  text-align: center;
  color: #a99bc9;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.button {
  padding: 8px 16px;
  border: none;
  border-radius: 20px;
  font-family: inherit;
  font-size: 0.82rem;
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

.button:focus-visible {
  outline: 3px solid #70538f;
  outline-offset: 3px;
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

@media (max-width: 650px) {
  .top-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .lesson-card {
    padding: 9px;
  }

  .lesson-heading h2 {
    font-size: 0.88rem;
  }

  .lesson-description {
    margin: 4px 0;
    font-size: 0.68rem;
    line-height: 1.3;
  }

  .session-progress-label {
    font-size: 0.56rem;
  }

  .puzzle-card {
    padding: 8px;
  }

  .board-container {
    padding: 0;
  }
}

@media (max-width: 380px) {
  .puzzle-screen {
    gap: 5px;
  }

  .top-cards {
    gap: 6px;
  }

  .lesson-card {
    padding: 7px;
    border-radius: 11px;
  }

  .lesson-heading h2 {
    font-size: 0.8rem;
  }

  .lesson-description {
    font-size: 0.64rem;
  }

  .session-progress-label {
    font-size: 0.52rem;
  }

  .puzzle-card {
    padding: 6px;
    border-radius: 11px;
  }

  .status-message {
    font-size: 0.82rem;
  }

  .button {
    padding: 7px 14px;
    font-size: 0.78rem;
  }
}
</style>
