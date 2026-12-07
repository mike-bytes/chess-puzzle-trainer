<template>
  <main class="dragonland">
    <section class="map">
      <div class="map-overlay"></div>

      <div class="map-heading">
        <h2>Explore the World</h2>
        <p>Choose your next adventure!</p>
      </div>

      <div class="lesson-grid">
        <button
          v-for="lesson in lessons"
          :key="lesson.id"
          class="lesson-marker"
          :class="{
            completed: lesson.completed,
            current: lesson.id === selectedId,
            locked: !lesson.unlocked,
          }"
          :disabled="!lesson.unlocked"
          @click="selectedId = lesson.id"
        >
          <span class="marker-icon">
            <template v-if="lesson.completed">✓</template>
            <template v-else-if="!lesson.unlocked">🔒</template>
            <template v-else>★</template>
          </span>

          <span class="marker-number">{{ lesson.order }}</span>
          <span class="marker-title">{{ lesson.title }}</span>

          <span v-if="lesson.completed" class="marker-status"> Completed </span>
          <span v-else-if="!lesson.unlocked" class="marker-status">
            Locked
          </span>
          <span v-else-if="lesson.id === selectedId" class="marker-status">
            Selected
          </span>
        </button>
      </div>
    </section>

    <section v-if="selectedLesson" class="lesson-panel">
      <div class="lesson-panel-content">
        <span class="panel-icon">
          {{ selectedLesson.completed ? '🏆' : '🐉' }}
        </span>

        <div class="panel-details">
          <span class="panel-label">
            {{
              selectedLesson.completed
                ? 'COMPLETED LESSON'
                : 'YOUR NEXT ADVENTURE'
            }}
          </span>

          <h2>{{ selectedLesson.title }}</h2>
          <p>{{ selectedLesson.description }}</p>
        </div>
      </div>

      <div class="panel-footer">
        <span class="completion-count">
          {{ completedLessons }} / {{ lessons.length }} completed
        </span>

        <button
          class="start-button"
          @click="$emit('select-lesson', selectedLesson.id)"
        >
          {{ selectedLesson.completed ? 'Replay Lesson' : 'View Lesson' }}
          <span>→</span>
        </button>
      </div>
    </section>

    <p class="encouragement">Every great dragon starts somewhere! ♡</p>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  lessons: {
    type: Array,
    required: true,
  },
  currentLessonId: {
    type: String,
    default: null,
  },
});

defineEmits(['select-lesson']);

const selectedId = ref(props.currentLessonId);

watch(
  () => props.currentLessonId,
  (lessonId) => {
    if (lessonId) selectedId.value = lessonId;
  }
);

const selectedLesson = computed(
  () => props.lessons.find((lesson) => lesson.id === selectedId.value) ?? null
);

const completedLessons = computed(
  () => props.lessons.filter((lesson) => lesson.completed).length
);
</script>

<style scoped>
.dragonland {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: #494256;
}

.map {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 650px;
  padding: 22px;
  border: 3px solid #d9c9e9;
  border-radius: 22px;
  background-image: url('/images/dragonland-placeholder.png');
  background-size: cover;
  background-position: center;
}

.map-overlay {
  position: absolute;
  z-index: -1;
  inset: 0;
  background: rgb(250 247 252 / 38%);
}

.map-heading {
  text-align: center;
  margin-bottom: 22px;
}

.map-heading h2 {
  margin: 0;
  color: #604b7e;
  font-size: 1.8rem;
  text-shadow: 0 1px 3px white;
}

.map-heading p {
  margin: 4px 0;
  color: #625574;
  font-weight: 700;
}

.lesson-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(125px, auto));
  gap: 12px;
  align-items: center;
}

.lesson-marker {
  min-width: 0;
  min-height: 112px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 5px;
  border: 2px solid #d5c4e5;
  border-radius: 18px;
  background: rgb(255 255 255 / 93%);
  color: #57496c;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 9px rgb(65 46 85 / 15%);
  transition: transform 0.2s ease;
}

.lesson-marker:not(:disabled):hover {
  transform: translateY(-4px);
}

.lesson-marker.completed {
  border-color: #9cbd91;
  background: #f1f8ed;
}

.lesson-marker.current {
  border: 3px solid #9675c3;
  background: #f5eaff;
  box-shadow: 0 0 0 4px rgb(150 117 195 / 20%);
}

.lesson-marker.locked {
  opacity: 0.72;
  background: #eeeaf2;
  cursor: not-allowed;
}

.marker-icon {
  font-size: 1.25rem;
  font-weight: 900;
  color: #9274bb;
}

.completed .marker-icon {
  color: #6e9b65;
}

.marker-number {
  font-size: 0.7rem;
  font-weight: 800;
  color: #93869f;
}

.marker-title {
  font-size: 0.76rem;
  font-weight: 800;
  line-height: 1.2;
  text-align: center;
  overflow-wrap: anywhere;
}

.marker-status {
  font-size: 0.62rem;
  font-weight: 800;
  color: #7b6993;
}

.lesson-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px;
  border: 1px solid #eee0f0;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.lesson-panel-content {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.panel-icon {
  font-size: 2rem;
}

.panel-details {
  min-width: 0;
}

.panel-label {
  color: #998bad;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.panel-details h2 {
  margin: 3px 0;
  font-size: 1.05rem;
}

.panel-details p {
  margin: 0;
  color: #81788b;
  font-size: 0.8rem;
}

.panel-footer {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}

.completion-count {
  color: #81788b;
  font-size: 0.75rem;
  font-weight: 800;
  white-space: nowrap;
}

.start-button {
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

.start-button span {
  margin-left: 5px;
}

.encouragement {
  margin: 0;
  text-align: center;
  color: #a99bc9;
  font-size: 0.85rem;
  font-weight: 700;
}

@media (max-width: 650px) {
  .map {
    min-height: auto;
    padding: 16px 10px;
    background-position: center;
  }

  .map-heading h2 {
    font-size: 1.5rem;
  }

  .lesson-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: none;
    gap: 9px;
  }

  .lesson-marker {
    min-height: 100px;
    padding: 7px 4px;
    border-radius: 14px;
  }

  .marker-title {
    font-size: 0.7rem;
  }

  .lesson-panel {
    align-items: stretch;
    flex-direction: column;
  }

  .panel-footer {
    justify-content: space-between;
    width: 100%;
  }

  .start-button {
    width: auto;
  }
}

@media (max-width: 360px) {
  .lesson-grid {
    gap: 6px;
  }

  .lesson-marker {
    min-height: 92px;
  }

  .marker-title {
    font-size: 0.65rem;
  }

  .completion-count {
    font-size: 0.68rem;
  }
}
</style>
