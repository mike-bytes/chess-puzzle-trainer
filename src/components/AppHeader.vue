<template>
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
        @click="$emit('back')"
      >
        ← Back to Dragonland
      </button>
    </div>
  </header>
</template>

<script>
export default {
  name: 'AppHeader',
  props: {
    currentScreen: {
      type: String,
      required: true,
    },
  },
  emits: ['back'],
};
</script>

<style scoped>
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
}

@media (max-width: 360px) {
  .header-content p {
    display: none;
  }

  .header-back-button {
    padding: 6px 8px;
    font-size: 0.64rem;
  }
}
</style>
