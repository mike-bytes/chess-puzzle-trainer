<template>
  <section class="guided-example">
    <ChessBoard
      ref="chessBoard"
      :starting-fen="example.startingFen"
      :interactive="false"
      board-theme="tutorial"
    />

    <div class="example-footer">
      <div class="example-controls">
        <button
          type="button"
          :disabled="currentMoveIndex === 0"
          @click="previousMove"
        >
          ◀
        </button>

        <button
          v-if="!isComplete"
          type="button"
          @click="nextMove"
        >
          ▶
        </button>

        <button
          v-else
          type="button"
          @click="resetExample"
        >
          Reset
        </button>
      </div>

      <slot name="footer-action" />
    </div>

    <div
      v-if="isComplete"
      class="move-explanation conclusion"
    >
      <h4>Well done!</h4>
      <p>{{ example.conclusion }}</p>
    </div>

    <div
      v-else-if="currentMove"
      class="move-explanation"
    >
      <span class="move-number">
        {{ currentMoveIndex }}. {{ currentMove.san }}
      </span>
      <p>{{ currentMove.explanation }}</p>
    </div>

    <div
      v-else
      class="move-explanation"
    >
      <p>Study the position and identify the tactical idea.</p>
    </div>
  </section>
</template>

<script>
import { Chess } from 'chess.js';
import ChessBoard from './ChessBoard.vue';

export default {
  name: 'GuidedExample',

  components: {
    ChessBoard,
  },

  props: {
    example: {
      type: Object,
      required: true,
    },
  },

  data() {
    return {
      currentMoveIndex: 0,
      positions: [],
      movesWithSan: [],
    };
  },

  computed: {
    currentMove() {
      if (this.currentMoveIndex === 0) return null;
      return this.movesWithSan[this.currentMoveIndex - 1];
    },

    isComplete() {
      return this.currentMoveIndex === this.example.moves.length;
    },
  },

  watch: {
    example: {
      handler() {
        this.initializeExample();
      },
      deep: true,
    },
  },

  mounted() {
    this.initializeExample();
  },

  methods: {
    initializeExample() {
      const game = new Chess(this.example.startingFen);

      this.positions = [game.fen()];
      this.movesWithSan = [];

      for (const move of this.example.moves) {
        const promotion = move.uci.length === 5 ? move.uci[4] : undefined;

        const appliedMove = game.move({
          from: move.uci.slice(0, 2),
          to: move.uci.slice(2, 4),
          promotion,
        });

        if (!appliedMove) {
          throw new Error(`Invalid guided example move: ${move.uci}`);
        }

        this.positions.push(game.fen());
        this.movesWithSan.push({
          ...move,
          san: appliedMove.san,
        });
      }

      this.currentMoveIndex = 0;

      this.$nextTick(() => {
        this.updateBoard();
      });
    },

    updateBoard() {
      if (!this.$refs.chessBoard) return;

      this.$refs.chessBoard.resetPosition(
        this.positions[this.currentMoveIndex]
      );
    },

    nextMove() {
      if (this.isComplete) return;

      this.currentMoveIndex += 1;
      this.updateBoard();
    },

    previousMove() {
      if (this.currentMoveIndex === 0) return;

      this.currentMoveIndex -= 1;
      this.updateBoard();
    },

    resetExample() {
      this.currentMoveIndex = 0;
      this.updateBoard();
    },
  },
};
</script>

<style scoped>
.guided-example {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  box-sizing: border-box;
  border-radius: 16px;
  background: #fffafc;
  color: #51465f;
}

.example-header {
  text-align: center;
  margin-bottom: 12px;
}

.example-header h3 {
  margin: 0;
  font-size: 1.1rem;
}

.example-progress {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 14px 0 10px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #927eaa;
}

.move-explanation {
  min-height: 80px;
  padding: 13px;
  border-radius: 12px;
  background: #f4effa;
  line-height: 1.5;
}

.move-explanation p {
  margin: 6px 0 0;
}

.move-number {
  font-weight: 700;
  color: #8063a6;
}

.conclusion {
  background: #edf4e9;
}

.conclusion h4 {
  margin: 0;
  color: #58764f;
}

.example-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
  margin-bottom: 4px;
}

.example-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.85rem;
}

.example-controls button,
:slotted(.button) {
  padding: 10px 18px;
  border: none;
  border-radius: 20px;
  background: #a58bc4;
  color: white;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.example-controls button:hover:not(:disabled) {
  background: #8c70ad;
}

.example-controls button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  .guided-example {
    padding: 12px;
  }

  .example-controls button,
  :slotted(.button) {
    padding: 9px 14px;
  }
}
</style>
