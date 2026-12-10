const MUSIC_TRACKS = {
  default: [
    'little-dragons1.mp3',
    'little-dragon-chess1.mp3',
    'little-dragons2.mp3',
  ],
  christmas: [
    'holiday-dragons1.mp3',
    'decorating-dragons1.mp3',
    'holiday-dragons2.mp3',
    'decorating-dragons2.mp3',
  ],
};

export class MusicService {
  constructor(baseUrl, onPlaybackError) {
    this.audio = new Audio();
    this.baseUrl = baseUrl;
    this.onPlaybackError = onPlaybackError;
    this.theme = 'default';
    this.trackIndex = 0;

    this.handleEnded = this.handleEnded.bind(this);
    this.audio.addEventListener('ended', this.handleEnded);
  }

  async play() {
    if (!this.audio.src) {
      this.setTrack(0);
    }

    try {
      await this.audio.play();
    } catch (error) {
      console.warn('Music playback failed:', error);
      this.onPlaybackError?.();
    }
  }

  pause() {
    this.audio.pause();
  }

  setTheme(isChristmas, shouldPlay) {
    this.theme = isChristmas ? 'christmas' : 'default';
    this.setTrack(0, shouldPlay);
  }

  setTrack(index, shouldPlay = true) {
    const tracks = MUSIC_TRACKS[this.theme];

    this.trackIndex = index;
    this.audio.src = `${this.baseUrl}audio/${tracks[index]}`;
    this.audio.load();

    if (shouldPlay) {
      this.play();
    }
  }

  handleEnded() {
    const tracks = MUSIC_TRACKS[this.theme];
    const nextIndex = (this.trackIndex + 1) % tracks.length;

    this.setTrack(nextIndex);
  }

  destroy() {
    this.audio.pause();
    this.audio.removeEventListener('ended', this.handleEnded);
    this.audio.src = '';
  }
}
