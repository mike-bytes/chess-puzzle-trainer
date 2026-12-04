<template>
  <div class="board-container">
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
  },
  emits: ['fen-changed', 'move-made'],
  data: function (props) {
    return {
      chessGame: null,
      boardElement: null,
      chessgroundInstance: null,
      previousFen: props.startingFen,
      // FEN before the most recent move; target of the incorrect-move
      // revert animation.
      revertFen: props.startingFen,
      // Timer id of the pending incorrect-move revert sequence, if any.
      revertTimeout: null,
    };
  },
  watch: {
    startingFen: function (newFen) {
      // Drop any pending revert: the board is about to show a new position.
      if (this.revertTimeout) {
        clearTimeout(this.revertTimeout);
        this.revertTimeout = null;
      }
      this.chessGame.load(newFen);
      this.previousFen = this.chessGame.fen();
      if (this.chessgroundInstance) {
        const color = this.chessGame.turn() === 'w' ? 'white' : 'black';
        this.chessgroundInstance.set({
          fen: this.chessGame.fen(),
          turnColor: color,
          movable: { color },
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
          color: this.chessGame.turn() === 'w' ? 'white' : 'black',
        },
        events: {
          move: (orig, dest, capturedPiece) => {
            try {
              // Remember the position before this move so an incorrect but
              // legal move can be animated back to it later.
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
                // Chessground clears movable.dests internally after this callback;
                // defer dests update to after that clearing.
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
    if (this.chessgroundInstance) {
      this.chessgroundInstance.destroy();
      this.chessgroundInstance = null;
    }
  },
  methods: {
    updateDestinations() {
      if (!this.chessgroundInstance || !this.chessGame) return;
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
          movable: { color },
        });
        this.updateDestinations();
      }
    },
    /**
     * Revert an incorrect but legal move: keep the incorrect position visible
     * briefly, then animate the piece back to its original square so the
     * player can try again. Player moves are disabled for the whole sequence.
     */
    rejectIncorrectMove() {
      if (!this.chessgroundInstance || !this.chessGame) return;

      // A new position may have arrived while an earlier revert was pending.
      if (this.revertTimeout) {
        clearTimeout(this.revertTimeout);
        this.revertTimeout = null;
      }

      // Stop the player from making further moves while the feedback runs.
      this.chessgroundInstance.set({ movable: { color: undefined } });

      const revertFen = this.revertFen;
      // Keep the incorrect position visible, then animate the piece back to
      // its original square using Chessground's animated position update.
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
  },
};
</script>
<style scoped>
.chessboard {
  width: 400px;
  height: 400px;
}

.board-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  user-select: none;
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
