import { loadThemeDataset } from './puzzleDatasetService.js';

const RATING_TOLERANCES = [50, 100, 150];

/**
 * Select a puzzle for the current lesson.
 *
 * @param {object} options
 * @param {object} options.lesson - Lesson metadata.
 * @param {number} options.targetRating - Current difficulty target.
 * @param {Set<string>} [options.seenPuzzleIds]
 * @param {Set<string>} [options.unavailablePuzzleIds]
 * @param {Function} [options.random] - Random number generator for tests.
 * @returns {Promise<{id: string, rating: number, theme: string}>}
 */
export async function selectPuzzle({
  lesson,
  targetRating,
  seenPuzzleIds = new Set(),
  unavailablePuzzleIds = new Set(),
  random = Math.random,
  loadDataset = loadThemeDataset,
}) {
  if (!lesson || !lesson.theme) {
    throw new Error('A lesson with at least one theme is required');
  }

  if (!Number.isFinite(targetRating)) {
    throw new Error('A valid target rating is required');
  }

  const themes = Array.isArray(lesson.theme) ? lesson.theme : [lesson.theme];

  const uniqueThemes = [...new Set(themes)];

  const datasets = await Promise.all(
    uniqueThemes.map(async (theme) => ({
      theme,
      puzzles: await loadDataset(theme),
    }))
  );

  const availablePuzzles = datasets.map(({ theme, puzzles }) => ({
    theme,
    puzzles: puzzles.filter((puzzle) => !unavailablePuzzleIds.has(puzzle.id)),
  }));

  // Prefer unseen puzzles. Reuse previously seen puzzles only when
  // no unseen candidates exist within the widest supported tolerance.
  const unseen = availablePuzzles.map(({ theme, puzzles }) => ({
    theme,
    puzzles: puzzles.filter((puzzle) => !seenPuzzleIds.has(puzzle.id)),
  }));

  let candidates = findCandidates(unseen, targetRating);

  if (candidates.length === 0) {
    candidates = findCandidates(availablePuzzles, targetRating);
  }

  if (candidates.length === 0) {
    throw new Error(
      `No available puzzles found within 150 rating points of ${targetRating}`
    );
  }

  // Prefer puzzles at or below the target rating whenever possible.
  const atOrBelowTarget = candidates.filter(
    (candidate) => candidate.rating <= targetRating
  );

  if (atOrBelowTarget.length > 0) {
    candidates = atOrBelowTarget;
  }

  // Select a theme first, so larger theme datasets do not dominate
  // Mixed Tactics selection.
  const eligibleThemes = [
    ...new Set(candidates.map((candidate) => candidate.theme)),
  ];

  const selectedTheme = pickRandom(eligibleThemes, random);

  const themeCandidates = candidates.filter(
    (candidate) => candidate.theme === selectedTheme
  );

  const selected = pickRandom(themeCandidates, random);

  return {
    id: selected.id,
    rating: selected.rating,
    theme: selected.theme,
  };
}

function findCandidates(themeDatasets, targetRating) {
  for (const tolerance of RATING_TOLERANCES) {
    const minimum = targetRating - tolerance;
    const maximum = targetRating + tolerance;

    const candidates = themeDatasets.flatMap(({ theme, puzzles }) =>
      puzzles
        .filter(
          (puzzle) => puzzle.rating >= minimum && puzzle.rating <= maximum
        )
        .map((puzzle) => ({
          id: puzzle.id,
          rating: puzzle.rating,
          theme,
        }))
    );

    if (candidates.length > 0) {
      return candidates;
    }
  }

  return [];
}

function pickRandom(items, random) {
  const index = Math.floor(random() * items.length);
  return items[index];
}
