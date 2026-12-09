import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { PuzzleRatingService } from '../src/services/puzzleRatingService.js';

function createStorage() {
  const data = new Map();

  return {
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}

describe('PuzzleRatingService', () => {
  it('initializes overall and theme ratings at 400', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    const state = service.state;

    assert.equal(state.overall.rating, 400);
    assert.equal(state.overall.highestRating, 400);
    assert.equal(state.overall.ratingDeviation, 200);
    assert.equal(state.overall.volatility, 0.06);
    assert.equal(state.overall.highestPuzzleRatingSolved, null);

    assert.equal(state.themes.fork.rating, 400);
    assert.equal(state.themes.fork.highestPuzzleRatingSolved, null);

    assert.equal(Object.keys(state.themes).length, 14);
  });

  it('increases ratings after a clean puzzle solve', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 400,
      solvedWithoutMistakes: true,
    });

    assert.ok(service.state.overall.rating > 400);
    assert.ok(service.state.themes.fork.rating > 400);
  });

  it('decreases ratings after solving with an incorrect move', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 400,
      solvedWithoutMistakes: false,
    });

    assert.ok(service.state.overall.rating < 400);
    assert.ok(service.state.themes.fork.rating < 400);
  });

  it('updates only the relevant theme rating', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 600,
      solvedWithoutMistakes: true,
    });

    assert.notEqual(service.state.themes.fork.rating, 400);
    assert.equal(service.state.themes.pin.rating, 400);
  });

  it('tracks the highest rating achieved without decreasing it', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 400,
      solvedWithoutMistakes: true,
    });

    const highestRating = service.state.overall.highestRating;

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 1200,
      solvedWithoutMistakes: false,
    });

    assert.equal(service.state.overall.highestRating, highestRating);
  });

  it('records the highest-rated puzzle solved without mistakes', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 800,
      solvedWithoutMistakes: true,
    });

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 1200,
      solvedWithoutMistakes: false,
    });

    assert.equal(service.state.overall.highestPuzzleRatingSolved, 800);

    assert.equal(service.state.themes.fork.highestPuzzleRatingSolved, 800);
  });

  it('does not change the highest puzzle rating for an incorrect solve', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    service.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 1200,
      solvedWithoutMistakes: false,
    });

    assert.equal(service.state.overall.highestPuzzleRatingSolved, null);
  });

  it('saves and restores ratings', () => {
    const storage = createStorage();
    const original = new PuzzleRatingService({ storage });

    original.recordPuzzleResult({
      theme: 'fork',
      puzzleRating: 800,
      solvedWithoutMistakes: true,
    });

    assert.equal(original.save(), true);

    const restored = new PuzzleRatingService({ storage });

    assert.equal(restored.load(), true);
    assert.deepEqual(restored.state, original.state);
  });

  it('returns false when no saved ratings exist', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    assert.equal(service.load(), false);
  });

  it('rejects unknown themes', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    assert.throws(
      () =>
        service.recordPuzzleResult({
          theme: 'mixed-tactics',
          puzzleRating: 400,
          solvedWithoutMistakes: true,
        }),
      /Unknown puzzle theme/
    );
  });

  it('rejects invalid puzzle ratings', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    assert.throws(
      () =>
        service.recordPuzzleResult({
          theme: 'fork',
          puzzleRating: -100,
          solvedWithoutMistakes: true,
        }),
      /positive number/
    );
  });

  it('rejects missing solve results', () => {
    const service = new PuzzleRatingService({
      storage: createStorage(),
    });

    assert.throws(
      () =>
        service.recordPuzzleResult({
          theme: 'fork',
          puzzleRating: 400,
          solvedWithoutMistakes: 'yes',
        }),
      /must specify whether it was solved cleanly/
    );
  });
});
