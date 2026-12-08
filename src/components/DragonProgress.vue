<template>
  <button
    type="button"
    class="dragon-progress"
    aria-label="Open dragon profile"
    @click="$emit('open-profile')"
  >
    <div class="dragon-content">
      <h2 class="dragon-name">
        {{ profile.name || 'Your Little Dragon' }}
      </h2>

      <div class="dragon-identity-column">
        <div class="dragon-avatar-wrapper" :class="`dragon-${companionState}`">
          <img
            class="dragon-avatar"
            :src="currentStage.image"
            :alt="`${currentStage.name} dragon`"
          />
        </div>

        <p class="dragon-level">{{ currentStage.name }}</p>
      </div>

      <div class="dragon-details-column">
        <p
          class="companion-message"
          :class="`message-${companionState}`"
          aria-live="polite"
        >
          {{ companionMessage }}
        </p>

        <div class="snack-balance">
          <span class="snack-icon">🍪</span>
          <span>{{ profile.snacks }} Snacks</span>
        </div>

        <div class="progress-section">
          <div
            class="progress-track"
            role="progressbar"
            :aria-valuenow="profile.progressPercent"
            aria-valuemin="0"
            aria-valuemax="100"
            :aria-label="
              profile.nextLevel
                ? 'Progress toward next level'
                : 'Maximum level reached'
            "
          >
            <div
              class="progress-fill"
              :style="{ width: `${profile.progressPercent}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </button>
</template>

<script>
const baseUrl = import.meta.env.BASE_URL;

export default {
  name: 'DragonProgress',

  props: {
    profile: {
      type: Object,
      required: true,
    },
    companionState: {
      type: String,
      default: 'curious',
      validator(value) {
        return [
          'curious',
          'thinking',
          'happy',
          'confused',
          'celebrating',
          'level-up',
        ].includes(value);
      },
    },
  },

  emits: ['open-profile'],

  computed: {
    evolutionStages() {
      return [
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
    },

    currentStage() {
      return (
        this.evolutionStages[this.profile.levelIndex] ?? this.evolutionStages[0]
      );
    },

    companionMessage() {
      const messages = {
        curious: 'Ready for another puzzle? 🤔',
        thinking: 'Hmm... let me think! 💭',
        happy: 'That was a great move! ✨',
        confused: "Oops! That's okay. Try again! 💜",
        celebrating: 'We did it! I’m so proud of us! 🎉',
        'level-up': 'I feel smarter! I learned something new! 🌟',
      };

      return messages[this.companionState];
    },
  },
};
</script>

<style scoped>
.dragon-progress {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 300px;
  box-sizing: border-box;
  margin: 0 auto;
  border: 1px solid #e8dff0;
  padding: 10px 15px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
  min-width: 0;
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.dragon-progress:hover {
  border-color: #cbb9df;
  box-shadow: 0 4px 14px rgb(91 72 117 / 12%);
}

.dragon-progress:active {
  transform: scale(0.99);
}

.dragon-progress:focus-visible {
  outline: 3px solid #9383b5;
  outline-offset: 3px;
}

.dragon-content {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  align-items: center;
  gap: 6px;
}

.dragon-name {
  grid-column: 1 / -1;
  margin: 0;
  color: #998bad;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  line-height: 1.25;
  text-align: center;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.dragon-identity-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.dragon-avatar-wrapper {
  width: 68px;
  height: 68px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  border: none;
  border-radius: 0;
  background: transparent;
  transition: none;
}

.dragon-avatar {
  width: 68px;
  height: 68px;
  display: block;
  object-fit: contain;
  filter: drop-shadow(0 3px 5px rgb(65 46 85 / 12%));
  transform: none;
  transition: none;
}

.dragon-thinking .dragon-avatar {
  transform: rotate(-3deg);
}

.dragon-happy .dragon-avatar {
  transform: rotate(-4deg);
}

.dragon-confused .dragon-avatar {
  transform: rotate(4deg);
}

.dragon-celebrating .dragon-avatar,
.dragon-level-up .dragon-avatar {
  transform: rotate(-5deg);
}

.dragon-level {
  margin: 3px 0 0;
  color: #9383b5;
  font-size: 0.7rem;
  font-weight: 700;
}

.dragon-details-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 4px;
}

.companion-message {
  position: relative;
  margin: 0 0 2px;
  padding: 6px 8px;
  border-radius: 10px;
  background: #f3eef9;
  color: #74618d;
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1.3;
}

.companion-message::before {
  content: '';
  position: absolute;
  left: -5px;
  bottom: 10px;
  width: 10px;
  height: 10px;
  background: inherit;
  transform: rotate(45deg);
  border-radius: 2px;
}

.message-happy {
  background: #f0f6eb;
  color: #68845f;
}

.message-confused {
  background: #fcf0f3;
  color: #b45e75;
}

.message-celebrating,
.message-level-up {
  background: #f5effb;
  color: #80669e;
}

.snack-balance {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 4px 8px;
  border-radius: 16px;
  background: #fbf3e6;
  color: #896a43;
  font-size: 0.7rem;
  font-weight: 800;
}

.snack-icon {
  font-size: 0.9rem;
}

.progress-section {
  width: 100%;
}

.progress-track {
  width: 100%;
  height: 7px;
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
  margin: 3px 0 0;
  color: #998bad;
  font-size: 0.63rem;
  line-height: 1.3;
}

@media (max-width: 480px) {
  .dragon-progress {
    padding: 7px 10px;
    border-radius: 12px;
  }

  .dragon-name {
    font-size: 0.6rem;
  }

  .dragon-avatar-wrapper {
    width: 54px;
    height: 54px;
  }

  .dragon-avatar {
    width: 54px;
    height: 54px;
  }

  .dragon-level {
    font-size: 0.65rem;
  }

  .companion-message {
    font-size: 0.65rem;
    padding: 5px 7px;
  }

  .snack-balance {
    padding: 3px 7px;
    font-size: 0.65rem;
  }

  .progress-hint {
    font-size: 0.6rem;
  }
}

@media (max-width: 380px) {
  .dragon-name {
    font-size: 0.6rem;
  }
}
</style>
