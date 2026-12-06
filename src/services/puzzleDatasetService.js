import { LESSON_THEMES } from '../lessons/lessonMetadata.js';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';
const DATASET_BASE_URL = `${BASE_URL}data/puzzles/`;

const datasetCache = new Map();

/**
 * Load and cache a puzzle dataset for a lesson theme.
 *
 * @param {string} theme - A valid Lichess lesson theme.
 * @returns {Promise<Array<{id: string, rating: number}>>}
 */
export async function loadThemeDataset(theme) {
  if (!LESSON_THEMES.includes(theme)) {
    throw new Error(`Unknown puzzle theme: ${theme}`);
  }

  if (datasetCache.has(theme)) {
    return datasetCache.get(theme);
  }

  const loadPromise = fetchThemeDataset(theme);
  datasetCache.set(theme, loadPromise);

  try {
    return await loadPromise;
  } catch (error) {
    // Allow a later attempt if loading failed.
    datasetCache.delete(theme);
    throw error;
  }
}

async function fetchThemeDataset(theme) {
  const url = `${DATASET_BASE_URL}${theme}.json`;

  let response;

  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(`Network error loading ${theme} dataset: ${error.message}`);
  }

  if (!response.ok) {
    throw new Error(
      `Failed to load ${theme} dataset: ${response.status} ${response.statusText}`
    );
  }

  let puzzles;

  try {
    puzzles = await response.json();
  } catch (error) {
    throw new Error(`Invalid JSON in ${theme} dataset: ${error.message}`);
  }

  validateDataset(theme, puzzles);

  return puzzles;
}

function validateDataset(theme, puzzles) {
  if (!Array.isArray(puzzles)) {
    throw new Error(`Invalid ${theme} dataset: expected an array`);
  }

  for (const puzzle of puzzles) {
    if (
      !puzzle ||
      typeof puzzle.id !== 'string' ||
      puzzle.id.length === 0 ||
      !Number.isFinite(puzzle.rating)
    ) {
      throw new Error(`Invalid puzzle entry in ${theme} dataset`);
    }
  }
}

/**
 * Clear cached datasets. Intended for tests and explicit cache resets.
 *
 * @param {string} [theme] - Clear one theme, or all themes when omitted.
 */
export function clearDatasetCache(theme) {
  if (theme === undefined) {
    datasetCache.clear();
    return;
  }

  datasetCache.delete(theme);
}
