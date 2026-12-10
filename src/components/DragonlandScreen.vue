<template>
  <main class="dragonland">
    <p class="encouragement">
      Every great dragon starts somewhere! ♡
    </p>

    <div class="map-container">
      <div
        ref="mapScroll"
        class="map-scroll"
        :class="{ dragging: isDragging }"
        @mousedown="startMapDrag"
        @mousemove="dragMap"
        @mouseup="stopMapDrag"
        @mouseleave="stopMapDrag"
      >
        <section
          class="map"
          :style="{ backgroundImage: `url(${mapImageUrl})` }"
        >
          <div class="map-overlay" />

          <div class="marker-layer">
            <button
              v-for="(lesson, index) in lessons"
              :key="lesson.id"
              class="lesson-marker"
              :class="{
                completed: lesson.completed,
                current: lesson.id === selectedId,
                next:
                  lesson.unlocked &&
                  !lesson.completed &&
                  lesson.id !== selectedId,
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
              @click="selectLesson(lesson.id, $event)"
            >
              <span class="marker-icon">
                <template v-if="lesson.completed">✓</template>
                <template v-else-if="!lesson.unlocked">🔒</template>
                <template v-else>{{
                  chessPieces[index % chessPieces.length]
                }}</template>
              </span>

              <span class="marker-title">{{ lesson.title }}</span>
            </button>
          </div>
        </section>
      </div>

      <section
        v-if="selectedLesson"
        class="lesson-panel"
      >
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
    </div>

    <p class="encouragement scroll-hint">
      ← Explore the map →
    </p>
  </main>
</template>

<script>
export default {
  name: 'DragonlandScreen',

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
      isDragging: false,
      dragStartX: 0,
      scrollStartLeft: 0,
      chessPieces: ['♟', '♞', '♝', '♜', '♛'],
      markerPositions: [
        { left: '11%', top: '70%' },
        { left: '10%', top: '54%' },
        { left: '21%', top: '53%' },
        { left: '30%', top: '49%' },
        { left: '39%', top: '44%' },
        { left: '49%', top: '40%' },
        { left: '62%', top: '37%' },
        { left: '74%', top: '40%' },
        { left: '85%', top: '38%' },
        { left: '94%', top: '48%' },
        { left: '90%', top: '61%' },
        { left: '77%', top: '70%' },
        { left: '65%', top: '70%' },
        { left: '52%', top: '68%' },
        { left: '38%', top: '70%' },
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

  methods: {
    selectLesson(lessonId, event) {
      this.selectedId = lessonId;

      const scrollContainer = this.$refs.mapScroll;
      const marker = event.currentTarget;

      if (!scrollContainer || !marker) return;

      const containerRect = scrollContainer.getBoundingClientRect();
      const markerRect = marker.getBoundingClientRect();

      const markerCenter =
        markerRect.left -
        containerRect.left +
        scrollContainer.scrollLeft +
        markerRect.width / 2;

      const targetScrollLeft = markerCenter - scrollContainer.clientWidth / 2;

      const maxScrollLeft =
        scrollContainer.scrollWidth - scrollContainer.clientWidth;

      scrollContainer.scrollTo({
        left: Math.max(0, Math.min(targetScrollLeft, maxScrollLeft)),
        behavior: 'smooth',
      });
    },

    startMapDrag(event) {
      if (event.button !== 0) return;

      // Allow lesson markers to receive normal clicks.
      if (event.target.closest('.lesson-marker')) return;

      const scrollContainer = this.$refs.mapScroll;
      if (!scrollContainer) return;

      this.isDragging = true;
      this.dragStartX = event.clientX;
      this.scrollStartLeft = scrollContainer.scrollLeft;

      event.preventDefault();
    },

    dragMap(event) {
      if (!this.isDragging) return;

      const scrollContainer = this.$refs.mapScroll;
      if (!scrollContainer) return;

      const distance = event.clientX - this.dragStartX;
      scrollContainer.scrollLeft = this.scrollStartLeft - distance;
    },

    stopMapDrag() {
      this.isDragging = false;
    },
  },
};
</script>

<style scoped>
.dragonland {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #494256;
}

.map-container {
  position: relative;
  width: 100%;
  min-width: 0;
}

.map-scroll {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: 22px;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-x;
  cursor: grab;
  user-select: none;
}

.map-scroll.dragging {
  cursor: grabbing;
}

.map {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: min(100%, calc((100dvh - 220px) * 1.499));
  height: auto;
  aspect-ratio: 1535 / 1024;
  background-size: 100% 100%;
  border: 3px solid #d9c9e9;
  border-radius: 22px;
  margin: 0 auto;
  background-repeat: no-repeat;
  background-position: center;
  touch-action: pan-x;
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
  position: relative;
  overflow: hidden;
  width: 38px;
  height: 32px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgb(112 75 155 / 18%);
  border-radius: 50%;
  background: #e2d1f3;
  color: #705092;
  font-size: 1.35rem;
  font-weight: 900;
  text-shadow: 0 1px 1px rgb(255 255 255 / 40%);
  box-shadow:
    inset 0 -3px 4px rgb(112 75 155 / 18%),
    0 6px 0 #9878bc,
    0 8px 9px rgb(65 46 85 / 22%);
}

.marker-icon::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 6px;
  width: 20px;
  height: 6px;
  border-radius: 50%;
  background: rgb(255 255 255 / 25%);
  filter: blur(2px);
  pointer-events: none;
}

.lesson-marker.completed .marker-icon {
  border-color: rgb(74 132 64 / 20%);
  background: #d1e8c7;
  color: #4d8744;
  box-shadow:
    0 6px 0 #77a36c,
    0 8px 9px rgb(65 85 46 / 20%);
}

.lesson-marker.current {
  z-index: 2;
}

.lesson-marker.current .marker-icon {
  width: 44px;
  height: 37px;
  border-color: rgb(112 75 155 / 22%);
  background: #e5d2f7;
  color: #704b9d;
  font-size: 1.5rem;
  box-shadow:
    0 7px 0 #8965b2,
    0 9px 10px rgb(65 46 85 / 25%),
    0 0 0 4px rgb(150 117 195 / 20%);
}

.lesson-marker.locked .marker-icon {
  border-color: rgb(100 85 115 / 18%);
  background: #ded7e5;
  color: #82758e;
  box-shadow:
    0 6px 0 #aaa0b5,
    0 8px 9px rgb(65 46 85 / 18%);
}

.lesson-marker:active:not(:disabled) .marker-icon {
  transform: translateY(4px);
  box-shadow:
    0 2px 0 #9878bc,
    0 3px 4px rgb(65 46 85 / 18%);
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

.lesson-marker.next .marker-icon {
  border-color: rgb(65 135 119 / 25%);
  background: #bfe5dc;
  color: #397d6d;
  box-shadow:
    0 6px 0 #79ad9e,
    0 8px 9px rgb(65 85 75 / 20%);
}

.lesson-marker.locked .marker-title {
  border-color: #d5cddc;
  background: #eeeaf2;
  color: #81768c;
}

.lesson-panel {
  position: absolute;
  z-index: 5;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: 520px;
  height: 75px;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 14px;
  padding: 12px 16px;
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
  gap: 12px;
}

.panel-icon {
  flex-shrink: 0;
  font-size: 2rem;
}

.panel-details {
  min-width: 0;
  height: 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.panel-details h2 {
  margin: 0 0 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 1.05rem;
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

.encouragement {
  margin: 0;
  text-align: center;
  color: #a99bc9;
  font-size: 0.85rem;
  font-weight: 700;
}

.scroll-hint {
  display: none;
}

@media (max-width: 650px) {
  .map-scroll {
    width: 100%;
    height: calc(100dvh - 130px);
    min-height: 300px;
    overflow-x: auto;
    overflow-y: hidden;
    border-radius: 15px;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x;
  }

  .map {
    position: relative;
    width: 850px;
    min-width: 850px;
    height: 567px;
    aspect-ratio: auto;
    border-radius: 15px;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    background-position: center;
  }

  .marker-title {
    display: block;
  }

  .lesson-marker.current .marker-title {
    display: block;
    max-width: 76px;
    padding: 3px 5px;
    font-size: 0.58rem;
  }

  .lesson-panel {
    width: calc(100% - 20px);
    bottom: 10px;
    padding: 10px 12px;
    column-gap: 8px;
  }

  .start-button {
    padding: 10px 12px;
    font-size: 0.78rem;
  }

  .scroll-hint {
    display: block;
  }
}

@media (max-width: 380px) {
  .lesson-panel {
    padding: 9px 10px;
  }

  .panel-details h2 {
    font-size: 0.95rem;
  }

  .panel-details p {
    font-size: 0.72rem;
  }

  .start-button {
    padding: 9px 10px;
    font-size: 0.72rem;
  }
}
</style>
