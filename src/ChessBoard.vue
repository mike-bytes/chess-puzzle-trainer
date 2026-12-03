<template>
  <div
    ref="boardElement"
    class="chessboard"
  />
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
        this.chessgroundInstance.setPosition(this.chessGame.fen());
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
        position: this.chessGame.fen(),
        onMove: (from, to, promotion) => {
          const move = this.chessGame.move({
            from,
            to,
            promotion: promotion || undefined,
          });
          if (move) {
            this.previousFen = this.chessGame.fen();
            this.chessgroundInstance.setPosition(this.chessGame.fen());
          } else {
            this.chessgroundInstance.setPosition(this.previousFen);
          }
        },
        onOutOfBounds: () => {
          this.chessgroundInstance.setPosition(this.previousFen);
        },
      });
    }
  },
  beforeUnmount: function () {
    if (this.chessgroundInstance) {
      this.chessgroundInstance.destroy();
      this.chessgroundInstance = null;
    }
  }
};
</script>
<style scoped>
.chessboard {
  width: 400px;
  height: 400px;
}
</style>
