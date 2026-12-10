const STORAGE_KEY = 'chess-puzzle-trainer-dragon';
const PROFILE_VERSION = 2;

const INTELLIGENCE_LEVELS = [
  { name: 'Curious', threshold: 0 },
  { name: 'Learning', threshold: 75 },
  { name: 'Clever', threshold: 200 },
  { name: 'Bright', threshold: 400 },
  { name: 'Brilliant', threshold: 700 },
  { name: 'Chess Genius', threshold: 1000 },
];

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
      snacks: 0,
      selectedStageIndex: 0,
    };
  }

  get state() {
    return {
      ...this.profile,
      ...this.getProgress(),
    };
  }

  getProgress() {
    const snacks = this.profile.snacks;

    let currentLevelIndex = 0;

    for (let i = 1; i < INTELLIGENCE_LEVELS.length; i += 1) {
      if (snacks >= INTELLIGENCE_LEVELS[i].threshold) {
        currentLevelIndex = i;
      } else {
        break;
      }
    }

    const currentLevel = INTELLIGENCE_LEVELS[currentLevelIndex];
    const nextLevel = INTELLIGENCE_LEVELS[currentLevelIndex + 1] ?? null;

    if (!nextLevel) {
      return {
        level: currentLevel.name,
        levelIndex: currentLevelIndex,
        nextLevel: null,
        progressPercent: 100,
        snacksToNextLevel: 0,
      };
    }

    const levelRange = nextLevel.threshold - currentLevel.threshold;
    const snacksIntoLevel = snacks - currentLevel.threshold;

    return {
      level: currentLevel.name,
      levelIndex: currentLevelIndex,
      nextLevel: nextLevel.name,
      progressPercent: Math.floor((snacksIntoLevel / levelRange) * 100),
      snacksToNextLevel: nextLevel.threshold - snacks,
    };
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

      if (parsed?.version === 1 && this.isValidVersionOneProfile(parsed)) {
        this.profile = {
          ...parsed,
          version: PROFILE_VERSION,
          snacks: 0,
          selectedStageIndex: 0,
        };

        return this.save();
      }

      if (!this.isValidProfile(parsed)) {
        return this.state;
      }

      this.profile = parsed;

      const currentLevelIndex = this.getProgress().levelIndex;
      const selectedStageIndex = parsed.selectedStageIndex;

      this.profile.selectedStageIndex =
        Number.isInteger(selectedStageIndex) &&
        selectedStageIndex >= 0 &&
        selectedStageIndex <= currentLevelIndex
          ? selectedStageIndex
          : currentLevelIndex;

      return this.state;
    } catch {
      return this.state;
    }
  }

  isValidVersionOneProfile(profile) {
    return (
      profile !== null &&
      typeof profile === 'object' &&
      !Array.isArray(profile) &&
      (profile.name === null || typeof profile.name === 'string') &&
      typeof profile.hatched === 'boolean'
    );
  }

  isValidProfile(profile) {
    return (
      profile !== null &&
      typeof profile === 'object' &&
      !Array.isArray(profile) &&
      profile.version === PROFILE_VERSION &&
      (profile.name === null || typeof profile.name === 'string') &&
      typeof profile.hatched === 'boolean' &&
      Number.isInteger(profile.snacks) &&
      profile.snacks >= 0 &&
      (profile.selectedStageIndex === undefined ||
        (Number.isInteger(profile.selectedStageIndex) &&
          profile.selectedStageIndex >= 0 &&
          profile.selectedStageIndex < INTELLIGENCE_LEVELS.length))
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

  setSelectedStage(index) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index > this.getProgress().levelIndex
    ) {
      throw new Error('Dragon stage has not been unlocked');
    }

    this.profile.selectedStageIndex = index;
    return this.save();
  }

  addSnacks(amount) {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new Error('Snack amount must be a positive integer');
    }

    const previousLevelIndex = this.getProgress().levelIndex;

    this.profile.snacks += amount;

    const newLevelIndex = this.getProgress().levelIndex;

    if (newLevelIndex > previousLevelIndex) {
      this.profile.selectedStageIndex = newLevelIndex;
    }

    return this.save();
  }
}
