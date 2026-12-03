<template>
  <div class="app">
    <h1>Chess Puzzle Trainer</h1>
    <ChessBoard :orientation="'white'" />
  </div>
</template>

<script setup>
import ChessBoard from './ChessBoard.vue'
</script>

<style scoped>
.app {
  font-family: Arial, sans-serif;
  text-align: center;
  padding: 20px;
}
</style>