<template>
  <button
    type="button"
    class="dragon-progress"
    aria-label="Open dragon profile"
    @click="$emit('open-profile')"
  >
    <div class="dragon-content">
      <div class="dragon-identity-column">
        <div
          class="dragon-avatar-wrapper"
          :class="`dragon-${companionState}`"
        >
          <img
            class="dragon-avatar"
            :src="currentStage.image"
            :alt="`${currentStage.name} dragon`"
          >
        </div>

        <h2 class="dragon-name">
          {{ profile.name || 'Your Little Dragon' }}
        </h2>
      </div>

      <div class="dragon-message-column">
        <p
          class="companion-message"
          :class="`message-${displayedCompanionState}`"
          aria-live="polite"
        >
          {{ companionMessage }}
        </p>
      </div>

      <div class="dragon-details-column">
        <div
          class="snack-progress-ring"
          role="progressbar"
          :aria-valuenow="profile.progressPercent"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="`${profile.progressPercent}% progress toward next dragon level`"
          :style="{ '--progress': `${profile.progressPercent}%` }"
        >
          <div class="snack-progress-center">
            <span class="snack-icon">🍪</span>
            <span class="snack-count">{{ profile.snacks }}</span>
          </div>
        </div>
        <span class="snack-label">Snacks</span>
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

  data() {
    return {
      displayedCompanionState: this.companionState,
      companionMessageTimeout: null,
    };
  },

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
      const selectedIndex =
        this.profile.selectedStageIndex ?? this.profile.levelIndex;

      return this.evolutionStages[selectedIndex] ?? this.evolutionStages[0];
    },

    companionMessage() {
      const messages = [
        // Hatchling
        {
          curious: "Ooh! What's happening? I want to know! 🥚",
          thinking: 'Umm... my brain is still hatching! 🥚',
          happy: 'I did a move! Was it a good move? ✨',
          confused: 'Oops! I think my paw moved before my brain! 🐾',
          celebrating: 'Yay! Can we celebrate with a snack? 🍪',
          'level-up': 'Look! I grew another brain cell! 🌟',
        },

        // Curious
        {
          curious: "Ooh! A new puzzle! What's the secret? 🤔",
          thinking: 'Wait... let me think with my whole head! 💭',
          happy: 'That move was paw-some! 🐾',
          confused: "Hmm... things aren't going quite as planned! 🤔",
          celebrating: "Hooray! I wonder if there's a victory snack! 🍪",
          'level-up':
            'My brain got a little bigger! Does that mean bigger snacks? 🧠',
        },

        // Quick Learner
        {
          curious: 'Ready for a pawn-derful puzzle? ♟️',
          thinking: 'I have a plan! ...I think. 👀',
          happy: 'Hey! I knew that move! Mostly! ✨',
          confused: 'Oopsie! My brain did a little tumble! 💫',
          celebrating: 'We rook! High five! 🎉',
          'level-up': "I'm getting cleverer! It's almost suspicious! 😏",
        },

        // Clever Thinker
        {
          curious: 'Ooh! A puzzle! I shall inspect it with my nose! 🐉',
          thinking: "Let's see... what is this puzzle hiding? 🔍",
          happy: 'Check! That was pretty clever, if I do say so myself! ✨',
          confused: 'My brilliant plan has encountered a tiny bump! 💜',
          celebrating: 'We found the sneaky solution! Hee-hee! 🎉',
          'level-up':
            'A bigger brain means bigger ideas! And probably a bigger appetite! 🧠',
        },

        // Rising Star
        {
          curious: "Ooh! Let's make this puzzle sparkle! ⭐",
          thinking: 'I have a tiny, brilliant suspicion... 💭',
          happy: 'That move was fire! Did you see that? 🔥',
          confused: 'Whoopsie! Even stars have wobbly moments! 💫',
          celebrating:
            'Ta-da! A star-worthy victory! Please hold your applause! 🎉',
          'level-up':
            "I'm shining brighter! Somebody get me tiny sunglasses! 😎",
        },

        // Chess Champion
        {
          curious: 'Another puzzle? I was born ready! Mostly. 👑',
          thinking: 'Shhh... my royal brain is thinking. 🧠',
          happy: 'Aha! That was a check-mate-ical move! ✨',
          confused: 'Oh! My royal brain had a tiny hiccup! 💜',
          celebrating: 'Victory! I demand a tiny parade! 🎉',
          'level-up':
            "I'm a grand... little dragon! Now, where are my royal snacks? 🍪",
        },
      ];

      const selectedIndex =
        this.profile.selectedStageIndex ?? this.profile.levelIndex;

      const stageMessages = messages[selectedIndex] ?? messages[0];

      return (
        stageMessages[this.displayedCompanionState] ?? stageMessages.curious
      );
    },
  },

  watch: {
    companionState(newState) {
      // Victory takes priority and displays immediately.
      if (newState === 'celebrating') {
        if (this.companionMessageTimeout !== null) {
          clearTimeout(this.companionMessageTimeout);
        }

        this.displayedCompanionState = 'celebrating';

        this.companionMessageTimeout = setTimeout(() => {
          this.displayedCompanionState = this.companionState;
          this.companionMessageTimeout = null;
        }, 5000);

        return;
      }

      // Don't interrupt an event message with the default curious state.
      if (newState === 'curious') return;

      // Keep the current event message visible for 5 seconds.
      if (this.companionMessageTimeout !== null) return;

      this.displayedCompanionState = newState;

      this.companionMessageTimeout = setTimeout(() => {
        this.displayedCompanionState = this.companionState;
        this.companionMessageTimeout = null;
      }, 5000);
    },
  },

  beforeUnmount() {
    if (this.companionMessageTimeout !== null) {
      clearTimeout(this.companionMessageTimeout);
    }
  },
};
</script>

<style scoped>
.dragon-progress {
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  border: 1px solid #e8dff0;
  padding: 12px 16px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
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
  display: grid;
  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1.5fr)
    minmax(0, 0.8fr);
  align-items: center;
  width: 100%;
  gap: 12px;
}

.dragon-identity-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.dragon-avatar-wrapper {
  width: 100px;
  height: 100px;
  max-width: 100%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  border: none;
  border-radius: 0;
  background: transparent;
}

.dragon-avatar {
  width: 100%;
  height: 100%;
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

.dragon-name {
  width: 100%;
  margin: 0;
  color: #604b7e;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.3;
  text-align: center;
  overflow-wrap: anywhere;
}

.dragon-message-column {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-left: -6px;
}

.companion-message {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f3eef9;
  color: #74618d;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.4;
  text-align: left;
  overflow-wrap: anywhere;
}

.companion-message::before {
  content: '';
  position: absolute;
  left: -5px;
  bottom: 12px;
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

.dragon-details-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.snack-progress-ring {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88px;
  aspect-ratio: 1;
  flex-shrink: 0;
  border-radius: 50%;
  background: conic-gradient(#e6b94f var(--progress), #f8edcf var(--progress));
}

.snack-progress-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 78%;
  height: 78%;
  border-radius: 50%;
  background: #fff9ed;
  color: #896a43;
}

.snack-icon {
  font-size: 1.4rem;
  line-height: 1;
}

.snack-count {
  font-size: 0.9rem;
  font-weight: 800;
}

.snack-label {
  color: #9383b5;
  font-size: 0.68rem;
  font-weight: 700;
}

@media (max-width: 480px) {
  .dragon-progress {
    padding: 9px 10px;
    border-radius: 12px;
  }

  .dragon-content {
    grid-template-columns:
      minmax(0, 0.9fr)
      minmax(0, 1.5fr)
      minmax(0, 0.75fr);
    gap: 7px;
  }

  .dragon-avatar-wrapper {
    width: 100px;
    height: 100px;
  }

  .dragon-name {
    font-size: 0.75rem;
  }

  .dragon-message-column {
    margin-left: -6px;
  }

  .companion-message {
    padding: 7px 6px;
    font-size: 0.8rem;
  }

  .snack-progress-ring {
    width: 68px;
  }

  .snack-icon {
    font-size: 1.1rem;
  }

  .snack-count {
    font-size: 0.8rem;
  }

  .snack-label {
    display: none;
  }
}

@media (max-width: 380px) {
  .dragon-content {
    grid-template-columns:
      minmax(0, 0.85fr)
      minmax(0, 1.5fr)
      minmax(0, 0.7fr);
    gap: 5px;
  }

  .dragon-avatar-wrapper {
    width: 85px;
    height: 85px;
  }

  .dragon-name {
    font-size: 0.68rem;
  }

  .dragon-message-column {
    margin-left: -6px;
  }

  .companion-message {
    padding: 6px 6px;
    font-size: 1rem;
  }

  .snack-progress-ring {
    width: 60px;
  }

  .snack-icon {
    font-size: 1rem;
  }

  .snack-count {
    font-size: 0.75rem;
  }
}
</style>
