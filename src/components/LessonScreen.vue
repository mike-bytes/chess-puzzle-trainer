<template>
  <section class="lesson-overview">
    <section class="lesson-card">
      <h2>{{ lesson.title }} ✨</h2>
      <p class="lesson-description">
        {{ lesson.description }}
      </p>
    </section>

    <GuidedExample
      v-if="example"
      :example="example"
    >
      <template #footer-action>
        <button
          class="button button-primary"
          @click="$emit('start')"
        >
          Puzzles →
        </button>
      </template>
    </GuidedExample>

    <section
      v-else
      class="lesson-footer"
    >
      <button
        class="button button-primary"
        @click="$emit('start')"
      >
        Puzzles →
      </button>
    </section>
  </section>
</template>

<script>
import GuidedExample from './GuidedExample.vue';

export default {
  name: 'LessonScreen',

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
.lesson-overview {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.lesson-card {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  background: #fff;
  border: 1px solid #eee7f3;
  border-radius: 16px;
  padding: 12px 15px;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.lesson-card h2 {
  margin: 0;
  font-size: 1rem;
  line-height: 1.3;
}

.lesson-description {
  margin: 4px 0 0;
  color: #81788b;
  font-size: 0.85rem;
  line-height: 1.45;
}

.lesson-footer {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  display: flex;
  justify-content: flex-end;
  margin-top: 0;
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

  .button {
    padding: 8px 12px;
    font-size: 0.78rem;
  }
}
</style>
