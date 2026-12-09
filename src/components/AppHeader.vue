<template>
  <header class="app-header">
    <div class="header-content">
      <div class="header-left">
        <button
          v-if="currentScreen !== 'dragonland'"
          class="header-back-button"
          @click="$emit('back')"
        >
          ❮
        </button>

        <div class="header-brand">
          <h1>
            {{
              currentScreen === 'dragon-profile'
                ? 'My Little Dragon'
                : 'Little Dragon Chess'
            }}
          </h1>
        </div>
      </div>

      <button
        v-if="currentScreen === 'dragonland' && profile"
        class="dragon-profile-button"
        aria-label="Open dragon profile"
        @click="$emit('open-profile')"
      >
        <img
          :src="currentStage.image"
          :alt="`${currentStage.name} dragon`"
        >
        <span class="dragon-profile-info">
          <strong>{{ profile.name || 'My Little Dragon' }}</strong>
          <small>{{ currentStage.name }} · 🍪 {{ profile.snacks }}</small>
        </span>
      </button>
    </div>
  </header>
</template>

<script>
const baseUrl = import.meta.env.BASE_URL;

export default {
  name: 'AppHeader',

  props: {
    currentScreen: {
      type: String,
      required: true,
    },
    profile: {
      type: Object,
      default: null,
    },
  },

  emits: ['back', 'open-profile'],

  computed: {
    currentStage() {
      const stages = [
        {
          name: 'Hatchling',
          image: `${baseUrl}images/dragons/hatchling.png`,
        },
        {
          name: 'Curious',
          image: `${baseUrl}images/dragons/curious.png`,
        },
        {
          name: 'Quick Learner',
          image: `${baseUrl}images/dragons/quick-learner.png`,
        },
        {
          name: 'Clever Thinker',
          image: `${baseUrl}images/dragons/clever-thinker.png`,
        },
        {
          name: 'Rising Star',
          image: `${baseUrl}images/dragons/rising-star.png`,
        },
        {
          name: 'Chess Champion',
          image: `${baseUrl}images/dragons/chess-champion.png`,
        },
      ];

      const selectedIndex =
        this.profile?.selectedStageIndex ?? this.profile?.levelIndex ?? 0;

      return stages[selectedIndex] ?? stages[0];
    },
  },
};
</script>

<style scoped>
.app-header {
  height: 50px;
  display: flex;
  align-items: center;
  background: #8275a9;
  color: white;
  padding: 0 14px;
}

.header-content {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.header-left {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-brand {
  min-width: 0;
  display: flex;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1.2;
}

.header-back-button {
  flex-shrink: 0;
  padding: 5px 13px;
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

.dragon-profile-button {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 3px 9px 3px 4px;
  border: 1px solid rgb(255 255 255 / 35%);
  border-radius: 22px;
  background: rgb(255 255 255 / 15%);
  color: white;
  font-family: inherit;
  cursor: pointer;
}

.dragon-profile-button:hover {
  background: rgb(255 255 255 / 25%);
}

.dragon-profile-button img {
  width: 36px;
  height: 36px;
  object-fit: contain;
  border-radius: 0;
  background: transparent;
}

.dragon-profile-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  line-height: 1.1;
}

.dragon-profile-info strong {
  max-width: 110px;
  overflow: hidden;
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dragon-profile-info small {
  font-size: 0.6rem;
  opacity: 0.9;
}

.header-back-button:focus-visible,
.dragon-profile-button:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}

@media (max-width: 480px) {
  .app-header {
    padding: 0 10px;
  }

  .header-content,
  .header-left {
    gap: 8px;
  }

  .header-content h1 {
    font-size: 0.9rem;
  }

  .header-back-button {
    padding: 5px 9px;
    font-size: 0.68rem;
  }

  .dragon-profile-button {
    gap: 5px;
    padding-right: 7px;
  }

  .dragon-profile-button img {
    width: 32px;
    height: 32px;
  }
}
</style>
