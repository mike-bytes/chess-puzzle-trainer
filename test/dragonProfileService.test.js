import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DragonProfileService } from '../src/services/dragonProfileService.js';

function createStorage(initialValue = null) {
  let value = initialValue;

  return {
    getItem() {
      return value;
    },
    setItem(key, newValue) {
      value = newValue;
    },
    get value() {
      return value;
    },
  };
}

describe('DragonProfileService', () => {
  it('initializes with default profile and Curious level', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    assert.equal(service.state.version, 2);
    assert.equal(service.state.name, null);
    assert.equal(service.state.hatched, false);
    assert.equal(service.state.snacks, 0);
    assert.equal(service.state.level, 'Curious');
    assert.equal(service.state.levelIndex, 0);
    assert.equal(service.state.nextLevel, 'Learning');
    assert.equal(service.state.progressPercent, 0);
    assert.equal(service.state.snacksToNextLevel, 75);
  });

  it('trims and stores the dragon name', () => {
    const storage = createStorage();
    const service = new DragonProfileService({ storage });

    service.setName('  Ember  ');

    assert.equal(service.state.name, 'Ember');
    assert.equal(JSON.parse(storage.value).name, 'Ember');
  });

  it('stores whitespace-only name as empty', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    service.setName('   ');
    assert.equal(service.state.name, null);
  });

  it('updates the hatched state', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    service.setHatched(true);
    assert.equal(service.state.hatched, true);

    service.setHatched(false);
    assert.equal(service.state.hatched, false);
  });

  it('returns a copy of the profile state', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    const state = service.state;
    state.name = 'tampered';
    state.snacks = 500;
    state.level = 'Chess Genius';

    assert.equal(service.state.name, null);
    assert.equal(service.state.snacks, 0);
    assert.equal(service.state.level, 'Curious');
  });

  it('saves the profile to storage', () => {
    const storage = createStorage();
    const service = new DragonProfileService({ storage });

    service.setName('Ember');
    service.setHatched(true);
    service.save();

    const saved = JSON.parse(storage.value);
    assert.equal(saved.version, 2);
    assert.equal(saved.name, 'Ember');
    assert.equal(saved.hatched, true);
    assert.equal(saved.snacks, 0);
  });

  it('loads a valid saved profile', () => {
    const storage = createStorage();
    const original = new DragonProfileService({ storage });

    original.setName('Ember');
    original.setHatched(true);

    const restored = new DragonProfileService({ storage });
    restored.load();

    assert.equal(restored.state.name, 'Ember');
    assert.equal(restored.state.hatched, true);
    assert.equal(restored.state.snacks, 0);
  });

  it('migrates a version 1 profile and preserves existing data', () => {
    const storage = createStorage(
      JSON.stringify({
        version: 1,
        name: 'Ember',
        hatched: true,
      })
    );

    const service = new DragonProfileService({ storage });
    service.load();

    assert.equal(service.state.version, 2);
    assert.equal(service.state.name, 'Ember');
    assert.equal(service.state.hatched, true);
    assert.equal(service.state.snacks, 0);

    const saved = JSON.parse(storage.value);
    assert.equal(saved.version, 2);
    assert.equal(saved.snacks, 0);
  });

  it('keeps initial state when storage is empty', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    service.load();

    assert.equal(service.state.name, null);
    assert.equal(service.state.hatched, false);
    assert.equal(service.state.snacks, 0);
  });

  it('handles malformed saved JSON safely', () => {
    const service = new DragonProfileService({
      storage: createStorage('{invalid json'),
    });

    assert.doesNotThrow(() => service.load());
    assert.equal(service.state.name, null);
    assert.equal(service.state.hatched, false);
  });

  it('rejects saved profile with an invalid version', () => {
    const service = new DragonProfileService({
      storage: createStorage(
        JSON.stringify({ version: 99, name: 'Ember', hatched: true })
      ),
    });

    service.load();

    assert.equal(service.state.name, null);
    assert.equal(service.state.hatched, false);
  });

  it('rejects saved profile with invalid data shapes', () => {
    const invalidCases = [
      JSON.stringify({ version: 2, name: 42, hatched: true, snacks: 0 }),
      JSON.stringify({ version: 2, name: 'Ember', hatched: 'yes', snacks: 0 }),
      JSON.stringify({ version: 2, name: 'Ember', hatched: true, snacks: -1 }),
      JSON.stringify({ version: 2, name: 'Ember', hatched: true, snacks: 1.5 }),
      JSON.stringify({ version: 2, name: 'Ember', hatched: true }),
      JSON.stringify([1, 2, 3]),
      JSON.stringify(null),
    ];

    for (const invalid of invalidCases) {
      const service = new DragonProfileService({
        storage: createStorage(invalid),
      });

      assert.doesNotThrow(() => service.load());
      assert.equal(service.state.name, null);
      assert.equal(service.state.hatched, false);
      assert.equal(service.state.snacks, 0);
    }
  });

  it('calculates progress toward each intelligence level', () => {
    const cases = [
      {
        snacks: 0,
        level: 'Curious',
        nextLevel: 'Learning',
        percent: 0,
        remaining: 75,
      },
      {
        snacks: 75,
        level: 'Learning',
        nextLevel: 'Clever',
        percent: 0,
        remaining: 125,
      },
      {
        snacks: 200,
        level: 'Clever',
        nextLevel: 'Bright',
        percent: 0,
        remaining: 200,
      },
      {
        snacks: 400,
        level: 'Bright',
        nextLevel: 'Brilliant',
        percent: 0,
        remaining: 300,
      },
      {
        snacks: 700,
        level: 'Brilliant',
        nextLevel: 'Chess Genius',
        percent: 0,
        remaining: 300,
      },
    ];

    for (const testCase of cases) {
      const storage = createStorage(
        JSON.stringify({
          version: 2,
          name: 'Ember',
          hatched: true,
          snacks: testCase.snacks,
        })
      );

      const service = new DragonProfileService({ storage });
      service.load();

      assert.equal(service.state.level, testCase.level);
      assert.equal(service.state.nextLevel, testCase.nextLevel);
      assert.equal(service.state.progressPercent, testCase.percent);
      assert.equal(service.state.snacksToNextLevel, testCase.remaining);
    }
  });

  it('calculates partial progress within a level', () => {
    const storage = createStorage(
      JSON.stringify({
        version: 2,
        name: 'Ember',
        hatched: true,
        snacks: 100,
      })
    );

    const service = new DragonProfileService({ storage });
    service.load();

    assert.equal(service.state.level, 'Learning');
    assert.equal(service.state.nextLevel, 'Clever');
    assert.equal(service.state.progressPercent, 20);
    assert.equal(service.state.snacksToNextLevel, 100);
  });

  it('handles the maximum intelligence level', () => {
    const storage = createStorage(
      JSON.stringify({
        version: 2,
        name: 'Ember',
        hatched: true,
        snacks: 1000,
      })
    );

    const service = new DragonProfileService({ storage });
    service.load();

    assert.equal(service.state.level, 'Chess Genius');
    assert.equal(service.state.levelIndex, 5);
    assert.equal(service.state.nextLevel, null);
    assert.equal(service.state.progressPercent, 100);
    assert.equal(service.state.snacksToNextLevel, 0);
  });

  it('adds snacks and persists the updated balance', () => {
    const storage = createStorage();
    const service = new DragonProfileService({ storage });

    service.addSnacks(10);

    assert.equal(service.state.snacks, 10);
    assert.equal(JSON.parse(storage.value).snacks, 10);
  });

  it('accumulates snacks across multiple rewards', () => {
    const storage = createStorage();
    const service = new DragonProfileService({ storage });

    service.addSnacks(10);
    service.addSnacks(10);
    service.addSnacks(10);

    assert.equal(service.state.snacks, 30);
  });

  it('updates intelligence level when snacks reach a threshold', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    service.addSnacks(75);

    assert.equal(service.state.snacks, 75);
    assert.equal(service.state.level, 'Learning');
    assert.equal(service.state.nextLevel, 'Clever');
    assert.equal(service.state.progressPercent, 0);
  });

  it('allows snacks to accumulate beyond the maximum level', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    service.addSnacks(1010);

    assert.equal(service.state.snacks, 1010);
    assert.equal(service.state.level, 'Chess Genius');
    assert.equal(service.state.nextLevel, null);
    assert.equal(service.state.progressPercent, 100);
  });

  it('rejects invalid snack amounts', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    for (const amount of [0, -10, 1.5, '10', null, undefined]) {
      assert.throws(() => service.addSnacks(amount), {
        message: 'Snack amount must be a positive integer',
      });
    }

    assert.equal(service.state.snacks, 0);
  });
});
