<template>
  <div class="board-container" :class="`board-${boardTheme}`">
    <div ref="boardElement" class="chessboard" />
  </div>
</template>

<script>
import { Chess } from 'chess.js';
import { Chessground } from 'chessground';

export default {
  name: 'ChessBoard',
  props: {
    startingFen: {
      type: String,
      default: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    },
    orientation: {
      type: String,
      default: 'white',
    },
    interactive: {
      type: Boolean,
      default: true,
    },
    boardTheme: {
      type: String,
      default: 'puzzle',
      validator: (value) => ['puzzle', 'tutorial'].includes(value),
    },
  },
  emits: [
    'fen-changed',
    'move-made',
    'opponent-move-failed',
    'opponent-move-complete',
  ],
  data: function (props) {
    return {
      chessGame: null,
      boardElement: null,
      chessgroundInstance: null,
      previousFen: props.startingFen,
      revertFen: props.startingFen,
      revertTimeout: null,
      opponentTimeout: null,
    };
  },
  watch: {
    startingFen: function (newFen) {
      if (this.revertTimeout) {
        clearTimeout(this.revertTimeout);
        this.revertTimeout = null;
      }

      if (this.opponentTimeout) {
        clearTimeout(this.opponentTimeout);
        this.opponentTimeout = null;
      }

      this.chessGame.load(newFen);
      this.previousFen = this.chessGame.fen();

      if (this.chessgroundInstance) {
        const color = this.chessGame.turn() === 'w' ? 'white' : 'black';
        this.chessgroundInstance.set({
          fen: this.chessGame.fen(),
          turnColor: color,
          movable: {
            color: this.interactive ? color : undefined,
          },
        });
        this.updateDestinations();
      }
    },
    orientation: function (newOrientation) {
      if (this.chessgroundInstance) {
        this.chessgroundInstance.update({ orientation: newOrientation });
      }
    },
  },
  mounted: function () {
    this.chessGame = new Chess(this.startingFen);
    this.boardElement = this.$refs.boardElement;

    if (this.boardElement) {
      this.chessgroundInstance = Chessground(this.boardElement, {
        orientation: this.orientation,
        draggable: true,
        moveSpeed: 200,
        snapSpeed: 50,
        fen: this.chessGame.fen(),
        turnColor: this.chessGame.turn() === 'w' ? 'white' : 'black',
        movable: {
          free: false,
          color: this.interactive
            ? this.chessGame.turn() === 'w'
              ? 'white'
              : 'black'
            : undefined,
        },
        events: {
          move: (orig, dest, capturedPiece) => {
            try {
              const beforeFen = this.chessGame.fen();
              const move = this.chessGame.move({
                from: orig,
                to: dest,
              });

              if (move) {
                this.revertFen = beforeFen;
                this.previousFen = this.chessGame.fen();
                this.chessgroundInstance.set({ fen: this.chessGame.fen() });

                const color = this.chessGame.turn() === 'w' ? 'white' : 'black';
                this.chessgroundInstance.set({ movable: { color } });

                this.$emit('fen-changed', this.chessGame.fen());
                this.$emit('move-made', {
                  from: move.from,
                  to: move.to,
                  promotion: move.promotion,
                  uci: move.lan,
                  san: move.san,
                  fen: this.chessGame.fen(),
                });

                setTimeout(() => this.updateDestinations(), 0);
              } else {
                this.chessgroundInstance.set({ fen: this.previousFen });
              }
            } catch (error) {
              this.chessgroundInstance.set({ fen: this.previousFen });
            }
          },
        },
      });

      this.updateDestinations();
    }
  },
  beforeUnmount: function () {
    if (this.revertTimeout) {
      clearTimeout(this.revertTimeout);
      this.revertTimeout = null;
    }

    if (this.opponentTimeout) {
      clearTimeout(this.opponentTimeout);
      this.opponentTimeout = null;
    }

    if (this.chessgroundInstance) {
      this.chessgroundInstance.destroy();
      this.chessgroundInstance = null;
    }
  },
  methods: {
    updateDestinations() {
      if (!this.chessgroundInstance || !this.chessGame) return;

      if (!this.interactive) {
        this.chessgroundInstance.set({
          movable: { color: undefined, dests: new Map() },
        });
        return;
      }

      const moves = this.chessGame.moves({ verbose: true });
      const dests = new Map();

      for (const m of moves) {
        if (!dests.has(m.from)) dests.set(m.from, []);
        dests.get(m.from).push(m.to);
      }

      this.chessgroundInstance.set({ movable: { dests } });
    },
    resetPosition(fen) {
      this.chessGame.load(fen);
      this.previousFen = this.chessGame.fen();

      if (this.chessgroundInstance) {
        const color = this.chessGame.turn() === 'w' ? 'white' : 'black';

        this.chessgroundInstance.set({
          fen: this.chessGame.fen(),
          turnColor: color,
          movable: {
            color: this.interactive ? color : undefined,
          },
        });

        this.updateDestinations();
      }
    },
    rejectIncorrectMove() {
      if (!this.chessgroundInstance || !this.chessGame) return;

      if (this.revertTimeout) {
        clearTimeout(this.revertTimeout);
        this.revertTimeout = null;
      }

      this.chessgroundInstance.set({ movable: { color: undefined } });

      const revertFen = this.revertFen;
      const attemptedFen = this.chessGame.fen();

      this.chessgroundInstance.set({
        fen: revertFen,
        animation: { enabled: false },
      });

      this.chessgroundInstance.set({
        fen: attemptedFen,
        animation: { enabled: true, duration: 200 },
      });

      const duration = this.chessgroundInstance.state.animation.duration || 200;

      this.revertTimeout = setTimeout(() => {
        this.revertTimeout = null;
        this.chessGame.load(revertFen);
        this.previousFen = revertFen;

        const color = this.chessGame.turn() === 'w' ? 'white' : 'black';

        this.chessgroundInstance.set({
          fen: revertFen,
          turnColor: color,
          movable: { color },
        });

        this.updateDestinations();
        this.$emit('fen-changed', revertFen);
      }, 400 + duration);
    },
    lockInput() {
      if (!this.chessgroundInstance) return;
      this.chessgroundInstance.set({ movable: { color: undefined } });
    },
    playOpponentMove(uci, restoreInput = true) {
      if (!this.chessgroundInstance || !this.chessGame) {
        this.$emit('opponent-move-failed', uci);
        return false;
      }

      if (this.opponentTimeout) {
        clearTimeout(this.opponentTimeout);
        this.opponentTimeout = null;
      }

      this.chessgroundInstance.set({ movable: { color: undefined } });

      const promotion = uci.length === 5 ? uci[4] : undefined;
      let move;

      try {
        move = this.chessGame.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion,
        });
      } catch {
        move = null;
      }

      if (!move) {
        this.$emit('opponent-move-failed', uci);
        return false;
      }

      this.previousFen = this.chessGame.fen();

      const playerColor = this.chessGame.turn() === 'w' ? 'white' : 'black';

      this.chessgroundInstance.set({
        fen: this.chessGame.fen(),
        turnColor: playerColor,
      });

      this.$emit('fen-changed', this.chessGame.fen());

      const duration = this.chessgroundInstance.state.animation.duration || 200;

      this.opponentTimeout = setTimeout(() => {
        this.opponentTimeout = null;

        if (restoreInput) {
          this.chessgroundInstance.set({ movable: { color: playerColor } });
          this.updateDestinations();
        }

        this.$emit('opponent-move-complete');
      }, duration + 20);

      return true;
    },
  },
};
</script>

<style scoped>
.chessboard {
  width: min(400px, 100%);
  max-width: 100%;
  aspect-ratio: 1 / 1;
  height: auto;
  box-sizing: border-box;
}

/* Puzzle board: lavender */
.board-puzzle {
  --light-square: #f1edf7;
  --dark-square: #a899c8;
}

/* Tutorial board: sage green */
.board-tutorial {
  --light-square: #f0ead6;
  --dark-square: #8faf8b;
}

/* Apply the selected colours to Chessground squares */
.board-container :deep(.cg-wrap square.light) {
  fill: var(--light-square);
}

.board-container :deep(.cg-wrap square.dark) {
  fill: var(--dark-square);
}

.board-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  user-select: none;
  overflow: hidden;
}

.coords {
  -webkit-user-select: none;
  user-select: none;
  pointer-events: none;
  color: #fff;
  text-shadow: 0 1px 2px #000;
  font-weight: 700;
  display: flex;
  position: absolute;
}

.coords.ranks {
  flex-flow: column-reverse;
  width: 0.8em;
  height: 100%;
  top: 1px;
  right: 0;
}

.coords.files {
  text-align: left;
  flex-flow: row;
  width: 100%;
  height: 1.4em;
  bottom: 0;
  left: 0;
}
</style>
