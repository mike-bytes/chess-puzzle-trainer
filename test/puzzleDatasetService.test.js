import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  clearDatasetCache,
  loadThemeDataset,
} from '../src/services/puzzleDatasetService.js';

const originalFetch = globalThis.fetch;

describe('puzzleDatasetService', () => {
  beforeEach(() => {
    clearDatasetCache();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    clearDatasetCache();
  });

  it('loads a theme dataset', async () => {
    const puzzles = [{ id: 'abc123', rating: 850 }];

    globalThis.fetch = async (url) => {
      assert.match(url, /mateIn1\.json$/);

      return {
        ok: true,
        json: async () => puzzles,
      };
    };

    const result = await loadThemeDataset('mateIn1');

    assert.deepEqual(result, puzzles);
  });

  it('caches a loaded dataset', async () => {
    let fetchCount = 0;

    globalThis.fetch = async () => {
      fetchCount++;

      return {
        ok: true,
        json: async () => [{ id: 'abc123', rating: 850 }],
      };
    };

    await loadThemeDataset('mateIn1');
    await loadThemeDataset('mateIn1');

    assert.equal(fetchCount, 1);
  });

  it('rejects an unknown theme', async () => {
    await assert.rejects(
      loadThemeDataset('unknownTheme'),
      /Unknown puzzle theme/
    );
  });

  it('rejects an unsuccessful HTTP response', async () => {
    globalThis.fetch = async () => ({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    });

    await assert.rejects(
      loadThemeDataset('mateIn1'),
      /Failed to load mateIn1 dataset/
    );
  });

  it('rejects invalid puzzle entries', async () => {
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => [{ id: 'abc123' }],
    });

    await assert.rejects(loadThemeDataset('mateIn1'), /Invalid puzzle entry/);
  });

  it('allows retry after a failed load', async () => {
    let fetchCount = 0;

    globalThis.fetch = async () => {
      fetchCount++;

      if (fetchCount === 1) {
        return { ok: false, status: 500, statusText: 'Server Error' };
      }

      return {
        ok: true,
        json: async () => [{ id: 'abc123', rating: 850 }],
      };
    };

    await assert.rejects(loadThemeDataset('mateIn1'));

    const result = await loadThemeDataset('mateIn1');

    assert.equal(result.length, 1);
    assert.equal(fetchCount, 2);
  });

  it('clears the cache for an individual theme', async () => {
    let fetchCount = 0;

    globalThis.fetch = async () => {
      fetchCount++;

      return {
        ok: true,
        json: async () => [{ id: 'abc123', rating: 850 }],
      };
    };

    await loadThemeDataset('mateIn1');
    clearDatasetCache('mateIn1');
    await loadThemeDataset('mateIn1');

    assert.equal(fetchCount, 2);
  });
});
