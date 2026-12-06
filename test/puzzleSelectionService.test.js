import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { selectPuzzle } from '../src/services/puzzleSelectionService.js';

const mateIn1Dataset = [
  { id: 'easy', rating: 600 },
  { id: 'target', rating: 650 },
  { id: 'hard', rating: 700 },
  { id: 'far', rating: 750 },
];

function createLoader(datasets) {
  return async (theme) => {
    if (!datasets[theme]) {
      throw new Error(`Missing test dataset: ${theme}`);
    }

    return datasets[theme];
  };
}

describe('puzzleSelectionService', () => {
  it('selects an unseen puzzle within ±50 rating points', async () => {
    const result = await selectPuzzle({
      lesson: { theme: 'mateIn1' },
      targetRating: 650,
      random: () => 0,
      loadDataset: createLoader({ mateIn1: mateIn1Dataset }),
    });

    assert.equal(result.id, 'easy');
    assert.equal(result.rating, 600);
  });

  it('prefers puzzles at or below the target rating', async () => {
    const result = await selectPuzzle({
      lesson: { theme: 'mateIn1' },
      targetRating: 650,
      random: () => 0,
      loadDataset: createLoader({ mateIn1: mateIn1Dataset }),
    });

    assert.ok(result.rating <= 650);
  });

  it('excludes previously seen puzzles when unseen candidates exist', async () => {
    const result = await selectPuzzle({
      lesson: { theme: 'mateIn1' },
      targetRating: 650,
      seenPuzzleIds: new Set(['easy', 'target']),
      random: () => 0,
      loadDataset: createLoader({ mateIn1: mateIn1Dataset }),
    });

    assert.equal(result.id, 'hard');
  });

  it('expands the rating range to ±100 when necessary', async () => {
    const result = await selectPuzzle({
      lesson: { theme: 'mateIn1' },
      targetRating: 650,
      seenPuzzleIds: new Set(['easy', 'target', 'hard']),
      random: () => 0,
      loadDataset: createLoader({ mateIn1: mateIn1Dataset }),
    });

    assert.equal(result.id, 'far');
  });

  it('reuses seen puzzles when no unseen candidates remain', async () => {
    const result = await selectPuzzle({
      lesson: { theme: 'mateIn1' },
      targetRating: 650,
      seenPuzzleIds: new Set(['easy', 'target', 'hard', 'far']),
      random: () => 0,
      loadDataset: createLoader({ mateIn1: mateIn1Dataset }),
    });

    assert.equal(result.id, 'easy');
  });

  it('excludes unavailable puzzles', async () => {
    const result = await selectPuzzle({
      lesson: { theme: 'mateIn1' },
      targetRating: 650,
      unavailablePuzzleIds: new Set(['easy']),
      random: () => 0,
      loadDataset: createLoader({ mateIn1: mateIn1Dataset }),
    });

    assert.equal(result.id, 'target');
  });

  it('balances Mixed Tactics by selecting a theme first', async () => {
    const result = await selectPuzzle({
      lesson: { theme: ['mateIn1', 'fork'] },
      targetRating: 650,
      random: () => 0.75,
      loadDataset: createLoader({
        mateIn1: mateIn1Dataset,
        fork: [
          { id: 'fork-1', rating: 650 },
          { id: 'fork-2', rating: 675 },
        ],
      }),
    });

    assert.equal(result.theme, 'fork');
    assert.ok(result.id.startsWith('fork-'));
  });

  it('rejects a lesson without a theme', async () => {
    await assert.rejects(
      selectPuzzle({
        lesson: {},
        targetRating: 650,
        loadDataset: createLoader({}),
      }),
      /lesson with at least one theme/
    );
  });

  it('rejects an invalid target rating', async () => {
    await assert.rejects(
      selectPuzzle({
        lesson: { theme: 'mateIn1' },
        targetRating: NaN,
        loadDataset: createLoader({}),
      }),
      /valid target rating/
    );
  });

  it('rejects when no candidates exist within ±150', async () => {
    await assert.rejects(
      selectPuzzle({
        lesson: { theme: 'mateIn1' },
        targetRating: 1200,
        loadDataset: createLoader({ mateIn1: mateIn1Dataset }),
      }),
      /No available puzzles found/
    );
  });
});
