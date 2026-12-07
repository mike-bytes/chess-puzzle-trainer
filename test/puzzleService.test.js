import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPuzzleById } from '../src/services/puzzleService.js';

const selectedPuzzle = {
  id: 'test123',
  rating: 650,
  theme: 'mateIn1',
};

const validResponse = {
  game: {
    pgn: '',
  },
  puzzle: {
    id: 'test123',
    rating: 650,
    themes: ['mateIn1'],
    solution: ['e2e4'],
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
  },
};

function createFetcher(response) {
  return async (id) => {
    assert.equal(id, selectedPuzzle.id);
    return response;
  };
}

describe('puzzleService', () => {
  it('retrieves and parses a puzzle successfully', async () => {
    const result = await getPuzzleById(
      selectedPuzzle,
      createFetcher(validResponse)
    );

    assert.equal(result.id, 'test123');
    assert.equal(result.rating, 650);
    assert.deepEqual(result.themes, ['mateIn1']);
    assert.deepEqual(result.solution, ['e2e4']);
    assert.equal(result.fen, validResponse.puzzle.fen);
    assert.equal(result.source, 'lichess');
  });

  it('rejects invalid selected puzzle input', async () => {
    await assert.rejects(
      getPuzzleById(null, createFetcher(validResponse)),
      /valid selected puzzle/
    );
  });

  it('rejects a missing puzzle ID', async () => {
    await assert.rejects(
      getPuzzleById({}, createFetcher(validResponse)),
      /valid selected puzzle/
    );
  });

  it('rejects a mismatched returned puzzle ID', async () => {
    const response = {
      ...validResponse,
      puzzle: {
        ...validResponse.puzzle,
        id: 'different123',
      },
    };

    await assert.rejects(
      getPuzzleById(selectedPuzzle, createFetcher(response)),
      /instead of test123/
    );
  });

  it('rejects a puzzle with an empty solution', async () => {
    const response = {
      ...validResponse,
      puzzle: {
        ...validResponse.puzzle,
        solution: [],
      },
    };

    await assert.rejects(
      getPuzzleById(selectedPuzzle, createFetcher(response)),
      /Invalid puzzle data/
    );
  });

  it('surfaces API network errors', async () => {
    const fetcher = async () => {
      throw new Error('Connection failed');
    };

    await assert.rejects(
      getPuzzleById(selectedPuzzle, fetcher),
      /Connection failed/
    );
  });

  it('surfaces API HTTP errors', async () => {
    const fetcher = async () => {
      throw new Error('Lichess API returned 404 Not Found');
    };

    await assert.rejects(
      getPuzzleById(selectedPuzzle, fetcher),
      /404 Not Found/
    );
  });
});
