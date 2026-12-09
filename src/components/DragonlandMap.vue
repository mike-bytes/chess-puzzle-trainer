<template>
  <main class="dragonland">
    <p class="encouragement">Every great dragon starts somewhere! ♡</p>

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
                  chessPieces[index % chessPieces.length]
                }}</template>
              </span>

              <span class="marker-title">{{ lesson.title }}</span>
            </button>
          </div>
        </section>
      </div>

      <section v-if="selectedLesson" class="lesson-panel">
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

    <p class="encouragement scroll-hint">← Explore the map →</p>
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
      isDragging: false,
      dragStartX: 0,
      scrollStartLeft: 0,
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

  methods: {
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
  width: 100%;
  min-width: 0;
  aspect-ratio: 3 / 2;
  border: 3px solid #d9c9e9;
  border-radius: 22px;
  background-size: contain;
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
    height: calc(100dvh - 180px);
    min-height: 300px;
    overflow-x: auto;
    overflow-y: hidden;
    border-radius: 15px;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x;
  }

  .map {
    width: auto;
    min-width: 0;
    height: 100%;
    aspect-ratio: 3 / 2;
    border-radius: 15px;
    background-size: contain;
    background-repeat: no-repeat;
    background-position: left center;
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
