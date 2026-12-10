<template>
  <section class="lesson-panel">
    <div class="lesson-panel-content">
      <span class="panel-icon">{{ chessPiece }}</span>

      <div class="panel-details">
        <h2>{{ lesson.title }}</h2>
        <p>{{ lesson.description }}</p>
      </div>
    </div>

    <button
      class="start-button"
      @click="$emit('start', lesson.id)"
    >
      Start →
    </button>
  </section>
</template>

<script>
export default {
  name: 'LessonPanel',

  props: {
    lesson: {
      type: Object,
      required: true,
    },
    chessPiece: {
      type: String,
      required: true,
    },
  },

  emits: ['start'],
};
</script>

<style scoped>
.lesson-panel {
  position: relative;
  width: calc(100% - 48px);
  margin: 16px auto 20px;
  max-width: 400px;
  min-height: 60px;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 14px;
  padding: 8px 14px;
  column-gap: 12px;
  border: 1px solid rgb(238 224 240 / 90%);
  border-radius: 18px;
  background: rgb(255 255 255 / 94%);
  box-shadow: 0 3px 12px rgb(65 46 85 / 20%);
  backdrop-filter: blur(5px);
}

.lesson-panel-content {
  grid-column: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
}

.panel-icon {
  flex-shrink: 0;
  font-size: 2rem;
}

.panel-details {
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.panel-details h2 {
  margin: 0 0 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.9rem;
}

.panel-details p {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: #81788b;
  font-size: 0.8rem;
  line-height: 1.25;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.start-button {
  grid-column: 2;
  flex-shrink: 0;
  padding: 12px 17px;
  border: 0;
  border-radius: 22px;
  background: #9383b5;
  color: white;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 800;
  cursor: pointer;
}

.start-button:hover {
  background: #7f6fa2;
}

.start-button:focus-visible {
  outline: 3px solid #70538f;
  outline-offset: 3px;
}

@media (max-width: 650px) {
  .lesson-panel {
    width: calc(100% - 20px);
    margin-top: 5px;
    padding: 10px 12px;
    column-gap: 8px;
  }

  .start-button {
    padding: 10px 12px;
    font-size: 0.78rem;
  }
}

@media (max-width: 380px) {
  .lesson-panel {
    padding: 9px 10px;
  }

  .panel-details h2 {
    font-size: 0.9rem;
  }

  .panel-details p {
    font-size: 0.72rem;
  }

  .start-button {
    padding: 9px 10px;
    font-size: 0.72rem;
  }
}

@media (max-height: 500px) and (orientation: landscape) {
  .lesson-panel {
    width: calc(100% - 16px);
    max-width: 480px;
    min-height: 54px;
    margin: 8px auto;
    padding: 6px 10px;
    column-gap: 8px;
  }

  .panel-icon {
    font-size: 1.5rem;
  }

  .panel-details {
    height: 40px;
  }

  .panel-details h2 {
    font-size: 0.9rem;
  }

  .panel-details p {
    font-size: 0.7rem;
  }

  .start-button {
    padding: 8px 12px;
    font-size: 0.75rem;
  }
}
</style>
