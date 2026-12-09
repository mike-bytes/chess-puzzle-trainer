export class DragonCompanionService {
  constructor() {
    this.state = 'curious';
    this.timeout = null;
  }

  setState(state, resetAfter = 0, onReset = null) {
    clearTimeout(this.timeout);
    this.timeout = null;

    this.state = state;

    if (resetAfter > 0) {
      this.timeout = setTimeout(() => {
        this.state = 'curious';
        this.timeout = null;

        onReset?.('curious');
      }, resetAfter);
    }

    return this.state;
  }

  destroy() {
    clearTimeout(this.timeout);
    this.timeout = null;
  }
}
