<template>
  <main class="dragonland">
    <div class="map-scroll">
      <section class="map" :style="{ backgroundImage: `url(${mapImageUrl})` }">
        <div class="map-overlay"></div>

        <div class="marker-layer">
          <button
            v-for="(lesson, index) in lessons"
            :key="lesson.id"
            class="lesson-marker"
            :class="{
              completed: lesson.completed,
              current: lesson.id === selectedId,
              locked: !lesson.unlocked,
            }"
            :style="markerPositions[index]"
            :disabled="!lesson.unlocked"
            :aria-label="`${lesson.title}, ${
              lesson.completed
                ? 'completed'
                : !lesson.unlocked
                  ? 'locked'
                  : 'available'
            }`"
            @click="selectedId = lesson.id"
          >
            <span class="marker-icon">
              <template v-if="lesson.completed">✓</template>
              <template v-else-if="!lesson.unlocked">🔒</template>
              <template v-else>{{
                chessPieces[Math.floor(index / 3)]
              }}</template>
            </span>

            <span class="marker-title">{{ lesson.title }}</span>
          </button>
        </div>
      </section>
    </div>

    <section v-if="selectedLesson" class="lesson-panel">
      <span class="panel-label">
        {{ selectedLesson.completed ? 'COMPLETED' : 'YOUR NEXT ADVENTURE' }}
      </span>

      <div class="lesson-panel-content">
        <span class="panel-icon">
          {{ chessPieces[Math.floor(lessons.indexOf(selectedLesson) / 3)] }}
        </span>

        <div class="panel-details">
          <h2>{{ selectedLesson.title }}</h2>
          <p>{{ selectedLesson.description }}</p>
        </div>
      </div>

      <button
        class="start-button"
        @click="$emit('select-lesson', selectedLesson.id)"
      >
        Start →
      </button>
    </section>

    <p class="encouragement">Every great dragon starts somewhere! ♡</p>
  </main>
</template>

<script>
export default {
  name: 'DragonlandMap',

  props: {
    lessons: {
      type: Array,
      required: true,
    },
    currentLessonId: {
      type: String,
      default: null,
    },
  },

  emits: ['select-lesson'],

  data() {
    return {
      mapImageUrl: `${import.meta.env.BASE_URL}images/dragonland-map.png`,
      selectedId: this.currentLessonId,
      chessPieces: ['♟', '♞', '♝', '♜', '♛'],
      markerPositions: [
        { left: '6%', top: '70%' },
        { left: '13%', top: '62%' },
        { left: '22%', top: '55%' },
        { left: '31%', top: '50%' },
        { left: '40%', top: '44%' },
        { left: '49%', top: '40%' },
        { left: '59%', top: '38%' },
        { left: '70%', top: '42%' },
        { left: '83%', top: '40%' },
        { left: '95%', top: '48%' },
        { left: '90%', top: '61%' },
        { left: '80%', top: '70%' },
        { left: '68%', top: '73%' },
        { left: '54%', top: '70%' },
        { left: '39%', top: '73%' },
      ],
    };
  },

  computed: {
    selectedLesson() {
      return (
        this.lessons.find((lesson) => lesson.id === this.selectedId) ?? null
      );
    },
  },

  watch: {
    currentLessonId(lessonId) {
      if (lessonId) {
        this.selectedId = lessonId;
      }
    },
  },
};
</script>

<style scoped>
.dragonland {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: #494256;
}

.map-scroll {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: 22px;
  -webkit-overflow-scrolling: touch;
}

.map {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  min-width: 0;
  aspect-ratio: 3 / 2;
  border: 3px solid #d9c9e9;
  border-radius: 22px;
  background-size: 100% 100%;
  background-position: center;
}

.map-overlay {
  position: absolute;
  z-index: -1;
  inset: 0;
  background: rgb(250 247 252 / 8%);
  pointer-events: none;
}

.marker-layer {
  position: absolute;
  inset: 0;
}

.lesson-marker {
  position: absolute;
  z-index: 1;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #57496c;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.lesson-marker:not(:disabled):hover {
  z-index: 3;
  transform: translate(-50%, -50%) scale(1.12);
}

.lesson-marker:focus-visible {
  outline: 3px solid #70538f;
  outline-offset: 3px;
}

.marker-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #cbb8df;
  border-radius: 50%;
  background: rgb(255 255 255 / 96%);
  color: #8063a6;
  font-size: 1.35rem;
  font-weight: 900;
  box-shadow: 0 2px 5px rgb(65 46 85 / 20%);
}

.lesson-marker.completed .marker-icon {
  border-color: #91b982;
  background: #edf7e9;
  color: #639457;
}

.lesson-marker.current {
  z-index: 2;
}

.lesson-marker.current .marker-icon {
  width: 42px;
  height: 42px;
  border: 2px solid #9675c3;
  background: #f5eaff;
  color: #8060ad;
  box-shadow:
    0 0 0 3px rgb(150 117 195 / 22%),
    0 3px 7px rgb(65 46 85 / 20%);
  font-size: 1.5rem;
}

.lesson-marker.locked .marker-icon {
  border-color: #c8bfd0;
  background: #eae5ee;
  color: #82758e;
}

.marker-title {
  position: absolute;
  top: calc(100% + 2px);
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: 96px;
  padding: 3px 6px;
  border: 1px solid rgb(213 196 229 / 85%);
  border-radius: 7px;
  background: rgb(255 255 255 / 95%);
  color: #57496c;
  font-size: 0.6rem;
  font-weight: 800;
  line-height: 1.15;
  text-align: center;
  overflow-wrap: anywhere;
  box-shadow: 0 1px 4px rgb(65 46 85 / 10%);
  pointer-events: none;
}

.lesson-marker.completed .marker-title {
  border-color: #b6d0aa;
  background: #f1f8ed;
}

.lesson-marker.current .marker-title {
  border-color: #b49bd0;
  background: #f5eaff;
  color: #70538f;
}

.lesson-marker.locked .marker-title {
  border-color: #d5cddc;
  background: #eeeaf2;
  color: #81768c;
}

.lesson-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-rows: auto auto;
  align-items: center;
  column-gap: 14px;
  row-gap: 6px;
  padding: 12px 16px;
  border: 1px solid #eee0f0;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.panel-label {
  grid-column: 1 / -1;
  color: #998bad;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.lesson-panel-content {
  grid-column: 1;
  grid-row: 2;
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

.panel-details h2 {
  margin: 3px 0;
  font-size: 1.05rem;
}

.panel-details p {
  margin: 0;
  color: #81788b;
  font-size: 0.8rem;
}

.start-button {
  grid-column: 2;
  grid-row: 2;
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

.encouragement {
  margin: 0;
  text-align: center;
  color: #a99bc9;
  font-size: 0.85rem;
  font-weight: 700;
}

@media (max-width: 650px) {
  .map-scroll {
    border-radius: 15px;
  }

  .map {
    width: 600px;
    min-width: 600px;
    border-radius: 15px;
  }

  .marker-title {
    display: none;
  }

  .lesson-marker.current .marker-title {
    display: block;
    max-width: 76px;
    padding: 3px 5px;
    font-size: 0.58rem;
  }

  .lesson-panel {
    column-gap: 8px;
  }

  .start-button {
    padding: 10px 12px;
    font-size: 0.78rem;
  }
}

@media (max-width: 380px) {
  .lesson-panel {
    padding: 12px;
  }

  .start-button {
    padding: 10px 10px;
    font-size: 0.72rem;
  }
}
</style>
