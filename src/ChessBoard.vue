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
    };
  },
  watch: {
    startingFen: function (newFen) {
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
              const move = this.chessGame.move({
                from: orig,
                to: dest,
              });
              if (move) {
                this.previousFen = this.chessGame.fen();
                this.chessgroundInstance.set({ fen: this.chessGame.fen() });
                const color = this.chessGame.turn() === 'w' ? 'white' : 'black';
                this.chessgroundInstance.set({ movable: { color } });
                this.$emit('fen-changed', this.chessGame.fen());
                this.$emit('move-made', {
                  from: move.from,
                  to: move.to,
                  promotion: move.promotion,
                  uci: move.uci(),
                  san: move.san(),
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
