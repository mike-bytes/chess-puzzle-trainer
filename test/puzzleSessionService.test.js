import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PuzzleSessionService } from '../src/services/puzzleSessionService.js';

const lesson = {
  id: 'mate-in-1',
  title: 'Checkmate in 1',
  theme: 'mateIn1',
  startingRating: 650,
  ratingMin: 400,
  ratingMax: 1600,
};

const selectedPuzzle = {
  id: 'puzzle123',
  rating: 650,
  theme: 'mateIn1',
};

const fullPuzzle = {
  id: 'puzzle123',
  fen: 'test-fen',
  solution: ['e2e4'],
  rating: 650,
  themes: ['mateIn1'],
  source: 'lichess',
};

function createSession({
  select = async () => selectedPuzzle,
  retrieve = async () => fullPuzzle,
} = {}) {
  return new PuzzleSessionService({
    lessons: [lesson],
    select,
    retrieve,
  });
}

describe('PuzzleSessionService', () => {
  it('starts a lesson at its starting rating', () => {
    const session = createSession();

    session.startLesson('mate-in-1');

    assert.equal(session.state.lesson.id, 'mate-in-1');
    assert.equal(session.state.targetRating, 650);
    assert.equal(session.state.completedCount, 0);
    assert.equal(session.state.completed, false);
  });

  it('rejects an unknown lesson', () => {
    const session = createSession();

    assert.throws(() => session.startLesson('unknown'), /Unknown lesson/);
  });

  it('requires a lesson before loading a puzzle', async () => {
    const session = createSession();

    await assert.rejects(session.loadNextPuzzle(), /Start a lesson/);
  });

  it('selects and retrieves the next puzzle', async () => {
    const session = createSession();

    session.startLesson('mate-in-1');
    const puzzle = await session.loadNextPuzzle();

    assert.deepEqual(puzzle, fullPuzzle);
    assert.equal(session.state.currentPuzzle.id, 'puzzle123');
    assert.ok(session.seenPuzzleIds.has('puzzle123'));
  });

  it('prevents loading another puzzle while one is active', async () => {
    const session = createSession();

    session.startLesson('mate-in-1');
    await session.loadNextPuzzle();

    await assert.rejects(
      session.loadNextPuzzle(),
      /Complete the active puzzle before loading another/
    );

    assert.equal(session.state.currentPuzzle.id, 'puzzle123');
  });

  it('passes lesson, rating, and tracking sets to selection', async () => {
    let receivedOptions;

    const session = createSession({
      select: async (options) => {
        receivedOptions = options;
        return selectedPuzzle;
      },
    });

    session.startLesson('mate-in-1');
    await session.loadNextPuzzle();

    assert.equal(receivedOptions.lesson.id, 'mate-in-1');
    assert.equal(receivedOptions.targetRating, 650);
    assert.ok(receivedOptions.seenPuzzleIds instanceof Set);
    assert.ok(receivedOptions.unavailablePuzzleIds instanceof Set);
  });

  it('increases target rating after a completed puzzle', async () => {
    const session = createSession();

    session.startLesson('mate-in-1');
    await session.loadNextPuzzle();
    session.recordCorrectPuzzle();

    assert.equal(session.state.completedCount, 1);
    assert.equal(session.state.targetRating, 665);
    assert.equal(session.state.currentPuzzle, null);
  });

  it('does not increase target above the lesson maximum', async () => {
    const session = createSession();

    session.startLesson('mate-in-1');
    session.targetRating = 1595;
    await session.loadNextPuzzle();
    session.recordCorrectPuzzle();

    assert.equal(session.state.targetRating, 1600);
  });

  it('decreases target rating after an incorrect move', async () => {
    const session = createSession();

    session.startLesson('mate-in-1');
    await session.loadNextPuzzle();
    session.recordIncorrectMove();

    assert.equal(session.state.targetRating, 625);
    assert.equal(session.state.completedCount, 0);
    assert.equal(session.state.currentPuzzle.id, 'puzzle123');
  });

  it('does not reduce target below the lesson minimum', async () => {
    const session = createSession();

    session.startLesson('mate-in-1');
    session.targetRating = 410;
    await session.loadNextPuzzle();
    session.recordIncorrectMove();

    assert.equal(session.state.targetRating, 400);
  });

  it('marks a puzzle unavailable when retrieval fails', async () => {
    const session = createSession({
      retrieve: async () => {
        throw new Error('Lichess unavailable');
      },
    });

    session.startLesson('mate-in-1');

    await assert.rejects(session.loadNextPuzzle(), /Lichess unavailable/);

    assert.ok(session.unavailablePuzzleIds.has('puzzle123'));
    assert.equal(session.state.currentPuzzle, null);
    assert.equal(session.state.completedCount, 0);
  });

  it('resets lesson progress when starting another lesson', async () => {
    const secondLesson = {
      ...lesson,
      id: 'forks',
      title: 'Forks',
      theme: 'fork',
      startingRating: 750,
    };

    const session = new PuzzleSessionService({
      lessons: [lesson, secondLesson],
      select: async () => selectedPuzzle,
      retrieve: async () => fullPuzzle,
    });

    session.startLesson('mate-in-1');
    await session.loadNextPuzzle();
    session.recordCorrectPuzzle();

    session.startLesson('forks');

    assert.equal(session.state.lesson.id, 'forks');
    assert.equal(session.state.targetRating, 750);
    assert.equal(session.state.completedCount, 0);
    assert.equal(session.state.currentPuzzle, null);
  });
});
