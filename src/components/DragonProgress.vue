<template>
  <section class="dragon-progress">
    <div class="dragon-content">
      <div class="dragon-identity-column">
        <div class="dragon-avatar-wrapper" :class="`dragon-${companionState}`">
          <img
            class="dragon-avatar"
            src="/images/dragon-hatchling.jpg"
            alt="Your baby dragon"
          />
        </div>

        <div class="dragon-identity">
          <h2>{{ profile.name || 'Your Little Dragon' }}</h2>
          <p class="dragon-level">{{ profile.level }} Dragon</p>
        </div>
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

          <p v-if="profile.nextLevel" class="progress-hint">
            {{ profile.snacksToNextLevel }} more snacks to next level
          </p>

          <p v-else class="progress-hint">
            Your dragon has mastered every intelligence level!
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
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

  computed: {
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
  border: 1px solid #e8dff0;
  padding-left: 15pxx;
  padding-right: 15px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
  height: 100%;
}

.dragon-content {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  align-items: center;
}

.dragon-identity-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.dragon-avatar-wrapper {
  width: 76px;
  height: 76px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #e4d6ef;
  border-radius: 50%;
  background: #faf7fc;
  overflow: hidden;
  transition:
    border-color 0.25s ease,
    background 0.25s ease;
}

.dragon-avatar {
  width: 66px;
  height: auto;
  display: block;
  filter: drop-shadow(0 3px 5px rgb(65 46 85 / 12%));
  transform: scale(2);
  transition: transform 0.25s ease;
}

.dragon-thinking {
  border-color: #d9cbed;
  background: #f5f0fa;
}

.dragon-thinking .dragon-avatar {
  transform: scale(2) rotate(-3deg);
}

.dragon-happy {
  border-color: #dcebd5;
  background: #f5f9f2;
}

.dragon-happy .dragon-avatar {
  transform: scale(2) rotate(-4deg);
}

.dragon-confused {
  border-color: #f0dce3;
  background: #fdf6f8;
}

.dragon-confused .dragon-avatar {
  transform: scale(2) rotate(4deg);
}

.dragon-celebrating,
.dragon-level-up {
  border-color: #d9c5ec;
  background: #f8f2fc;
}

.dragon-celebrating .dragon-avatar,
.dragon-level-up .dragon-avatar {
  transform: scale(2) rotate(-5deg);
}

.dragon-identity {
  margin-top: 8px;
  max-width: 100%;
}

.dragon-identity h2 {
  margin: 0;
  color: #604b7e;
  font-size: 0.95rem;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.dragon-level {
  margin: 3px 0 0;
  color: #9383b5;
  font-size: 0.75rem;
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
  margin: 0 0 5px;
  padding: 9px 11px;
  border-radius: 12px;
  background: #f3eef9;
  color: #74618d;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.4;
}

.companion-message::before {
  content: '';
  position: absolute;
  left: -5px;
  bottom: 12px;
  width: 12px;
  height: 12px;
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
  padding: 6px 10px;
  border-radius: 16px;
  background: #fbf3e6;
  color: #896a43;
  font-size: 0.75rem;
  font-weight: 800;
}

.snack-icon {
  font-size: 1rem;
}

.progress-section {
  width: 100%;
}

.progress-track {
  height: 8px;
  border-radius: 10px;
  background: #eee8f3;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 10px;
  background: linear-gradient(90deg, #b9a5d6, #9383b5);
  transition: width 0.4s ease;
}

.progress-hint {
  margin: 6px 0 0;
  color: #998bad;
  font-size: 0.68rem;
  line-height: 1.4;
}

@media (max-width: 480px) {
  .dragon-progress {
    padding-left: 11px;
    padding-right: 11px;
  }
  .dragon-content {
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  }

  .dragon-avatar-wrapper {
    width: 64px;
    height: 64px;
  }

  .dragon-avatar {
    width: 56px;
  }

  .dragon-identity h2 {
    font-size: 0.85rem;
  }

  .dragon-level {
    font-size: 0.7rem;
  }

  .companion-message {
    font-size: 0.7rem;
  }

  .snack-balance {
    padding: 5px 8px;
    font-size: 0.7rem;
  }

  .progress-hint {
    font-size: 0.65rem;
  }
}
</style>
