let audioContext = null;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  return audioContext;
}

function playTone({
  frequency,
  duration = 0.12,
  type = 'sine',
  volume = 0.12,
  endFrequency = null,
  delay = 0,
}) {
  const context = getAudioContext();

  if (!context) return;

  const startTime = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(
      endFrequency,
      startTime + duration
    );
  }

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

export const SoundService = {
  playerMove() {
    playTone({
      frequency: 420,
      endFrequency: 280,
      duration: 0.075,
      type: 'triangle',
      volume: 0.13,
    });
  },

  opponentMove() {
    playTone({
      frequency: 340,
      endFrequency: 240,
      duration: 0.09,
      type: 'triangle',
      volume: 0.09,
    });
  },

  correctMove() {
    playTone({
      frequency: 660,
      duration: 0.13,
      volume: 0.1,
    });

    playTone({
      frequency: 880,
      duration: 0.2,
      volume: 0.09,
      delay: 0.1,
    });
  },

  incorrectMove() {
    playTone({
      frequency: 240,
      endFrequency: 170,
      duration: 0.2,
      type: 'sine',
      volume: 0.1,
    });
  },

  puzzleCompleted() {
    playTone({
      frequency: 523.25,
      duration: 0.16,
      volume: 0.1,
    });

    playTone({
      frequency: 659.25,
      duration: 0.16,
      volume: 0.1,
      delay: 0.12,
    });

    playTone({
      frequency: 783.99,
      duration: 0.28,
      volume: 0.11,
      delay: 0.24,
    });
  },

  lessonCompleted() {
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((frequency, index) => {
      playTone({
        frequency,
        duration: 0.35,
        volume: 0.1,
        delay: index * 0.16,
      });
    });
  },
};
