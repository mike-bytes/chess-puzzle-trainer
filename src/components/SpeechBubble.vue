
<template>
  <div
    class="speech-bubble"
    :class="`speech-bubble-${placement}`"
    :style="bubbleStyles"
  >
    <div class="speech-bubble-content">
      <slot />
    </div>
  </div>
</template>

<script>
export default {
  name: 'SpeechBubble',

  props: {
    background: {
      type: String,
      default: '#f3eef9',
    },
    color: {
      type: String,
      default: '#74618d',
    },
    outline: {
      type: String,
      default: '#8bc9c3',
    },
    placement: {
      type: String,
      default: 'left',
      validator(value) {
        return ['left', 'right', 'top', 'bottom'].includes(value);
      },
    },
    paragraphGap: {
      type: String,
      default: '8px',
    },
  },

  computed: {
    bubbleStyles() {
      return {
        '--bubble-background': this.background,
        '--bubble-color': this.color,
        '--bubble-outline': this.outline,
        '--paragraph-gap': this.paragraphGap,
      };
    },
  },
};
</script>

<style scoped>
.speech-bubble {
  position: relative;
  box-sizing: border-box;
  border: 1.5px solid var(--bubble-outline);
  border-radius: 14px;
  background: var(--bubble-background);
  color: var(--bubble-color);
  text-align: left;
  line-height: 1.5;
}

.speech-bubble-content {
  position: relative;
  z-index: 1;
}

.speech-bubble-content :deep(p) {
  margin: 0 0 var(--paragraph-gap);
}

.speech-bubble-content :deep(p:last-child) {
  margin-bottom: 0;
}

.speech-bubble::before {
  content: '';
  position: absolute;
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  background: var(--bubble-background);
}

/* Pointer on the left */
.speech-bubble-left::before {
  top: 50%;
  left: -7px;
  border-left: 1.5px solid var(--bubble-outline);
  border-bottom: 1.5px solid var(--bubble-outline);
  transform: translateY(-50%) rotate(45deg);
}

/* Pointer on the right */
.speech-bubble-right::before {
  top: 50%;
  right: -7px;
  border-top: 1.5px solid var(--bubble-outline);
  border-right: 1.5px solid var(--bubble-outline);
  transform: translateY(-50%) rotate(45deg);
}

/* Pointer on top */
.speech-bubble-top::before {
  top: -7px;
  left: 50%;
  border-top: 1.5px solid var(--bubble-outline);
  border-left: 1.5px solid var(--bubble-outline);
  transform: translateX(-50%) rotate(45deg);
}

/* Pointer on bottom */
.speech-bubble-bottom::before {
  bottom: -7px;
  left: 50%;
  border-right: 1.5px solid var(--bubble-outline);
  border-bottom: 1.5px solid var(--bubble-outline);
  transform: translateX(-50%) rotate(45deg);
}

@media (max-width: 480px) {
  .speech-bubble-left {
    /* Teacher layouts can move their pointer to the top on mobile. */
  }
}
</style>
