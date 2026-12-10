<template>
  <main class="dragonland">
    <div class="map-container">
      <div
        ref="mapScroll"
        class="map-scroll"
        :class="{ dragging: isDragging }"
        @mousedown="startMapDrag"
        @mousemove="dragMap"
        @mouseup="stopMapDrag"
        @mouseleave="stopMapDrag"
        @wheel="stopAutoScroll"
        @touchstart="stopAutoScroll"
        @pointerdown="stopAutoScroll"
      >
        <section
          class="map"
          :style="{ backgroundImage: `url(${mapImageUrl})` }"
        >
          <div class="map-overlay" />

          <button
            type="button"
            class="map-theme-toggle"
            :aria-pressed="isChristmasMap"
            @click="$emit('christmas-theme-change', !isChristmasMap)"
          >
            <span>{{ isChristmasMap ? '☀️' : '❄️' }}</span>
            {{ isChristmasMap ? 'Original' : 'Christmas' }}
          </button>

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
            {{
              chessPieces[lessons.indexOf(selectedLesson) % chessPieces.length]
            }}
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
    isChristmasMap: {
      type: Boolean,
      default: false,
    },
  },

  emits: ['select-lesson', 'christmas-theme-change'],

  data() {
    return {
      selectedId: this.currentLessonId,
      isDragging: false,
      dragStartX: 0,
      scrollStartLeft: 0,
      scrollAnimationFrame: null,
      chessPieces: ['♟', '♞', '♝', '♜', '♛'],
      markerPositions: [
        { left: '13%', top: '67%' },
        { left: '10%', top: '40%' },
        { left: '25%', top: '53%' },
        { left: '33%', top: '49%' },
        { left: '40%', top: '44%' },
        { left: '51%', top: '30%' },
        { left: '64%', top: '33%' },
        { left: '74%', top: '40%' },
        { left: '85%', top: '38%' },
        { left: '89%', top: '58%' },
        { left: '84%', top: '69%' },
        { left: '74%', top: '70%' },
        { left: '63%', top: '70%' },
        { left: '52%', top: '69%' },
        { left: '37%', top: '69%' },
      ],
    };
  },

  computed: {
    mapImageUrl() {
      const imageName = this.isChristmasMap
        ? 'dragonland-christmas.png'
        : 'dragonland-map.png';

      return `${import.meta.env.BASE_URL}images/${imageName}`;
    },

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

  beforeUnmount() {
    if (this.scrollAnimationFrame !== null) {
      cancelAnimationFrame(this.scrollAnimationFrame);
    }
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

      const destination = Math.max(
        0,
        Math.min(targetScrollLeft, maxScrollLeft)
      );

      if (this.scrollAnimationFrame !== null) {
        cancelAnimationFrame(this.scrollAnimationFrame);
      }

      const startPosition = scrollContainer.scrollLeft;
      const distance = destination - startPosition;
      const duration = 900;
      let startTime = null;

      const animateScroll = (timestamp) => {
        if (startTime === null) {
          startTime = timestamp;
        }

        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-in-out for a gradual start and finish.
        const easedProgress =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        scrollContainer.scrollLeft = startPosition + distance * easedProgress;

        if (progress < 1) {
          this.scrollAnimationFrame = requestAnimationFrame(animateScroll);
        } else {
          this.scrollAnimationFrame = null;
        }
      };

      this.scrollAnimationFrame = requestAnimationFrame(animateScroll);
    },

    startMapDrag(event) {
      if (event.button !== 0) return;

      // Allow lesson markers and the theme toggle to receive normal clicks.
      if (
        event.target.closest('.lesson-marker') ||
        event.target.closest('.map-theme-toggle')
      ) {
        return;
      }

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

    stopAutoScroll() {
      if (this.scrollAnimationFrame !== null) {
        cancelAnimationFrame(this.scrollAnimationFrame);
        this.scrollAnimationFrame = null;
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

.map-theme-toggle {
  position: absolute;
  z-index: 5;
  right: 16px;
  top: 16px;
  bottom: auto;
  left: auto;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px 15px;
  border: 1px solid rgb(213 196 229 / 90%);
  border-radius: 22px;
  background: rgb(255 255 255 / 94%);
  color: #57496c;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 800;
  box-shadow: 0 3px 10px rgb(65 46 85 / 20%);
  cursor: pointer;
  transition:
    transform 0.2s ease,
    background 0.2s ease;
  user-select: none;
}

.map-theme-toggle:hover {
  transform: translateY(-2px);
  background: #fff;
}

.map-theme-toggle:active {
  transform: translateY(0);
}

.map-theme-toggle:focus-visible {
  outline: 3px solid #70538f;
  outline-offset: 3px;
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
  border-color: rgb(255 255 255 / 60%);
  background: #48a99b;
  color: #ffffff;
  font-size: 1.5rem;
  animation: current-marker-glow 1.8s ease-in-out infinite;
}

@keyframes current-marker-glow {
  0%,
  100% {
    box-shadow:
      0 7px 0 #28776e,
      0 0 0 4px rgb(72 169 155 / 30%),
      0 0 12px 6px rgb(72 169 155 / 45%);
  }

  50% {
    box-shadow:
      0 7px 0 #28776e,
      0 0 0 6px rgb(100 210 190 / 45%),
      0 0 20px 10px rgb(72 169 155 / 65%);
  }
}

.lesson-marker.locked .marker-icon {
  border-color: rgb(65 58 75 / 30%);
  background: #77717f;
  color: #ffffff;
  box-shadow:
    0 6px 0 #514b59,
    0 8px 9px rgb(45 38 55 / 25%);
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
  border-color: rgb(255 255 255 / 35%);
  background: #79aaa2;
  color: #ffffff;
  box-shadow:
    0 6px 0 #527f79,
    0 8px 9px rgb(45 75 70 / 20%);
}

.lesson-marker.locked .marker-title {
  border-color: #d5cddc;
  background: #eeeaf2;
  color: #81768c;
}

.lesson-panel {
  position: fixed;
  z-index: 10;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);
  width: calc(100% - 48px);
  max-width: 400px;
  min-height: 75px;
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

  .map-theme-toggle {
    position: absolute;
    z-index: 5;
    right: 12px;
    top: 12px;
    bottom: auto;
    left: auto;
    padding: 9px 12px;
    font-size: 0.76rem;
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
    margin-top: 10px;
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
