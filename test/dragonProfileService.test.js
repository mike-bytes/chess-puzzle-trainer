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
  it('initializes with no name and hatching not completed', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    assert.equal(service.state.name, null);
    assert.equal(service.state.hatched, false);
    assert.equal(service.state.version, 1);
  });

  it('trims and stores the dragon name', () => {
    const storage = createStorage();
    const service = new DragonProfileService({ storage });

    service.setName('  Ember  ');

    assert.equal(service.state.name, 'Ember');

    const saved = JSON.parse(storage.value);
    assert.equal(saved.name, 'Ember');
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

    assert.equal(service.state.name, null);
  });

  it('saves the profile to storage', () => {
    const storage = createStorage();
    const service = new DragonProfileService({ storage });

    service.setName('Ember');
    service.setHatched(true);
    service.save();

    assert.ok(storage.value);

    const saved = JSON.parse(storage.value);
    assert.equal(saved.version, 1);
    assert.equal(saved.name, 'Ember');
    assert.equal(saved.hatched, true);
  });

  it('loads a valid saved profile', () => {
    const storage = createStorage();
    const original = new DragonProfileService({ storage });

    original.setName('Ember');
    original.setHatched(true);
    original.save();

    const restored = new DragonProfileService({ storage });
    restored.load();

    assert.equal(restored.state.name, 'Ember');
    assert.equal(restored.state.hatched, true);
  });

  it('keeps initial state when storage is empty', () => {
    const service = new DragonProfileService({
      storage: createStorage(),
    });

    service.load();

    assert.equal(service.state.name, null);
    assert.equal(service.state.hatched, false);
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
      JSON.stringify({ version: 1, name: 42, hatched: true }),
      JSON.stringify({ version: 1, name: 'Ember', hatched: 'yes' }),
      JSON.stringify({ version: 1, name: 'Ember' }),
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
    }
  });
});
