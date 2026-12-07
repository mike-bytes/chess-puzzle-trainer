const STORAGE_KEY = 'chess-puzzle-trainer-dragon';
const PROFILE_VERSION = 1;

export class DragonProfileService {
  constructor({ storage = globalThis.localStorage } = {}) {
    this.storage = storage;
    this.profile = this.createInitialProfile();
  }

  createInitialProfile() {
    return {
      version: PROFILE_VERSION,
      name: null,
      hatched: false,
    };
  }

  get state() {
    return { ...this.profile };
  }

  save() {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
    return this.state;
  }

  load() {
    const saved = this.storage.getItem(STORAGE_KEY);

    if (!saved) {
      return this.state;
    }

    try {
      const parsed = JSON.parse(saved);

      if (!this.isValidProfile(parsed)) {
        return this.state;
      }

      this.profile = parsed;
      return this.state;
    } catch {
      return this.state;
    }
  }

  isValidProfile(profile) {
    return (
      profile !== null &&
      typeof profile === 'object' &&
      !Array.isArray(profile) &&
      profile.version === PROFILE_VERSION &&
      (profile.name === null || typeof profile.name === 'string') &&
      typeof profile.hatched === 'boolean'
    );
  }

  setName(name) {
    this.profile.name = (name ?? '').trim() || null;
    return this.save();
  }

  setHatched(hatched) {
    this.profile.hatched = !!hatched;
    return this.save();
  }
}
