<template>
  <section class="lesson-overview">
    <section class="lesson-card">
      <p class="section-label">YOUR NEXT ADVENTURE</p>
      <h2>{{ lesson.title }} ✨</h2>

      <p class="lesson-description">
        {{ lesson.description }}
      </p>

      <h3>What you'll learn</h3>
      <p class="lesson-description">
        {{ lesson.explanation }}
      </p>
    </section>

    <GuidedExample v-if="example" :example="example" />

    <section class="lesson-card">
      <div class="progress-grid">
        <div class="progress-item">
          <span class="progress-label">TOTAL PUZZLES COMPLETED</span>
          <strong>{{ progress.totalPuzzlesCompleted }}</strong>
        </div>

        <div class="progress-item">
          <span class="progress-label">CURRENT RATING</span>
          <strong>{{ progress.currentRating }}</strong>
        </div>
      </div>

      <button class="button button-primary" @click="$emit('start')">
        Start Lesson →
      </button>
    </section>
  </section>
</template>

<script>
import GuidedExample from './GuidedExample.vue';

export default {
  name: 'LessonOverview',

  components: {
    GuidedExample,
  },

  props: {
    lesson: {
      type: Object,
      required: true,
    },
    example: {
      type: Object,
      default: null,
    },
    progress: {
      type: Object,
      required: true,
    },
  },

  emits: ['start'],
};
</script>

<style scoped>
.lesson-card {
  background: #fff;
  border: 1px solid #eee7f3;
  border-radius: 16px;
  padding: 15px;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.section-label {
  margin: 0 0 2px;
  color: #998bad;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.lesson-card h2 {
  margin: 0;
  font-size: 1.15rem;
  line-height: 1.3;
}

.lesson-description {
  margin: 8px 0;
  color: #81788b;
  font-size: 0.85rem;
  line-height: 1.5;
}

.lesson-overview h3 {
  margin: 16px 0 5px;
  font-size: 0.95rem;
}

.progress-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
  margin-top: 12px;
}

.progress-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  background: #f6f2fa;
  border-radius: 10px;
}

.progress-item:last-child {
  background: #f1f5ed;
}

.progress-label {
  color: #958aa1;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.progress-item strong {
  font-size: 0.95rem;
}

.button {
  padding: 9px 18px;
  border: none;
  border-radius: 20px;
  font-family: inherit;
  font-size: 0.85rem;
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

@media (max-width: 480px) {
  .lesson-card {
    padding: 10px 11px;
    border-radius: 14px;
  }
}
</style>
