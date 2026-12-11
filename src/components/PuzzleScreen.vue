
<template>
  <div class="puzzle-screen">
    <section
      v-if="loading"
      class="message-card loading"
    >
      <p>Finding your next puzzle... ♡</p>
    </section>

    <section
      v-else-if="error"
      class="message-card error"
    >
      <p class="error-message">
        {{ error }}
      </p>

      <button
        class="button button-primary"
        @click="$emit('retry')"
      >
        Try again
      </button>
    </section>

    <template v-else-if="puzzle">
      <LessonCard
        v-if="lesson"
        max-width="560px"
        margin="0 auto"
        padding="8px 10px"
        border-radius="14px"
        background="#fff"
        border="1px solid #eee7f3"
        shadow="none"
      >
        <div class="lesson-card-actions">
          <!-- Lesson information: display only -->
          <div class="theme-card">
            <div class="lesson-heading">
              <div class="lesson-title-group">
                <h2>{{ lesson.title }} ✨</h2>
              </div>

              <div class="lesson-meta">
                <span
                  v-if="completedCount >= puzzlesToComplete"
                  class="lesson-badge"
                >
                  Completed
                </span>

                <span class="puzzle-count">
                  {{ completedCount }} / {{ puzzlesToComplete }}
                </span>
              </div>
            </div>

            <div class="lesson-progress-track">
              <div
                class="lesson-progress-fill"
                :style="{
                  width: `${puzzlesToComplete > 0
                    ? (completedCount / puzzlesToComplete) * 100
                    : 0}%`,
                }"
              />
            </div>
          </div>

          <!-- Only this button navigates to the tutorial -->
          <button
            type="button"
            class="lesson-info-button"
            aria-label="Return to lesson tutorial"
            title="Return to lesson tutorial"
            @click="$emit('return-to-tutorial')"
          >
            <span aria-hidden="true">➜</span>
          </button>
        </div>
      </LessonCard>

      <div class="top-cards">
        <DragonProgress
          v-if="dragonProfile"
          :profile="dragonProfile"
          :companion-state="companionState"
          @open-profile="$emit('open-dragon-profile')"
        />
      </div>

      <section class="puzzle-card">
        <div class="puzzle-instruction">
          <p class="section-label">
            FIND THE BEST MOVE
          </p>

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
            <button
              class="button button-primary"
              @click="$emit('back')"
            >
              ← Back to Dragonland
            </button>
          </template>
        </div>
      </section>
    </template>

    <section
      v-else
      class="message-card"
    >
      <p>No puzzle loaded.</p>

      <button
        class="button button-primary"
        @click="$emit('retry')"
      >
        Load puzzle
      </button>
    </section>
  </div>
</template>

<script>
import ChessBoard from './ChessBoard.vue';
import DragonProgress from './DragonProgress.vue';
import LessonCard from './LessonCard.vue';

export default {
  name: 'PuzzleScreen',

  components: {
    ChessBoard,
    DragonProgress,
    LessonCard,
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
  gap: 5px;
  min-width: 0;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
}

.top-cards {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: stretch;
  gap: 5px;
  min-width: 0;
}

/* Lesson card actions */
.lesson-card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.theme-card {
  display: block;
  flex: 1;
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}

.lesson-info-button {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #f3eff8;
  color: #806b9c;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.lesson-info-button:hover {
  background: #e8e0f1;
  transform: scale(1.05);
}

.lesson-info-button:focus-visible {
  outline: 3px solid #9383b5;
  outline-offset: 3px;
}

.puzzle-card,
.message-card {
  min-width: 0;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #eee7f3;
  border-radius: 14px;
  padding: 8px 10px;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.puzzle-card {
  padding: 7px;
}

.lesson-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.lesson-title-group {
  flex: 1;
  min-width: 0;
}

.lesson-heading h2 {
  margin: 0;
  color: #604b7e;
  font-size: 1rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.lesson-description {
  margin: 3px 0 0;
  color: #81788b;
  font-size: 0.75rem;
  line-height: 1.25;
}

.lesson-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  gap: 5px;
}

.lesson-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 20px;
  background: #edf4e9;
  color: #68845f;
  font-size: 0.65rem;
  font-weight: 800;
  white-space: nowrap;
}

.puzzle-count {
  color: #958aa1;
  font-size: 0.68rem;
  font-weight: 800;
  white-space: nowrap;
}

.lesson-progress-track {
  height: 4px;
  margin-top: 6px;
  background: #eee8f2;
  border-radius: 10px;
  overflow: hidden;
}

.lesson-progress-fill {
  height: 100%;
  background: #a99bc9;
  border-radius: 10px;
  transition: width 0.3s ease;
}

/* Puzzle area */
.puzzle-instruction {
  margin-top: 0;
}

.section-label {
  margin: 0 0 1px;
  color: #998bad;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-align: center;
}

.puzzle-status-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}

.status-message {
  flex: 1;
  min-width: 0;
  min-height: 18px;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 0.85rem;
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
  margin-top: 3px;
  text-align: center;
}

.lesson-complete {
  margin: 4px 0 8px;
  color: #68845f;
  font-size: 0.85rem;
  font-weight: 800;
}

/* Buttons */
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

/* Message cards */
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

/* Responsive */
@media (max-width: 650px) {
  .top-cards {
    gap: 5px;
  }

  .lesson-heading h2 {
    font-size: 0.88rem;
  }

  .lesson-description {
    font-size: 0.68rem;
  }

  .lesson-progress-track {
    margin-top: 5px;
  }

  .puzzle-instruction {
    margin-top: 0;
  }

  .board-container {
    padding: 0;
  }
}

@media (max-width: 380px) {
  .puzzle-screen {
    gap: 4px;
  }

  .top-cards {
    gap: 4px;
  }

  .puzzle-card {
    padding: 6px;
    border-radius: 11px;
  }

  .lesson-heading h2 {
    font-size: 0.8rem;
  }

  .lesson-description {
    font-size: 0.64rem;
  }

  .lesson-info-button {
    width: 29px;
    height: 29px;
  }

  .puzzle-instruction {
    margin-top: 0;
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
