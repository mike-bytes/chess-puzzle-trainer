
<template>
  <section class="dragon-introduction">
    <div class="introduction-card">
      <ImageLoading
        v-if="stage === 'hatching'"
        message="Your little dragon is hatching..."
      />

      <div
        v-else
        class="introduction-card"
      >
        <div class="introduction-header">
          <div class="dragon-image-wrapper">
            <img
              class="dragon-image"
              :src="dragonImage"
              :alt="dragonAltText"
              :class="{ hatching: stage === 'hatching' }"
            >
          </div>

          <h2 class="introduction-title">
            <span v-if="stage === 'naming'">A New Friend Has Arrived! 🥚</span>
            <span v-else-if="stage === 'hatching'">Hatching... 🥚</span>
            <span v-else>Welcome, {{ dragonName }}! ✨</span>
          </h2>

          <p
            v-if="stage === 'naming'"
            class="introduction-message"
          >
            Before we explore Dragonland together, your baby dragon needs a name.
            What would you like to call them?
          </p>
          <p
            v-else
            class="welcome-message"
          >
            {{ dragonName }} is ready for adventure! Every great dragon starts
            somewhere ♡
          </p>

          <form
            v-if="stage === 'naming'"
            class="name-form"
            @submit.prevent="handleNameSubmit"
          >
            <label
              for="dragon-name-input"
              class="name-label"
            >Dragon's name</label>
            <input
              id="dragon-name-input"
              v-model="draftName"
              class="name-input"
              type="text"
              maxlength="24"
              placeholder="e.g. Ember"
            >
            <p
              v-if="nameError"
              class="name-error"
            >
              {{ nameError }}
            </p>
            <button
              type="submit"
              class="button button-primary"
              :disabled="!draftName.trim()"
            >
              Name My Little Dragon →
            </button>
          </form>

          <div
            v-else
            class="continue-wrapper"
          >
            <button
              class="button button-primary"
              @click="$emit('continue')"
            >
              Continue to Dragonland →
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { DragonProfileService } from '../services/dragonProfileService.js';
import ImageLoading from './ImageLoading.vue';

export default {
  name: 'DragonIntroduction',

  components: {
    ImageLoading,
  },

  emits: ['continue'],

  data() {
    return {
      stage: 'naming',
      draftName: '',
      nameError: null,
      profileService: null,
      dragonImage: `${import.meta.env.BASE_URL}images/dragons/hatchling.webp`,
      dragonAltText: 'A cute baby dragon hatchling',
    };
  },

  computed: {
    dragonName() {
      return this.profileService.state.name ?? 'little dragon';
    },
  },

  created() {
    this.profileService = new DragonProfileService();
    this.profileService.load();
  },

  methods: {
    preloadDragonImage() {
      return new Promise((resolve) => {
        const image = new Image();

        image.onload = resolve;
        image.onerror = resolve;
        image.src = this.dragonImage;

        // Handle images already available in the browser cache.
        if (image.complete) {
          resolve();
        }
      });
    },

    async handleNameSubmit() {
      const name = this.draftName.trim();

      if (!name) {
        this.nameError = 'Please give your dragon a name.';
        return;
      }

      this.nameError = null;

      this.profileService.setName(name);
      this.profileService.setHatched(true);
      this.profileService.save();

      this.stage = 'hatching';

      await this.$nextTick();
      await this.preloadDragonImage();

      this.stage = 'welcomed';
    },
  },
};
</script>

<style scoped>
.dragon-introduction {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 24px 16px;
  color: #494256;
}

.dragon-introduction :deep(.image-loading) {
  min-height: 60vh;
  border-radius: 16px;
}

.introduction-card {
  width: min(100%, 440px);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 26px 20px;
  border: 1px solid #eee7f3;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 3px 12px rgb(91 72 117 / 6%);
}

.introduction-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  width: 100%;
}

.dragon-image-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(250 247 252 / 38%);
  overflow: hidden;
}

.dragon-image {
  width: 360px;
  height: auto;
  display: block;
  filter: drop-shadow(0 4px 8px rgb(65 46 85 / 15%));
  transition:
    transform 0.5s ease,
    opacity 0.3s ease;
}

.dragon-image.hatching {
  animation: hatch-wiggle 0.6s ease-in-out infinite alternate;
}

@keyframes hatch-wiggle {
  from {
    transform: scale(0.95) rotate(-2deg);
  }
  to {
    transform: scale(1.05) rotate(2deg);
  }
}

.introduction-title {
  margin: 0;
  font-size: 1.35rem;
  color: #604b7e;
  line-height: 1.3;
}

.introduction-message,
.hatching-message,
.welcome-message {
  margin: 0;
  font-size: 0.9rem;
  color: #81788b;
  line-height: 1.5;
}

.name-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.name-label {
  margin: 0;
  color: #998bad;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-align: left;
  width: 100%;
}

.name-input {
  padding: 10px 12px;
  border: 1.5px solid #d9c9e9;
  border-radius: 12px;
  background: #fff;
  color: #494256;
  font-family: inherit;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

.name-input:focus {
  outline: none;
  border-color: #9383b5;
}

.name-error {
  margin: 0;
  color: #b36b6b;
  font-size: 0.78rem;
  font-weight: 700;
  text-align: left;
  width: 100%;
}

.continue-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
}

.button {
  padding: 10px 18px;
  border: none;
  border-radius: 20px;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 800;
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.button:active {
  transform: scale(0.98);
}

.button-primary {
  background: #9383b5;
  color: white;
  width: 100%;
}

.button-primary:hover:not(:disabled) {
  background: #7f6fa2;
}

.button-primary:disabled {
  background: #c9bfd9;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  .dragon-introduction {
    min-height: auto;
    padding: 16px 12px;
  }

  .dragon-introduction :deep(.image-loading) {
    min-height: 50vh;
  }

  .introduction-card {
    padding: 20px 14px;
    gap: 14px;
  }

  .dragon-image {
    width: 240px;
    max-width: 100%;
  }

  .introduction-title {
    font-size: 1.2rem;
  }
}
</style>
