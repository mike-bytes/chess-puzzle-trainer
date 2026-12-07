const LICHESS_PUZZLE_API_URL = 'https://lichess.org/api/puzzle/next';

/**
 * Fetch a random puzzle from Lichess.
 *
 * GET https://lichess.org/api/puzzle/next
 *
 * No authentication or API token is required. The response is requested as
 * JSON via the `Accept` header. HTTP errors and network failures are surfaced
 * as thrown errors so the caller can decide how to present them.
 *
 * @returns {Promise<Object>} the raw Lichess puzzle API response
 * @throws {Error} on network failure, non-OK HTTP status, or invalid JSON
 */
export async function fetchRandomPuzzle() {
  let response;
  try {
    response = await fetch(LICHESS_PUZZLE_API_URL, {
      headers: {
        Accept: 'application/json',
      },
    });
  } catch (error) {
    throw new Error(`Network error while contacting Lichess: ${error.message}`);
  }

  if (!response.ok) {
    throw new Error(
      `Lichess API returned ${response.status} ${response.statusText}`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error(`Lichess API returned invalid JSON: ${error.message}`);
  }

  return data;
}

/**
 * Fetch a specific puzzle from Lichess by ID.
 *
 * @param {string} id - Lichess puzzle ID.
 * @returns {Promise<Object>} Raw Lichess puzzle response.
 */
export async function fetchPuzzleById(id) {
  if (typeof id !== 'string' || id.length === 0) {
    throw new Error('A valid puzzle ID is required');
  }

  const url = `https://lichess.org/api/puzzle/${encodeURIComponent(id)}`;

  let response;

  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });
  } catch (error) {
    throw new Error(
      `Network error while retrieving puzzle ${id}: ${error.message}`
    );
  }

  if (!response.ok) {
    throw new Error(
      `Lichess API returned ${response.status} ${response.statusText} for puzzle ${id}`
    );
  }

  try {
    return await response.json();
  } catch (error) {
    throw new Error(
      `Lichess API returned invalid JSON for puzzle ${id}: ${error.message}`
    );
  }
}
