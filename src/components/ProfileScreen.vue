<template>
  <section class="profile-screen">
    <header class="profile-header">
      <div class="dragon-avatar-wrapper">
        <img
          class="dragon-avatar"
          :src="selectedStage.image"
          :alt="`${selectedStage.name} dragon`"
        >
      </div>

      <div class="dragon-name-section">
        <template v-if="!editingName">
          <h2 @click="startEditing">
            {{ profile.name || 'Your Little Dragon' }}
          </h2>
          <button
            class="text-button"
            @click="startEditing"
          >
            Rename
          </button>
        </template>

        <form
          v-else
          class="rename-form"
          @submit.prevent="saveName"
        >
          <input
            ref="nameInput"
            v-model="editedName"
            type="text"
            maxlength="24"
            placeholder="Dragon's name"
            aria-label="Dragon name"
          >
          <div class="rename-actions">
            <button
              class="button button-primary"
              type="submit"
            >
              Save
            </button>
            <button
              class="button button-secondary"
              type="button"
              @click="cancelEditing"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </header>

    <section class="profile-card">
      <h2>Dragon Intelligence</h2>
      <p class="intelligence-level">
        {{ progressionStage.name }}
      </p>

      <div
        class="progress-track"
        role="progressbar"
        :aria-valuenow="profile.progressPercent"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`Progress toward next intelligence level: ${profile.progressPercent}%`"
      >
        <div
          class="progress-fill"
          :style="{ width: `${profile.progressPercent}%` }"
        />
      </div>

      <p
        v-if="profile.nextLevel"
        class="progress-hint"
      >
        {{ profile.snacksToNextLevel }} more snacks needed for the next level
      </p>
      <p
        v-else
        class="progress-hint"
      >
        Your dragon has mastered every intelligence level!
      </p>
    </section>

    <section class="profile-card snack-card">
      <div>
        <h2>Dragon Snacks</h2>
        <p class="snack-description">
          Snacks earned through puzzle solving
        </p>
      </div>
      <div class="snack-total">
        <span class="snack-icon">🍪</span>
        <span>{{ profile.snacks }}</span>
      </div>
    </section>

    <section class="profile-card evolution-card">
      <h2>Dragon Appearances</h2>
      <p class="section-description">
        Unlock new appearances as your dragon grows. You can switch between any
        appearance you've unlocked!
      </p>

      <div class="evolution-list">
        <div
          v-for="stage in evolutionStages"
          :key="stage.name"
          class="evolution-row"
          :class="{
            'stage-current': stage.current,
            'stage-selected': stage.selected,
            'stage-locked': !stage.reached,
          }"
        >
          <div
            v-if="stage.reached"
            class="stage-avatar-wrapper"
          >
            <img
              :src="stage.image"
              :alt="`${stage.name} dragon`"
              class="stage-avatar"
            >
          </div>

          <div
            v-else
            class="stage-avatar-wrapper mystery-avatar"
            aria-label="Mystery dragon stage"
          >
            <span aria-hidden="true">?</span>
          </div>

          <div class="stage-details">
            <div class="stage-title-row">
              <h3>{{ stage.name }}</h3>

              <span
                v-if="stage.selected"
                class="stage-status selected-status"
              >
                Selected
              </span>

              <span
                v-if="!stage.reached"
                class="stage-status locked-status"
              >
                Locked
              </span>
            </div>

            <p>{{ stage.snacks.toLocaleString() }} Dragon Snacks</p>

            <button
              v-if="stage.reached && !stage.selected"
              class="stage-select-button"
              type="button"
              @click="$emit('select-stage', stage.index)"
            >
              Select appearance
            </button>

            <span
              v-else-if="stage.selected"
              class="stage-selected-label"
            >
              Current appearance
            </span>

            <p
              v-else
              class="stage-unlock-hint"
            >
              Earn {{ (stage.snacks - profile.snacks).toLocaleString() }}
              more snacks to unlock
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="profile-card achievements-card">
      <h2>Puzzle Ratings</h2>
      <p class="section-description">
        Your performance ratings based on the difficulty of puzzles you solve.
        Clean solves increase your rating, while solves with mistakes decrease
        it.
      </p>

      <div class="overall-rating">
        <div class="overall-rating-main">
          <span class="rating-label">Overall Rating</span>
          <strong>{{ overallRating.rating }}</strong>
        </div>

        <div class="overall-rating-details">
          <div>
            <span>Highest rating</span>
            <strong>{{ overallRating.highestRating }}</strong>
          </div>
          <div>
            <span>Highest puzzle solved cleanly</span>
            <strong>
              {{ overallRating.highestPuzzleRatingSolved ?? '—' }}
            </strong>
          </div>
        </div>
      </div>

      <h3 class="theme-ratings-title">
        Theme Ratings
      </h3>
      <p class="section-description">
        Current and highest ratings for each chess theme.
      </p>

      <div
        v-if="themeRatings.length"
        class="theme-list"
      >
        <div class="theme-row theme-header">
          <span class="theme-name">Theme</span>
          <span class="rating-column">
            <span>Current</span>
            <span>Highest</span>
          </span>
        </div>

        <div
          v-for="item in formattedThemeRatings"
          :key="item.theme"
          class="theme-row"
        >
          <span class="theme-name">
            {{ item.theme }}
          </span>
          <span class="rating-column">
            <span class="theme-rating">
              {{ item.hasBeenPlayed ? item.rating : '—' }}
            </span>
            <span class="theme-rating">
              {{ item.hasBeenPlayed ? item.highestRating : '—' }}
            </span>
          </span>
        </div>
      </div>

      <p
        v-else
        class="empty-message"
      >
        Your theme ratings will appear here as you play puzzles.
      </p>
    </section>
  </section>
</template>

<script>
import { THEME_TITLES } from '../constants/puzzleThemes.js';

const baseUrl = import.meta.env.BASE_URL;

export default {
  name: 'ProfileScreen',

  props: {
    profile: {
      type: Object,
      required: true,
    },
    overallRating: {
      type: Object,
      required: true,
    },
    themeRatings: {
      type: Array,
      default: () => [],
    },
  },

  emits: ['back', 'rename', 'select-stage'],

  data() {
    return {
      editingName: false,
      editedName: '',
    };
  },

  computed: {
    themeNames() {
      return THEME_TITLES;
    },

    formattedThemeRatings() {
      return this.themeRatings.map((item) => ({
        ...item,
        theme: THEME_TITLES[item.theme] ?? item.theme,
        hasBeenPlayed: item.puzzlesPlayed > 0,
      }));
    },

    evolutionStages() {
      const stages = [
        {
          name: 'Hatchling',
          snacks: 0,
          image: `${baseUrl}images/dragons/hatchling.png`,
        },
        {
          name: 'Curious',
          snacks: 75,
          image: `${baseUrl}images/dragons/curious.png`,
        },
        {
          name: 'Quick Learner',
          snacks: 200,
          image: `${baseUrl}images/dragons/quick-learner.png`,
        },
        {
          name: 'Clever Thinker',
          snacks: 400,
          image: `${baseUrl}images/dragons/clever-thinker.png`,
        },
        {
          name: 'Rising Star',
          snacks: 700,
          image: `${baseUrl}images/dragons/rising-star.png`,
        },
        {
          name: 'Chess Champion',
          snacks: 1000,
          image: `${baseUrl}images/dragons/chess-champion.png`,
        },
      ];

      return stages.map((stage, index) => ({
        ...stage,
        index,
        reached: this.profile.snacks >= stage.snacks,
        current: this.profile.levelIndex === index,
        selected: this.selectedStageIndex === index,
      }));
    },

    selectedStageIndex() {
      const index = this.profile.selectedStageIndex;

      if (
        Number.isInteger(index) &&
        index >= 0 &&
        index <= this.profile.levelIndex
      ) {
        return index;
      }

      return this.profile.levelIndex ?? 0;
    },

    selectedStage() {
      return (
        this.evolutionStages[this.selectedStageIndex] ?? this.evolutionStages[0]
      );
    },

    progressionStage() {
      return (
        this.evolutionStages[this.profile.levelIndex] ?? this.evolutionStages[0]
      );
    },
  },

  methods: {
    startEditing() {
      this.editedName = this.profile.name || '';
      this.editingName = true;

      this.$nextTick(() => {
        this.$refs.nameInput?.focus();
      });
    },

    saveName() {
      const name = this.editedName.trim();

      if (!name) return;

      this.$emit('rename', name);
      this.editingName = false;
    },

    cancelEditing() {
      this.editingName = false;
      this.editedName = '';
    },
  },
};
</script>

<style scoped>
.profile-screen {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 650px;
  margin: 0 auto;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background: #f5f0fa;
  border: 1px solid #e8dff0;
  border-radius: 16px;
}

.dragon-avatar-wrapper {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 360px;
  height: 360px;
  overflow: visible;
  border: none;
  border-radius: 0;
  background: transparent;
}

.dragon-avatar {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform: none;
}

.dragon-name-section {
  min-width: 0;
  text-align: center;
}

.dragon-name-section h2 {
  margin: 0 0 6px;
  color: #604b7e;
  font-size: 1.5rem;
  overflow-wrap: anywhere;
}

.dragon-level {
  margin: 10px 0 0;
  color: #806b9c;
  font-size: 0.9rem;
  font-weight: 700;
}

.text-button {
  padding: 0;
  border: none;
  background: transparent;
  color: #806b9c;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

.rename-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rename-form input {
  width: 100%;
  max-width: 220px;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #d9cce7;
  border-radius: 8px;
  font: inherit;
}

.rename-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.profile-card {
  padding: 16px;
  background: #fff;
  border: 1px solid #eee7f3;
  border-radius: 14px;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.profile-card h2 {
  margin: 0 0 12px;
  color: #604b7e;
  font-size: 1rem;
}

.intelligence-level {
  margin: 0 0 12px;
  color: #806b9c;
  font-size: 1.1rem;
  font-weight: 800;
}

.progress-track {
  width: 100%;
  height: 9px;
  overflow: hidden;
  border-radius: 999px;
  background: #f8edcf;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: #e6b94f;
  transition: width 0.3s ease;
}

.progress-hint {
  margin: 8px 0 0;
  color: #81788b;
  font-size: 0.8rem;
}

.snack-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.snack-card h2 {
  margin-bottom: 4px;
}

.snack-description,
.section-description {
  margin: 0;
  color: #81788b;
  font-size: 0.8rem;
  line-height: 1.4;
}

.snack-total {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #806b46;
  font-size: 1.3rem;
  font-weight: 800;
  white-space: nowrap;
}

.snack-icon {
  font-size: 1.5rem;
}

.evolution-card h2,
.achievements-card h2 {
  margin-bottom: 4px;
}

.evolution-list {
  display: flex;
  flex-direction: column;
  margin-top: 14px;
}

.evolution-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f0ebf4;
}

.evolution-row:last-child {
  border-bottom: none;
}

.stage-avatar-wrapper {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 168px;
  height: 168px;
  overflow: visible;
  border: none;
  border-radius: 0;
  background: transparent;
}

.stage-avatar {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform: none;
}

.mystery-avatar {
  background: #f0eaf7;
  color: #806b9c;
}

.mystery-avatar span {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
}

.stage-details {
  flex: 1;
  min-width: 0;
}

.stage-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.stage-title-row h3 {
  margin: 0;
  color: #604b7e;
  font-size: 0.9rem;
}

.stage-details p {
  margin: 4px 0 0;
  color: #81788b;
  font-size: 0.75rem;
}

.stage-status {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.65rem;
  font-weight: 800;
}

.current-status {
  background: #eee6f7;
  color: #70538f;
}

.selected-status {
  background: #edf5e9;
  color: #66845c;
}

.locked-status {
  background: #f2f0f3;
  color: #99919e;
}

.stage-locked .stage-details h3 {
  color: #99919e;
}

.stage-current {
  margin: 2px -8px;
  padding-right: 8px;
  padding-left: 8px;
  border-radius: 10px;
}

.stage-selected {
  border-left: 3px solid #9383b5;
  padding-left: 9px;
}

.stage-select-button {
  margin-top: 8px;
  padding: 6px 11px;
  border: 1px solid #d9cce7;
  border-radius: 16px;
  background: #f5f0fa;
  color: #70538f;
  font: inherit;
  font-size: 0.72rem;
  font-weight: 800;
  cursor: pointer;
}

.stage-select-button:hover {
  background: #eee6f7;
}

.stage-selected-label {
  display: inline-block;
  margin-top: 8px;
  color: #66845c;
  font-size: 0.72rem;
  font-weight: 800;
}

.stage-unlock-hint {
  color: #99919e !important;
}

.overall-rating {
  margin-top: 16px;
  padding: 16px;
  border-radius: 12px;
  background: #f5f0fa;
}

.overall-rating-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid #e8dff0;
}

.rating-label {
  color: #604b7e;
  font-size: 0.95rem;
  font-weight: 800;
}

.overall-rating-main strong {
  color: #70538f;
  font-size: 1.8rem;
}

.overall-rating-details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding-top: 14px;
}

.overall-rating-details div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.overall-rating-details span {
  color: #81788b;
  font-size: 0.72rem;
  line-height: 1.3;
}

.overall-rating-details strong {
  color: #604b7e;
  font-size: 1rem;
}

.theme-ratings-title {
  margin: 20px 0 4px;
  color: #604b7e;
  font-size: 0.95rem;
}

.theme-list {
  display: flex;
  flex-direction: column;
  margin-top: 12px;
}

.theme-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #f0ebf4;
}

.theme-row:last-child {
  border-bottom: none;
}

.theme-header {
  padding-top: 0;
}

.theme-header .theme-name,
.theme-header .rating-column {
  color: #81788b;
  font-size: 0.72rem;
  font-weight: 800;
}

.theme-name {
  color: #494256;
  font-size: 0.88rem;
  font-weight: 600;
}

.rating-column {
  display: grid;
  grid-template-columns: repeat(2, 64px);
  gap: 8px;
  flex-shrink: 0;
  text-align: right;
}

.theme-rating {
  color: #806b9c;
  font-size: 0.88rem;
  font-weight: 800;
}

.empty-message {
  margin: 12px 0 0;
  color: #81788b;
  font-size: 0.85rem;
}

.button {
  padding: 8px 14px;
  border: none;
  border-radius: 20px;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 800;
  cursor: pointer;
}

.button-primary {
  background: #9383b5;
  color: white;
}

.button-secondary {
  background: #eee8f2;
  color: #604b7e;
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid #70538f;
  outline-offset: 3px;
}

@media (max-width: 480px) {
  .profile-screen {
    gap: 12px;
  }

  .profile-title {
    font-size: 1.25rem;
  }

  .profile-header {
    gap: 12px;
    padding: 14px;
  }

  .dragon-avatar-wrapper {
    width: 280px;
    height: 280px;
  }

  .dragon-name-section h2 {
    font-size: 1.2rem;
  }

  .profile-card {
    padding: 13px;
  }

  .stage-avatar-wrapper {
    width: 144px;
    height: 144px;
  }

  .rating-column {
    grid-template-columns: repeat(2, 52px);
    gap: 4px;
  }

  .theme-name {
    font-size: 0.82rem;
  }

  .overall-rating {
    padding: 12px;
  }

  .overall-rating-details {
    gap: 8px;
  }
}
</style>
