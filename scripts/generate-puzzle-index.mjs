import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

import { LESSON_THEMES } from '../src/lessons/lessonMetadata.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');
const INPUT_PATH = path.join(SCRIPT_DIR, 'puzzles.csv');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'public', 'data', 'puzzles');

const MAX_RATING = 10000;

const QUALITY_FILTERS = [
  { maxRating: 999, popularity: 60, ratingDeviation: 150, plays: 100 },
  { maxRating: 1399, popularity: 70, ratingDeviation: 125, plays: 150 },
  { maxRating: Infinity, popularity: 80, ratingDeviation: 100, plays: 150 },
];

const REQUIRED_COLUMNS = [
  'PuzzleId',
  'Rating',
  'RatingDeviation',
  'Popularity',
  'NbPlays',
  'Themes',
];

function parseCsvLine(line) {
  const fields = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      fields.push(field);
      field = '';
    } else {
      field += char;
    }
  }

  if (inQuotes) {
    throw new Error('Malformed CSV row: unterminated quoted field.');
  }

  fields.push(field);
  return fields;
}

function getQualityFilter(rating) {
  return QUALITY_FILTERS.find((filter) => rating <= filter.maxRating);
}

function passesQualityFilter(popularity, deviation, plays, filter) {
  return (
    popularity >= filter.popularity &&
    deviation <= filter.ratingDeviation &&
    plays >= filter.plays
  );
}

function writeChunk(output, chunk) {
  if (output.write(chunk)) {
    return Promise.resolve();
  }

  return once(output, 'drain');
}

async function writeShard(theme, puzzles) {
  puzzles.sort((a, b) => a.rating - b.rating || a.id.localeCompare(b.id));

  const outputPath = path.join(OUTPUT_DIR, `${theme}.json`);
  const tempPath = `${outputPath}.tmp`;
  const output = fs.createWriteStream(tempPath, { encoding: 'utf8' });

  try {
    await writeChunk(output, '[');

    for (let i = 0; i < puzzles.length; i++) {
      if (i > 0) {
        await writeChunk(output, ',');
      }

      await writeChunk(output, JSON.stringify(puzzles[i]));
    }

    await writeChunk(output, ']');
    output.end();
    await once(output, 'finish');

    const stats = await fs.promises.stat(tempPath);

    if (stats.size === 0) {
      throw new Error(`Generated shard is empty: ${theme}`);
    }

    await fs.promises.rename(tempPath, outputPath);

    return stats.size;
  } catch (error) {
    output.destroy();
    await fs.promises.rm(tempPath, { force: true });
    throw error;
  }
}

async function generatePuzzleShards() {
  if (!Array.isArray(LESSON_THEMES) || LESSON_THEMES.length !== 14) {
    throw new Error('Expected LESSON_THEMES to contain 14 themes.');
  }

  if (!fs.existsSync(INPUT_PATH)) {
    throw new Error(`Puzzle CSV not found: ${INPUT_PATH}`);
  }

  await fs.promises.mkdir(OUTPUT_DIR, { recursive: true });

  const puzzlesByTheme = Object.fromEntries(
    LESSON_THEMES.map((theme) => [theme, []])
  );

  const stats = {
    processedRows: 0,
    includedPuzzles: 0,
    shardEntries: 0,
    skippedRows: 0,
    qualityRejected: 0,
    unmatchedThemes: 0,
  };

  const input = fs.createReadStream(INPUT_PATH, { encoding: 'utf8' });
  const lines = readline.createInterface({
    input,
    crlfDelay: Infinity,
  });

  let headerIndexes;

  try {
    for await (const line of lines) {
      if (!headerIndexes) {
        const headers = parseCsvLine(line).map((value) =>
          value.replace(/^\uFEFF/, '').trim()
        );

        headerIndexes = Object.fromEntries(
          REQUIRED_COLUMNS.map((column) => {
            const index = headers.indexOf(column);

            if (index === -1) {
              throw new Error(`Required CSV column "${column}" was not found.`);
            }

            return [column, index];
          })
        );

        continue;
      }

      if (!line.trim()) continue;

      stats.processedRows++;

      let fields;

      try {
        fields = parseCsvLine(line);
      } catch {
        stats.skippedRows++;
        continue;
      }

      const requiredFieldCount = Math.max(...Object.values(headerIndexes)) + 1;

      if (fields.length < requiredFieldCount) {
        stats.skippedRows++;
        continue;
      }

      const puzzleId = fields[headerIndexes.PuzzleId];
      const rating = Number(fields[headerIndexes.Rating]);
      const deviation = Number(fields[headerIndexes.RatingDeviation]);
      const popularity = Number(fields[headerIndexes.Popularity]);
      const plays = Number(fields[headerIndexes.NbPlays]);
      const themesValue = fields[headerIndexes.Themes];

      if (
        !puzzleId ||
        !themesValue ||
        !Number.isFinite(rating) ||
        !Number.isFinite(deviation) ||
        !Number.isFinite(popularity) ||
        !Number.isFinite(plays) ||
        !Number.isInteger(rating) ||
        rating < 0 ||
        rating >= MAX_RATING
      ) {
        stats.skippedRows++;
        continue;
      }

      const filter = getQualityFilter(rating);

      if (!passesQualityFilter(popularity, deviation, plays, filter)) {
        stats.qualityRejected++;
        continue;
      }

      const sourceThemes = new Set(themesValue.split(/\s+/));
      const matchedThemes = LESSON_THEMES.filter((theme) =>
        sourceThemes.has(theme)
      );

      if (matchedThemes.length === 0) {
        stats.unmatchedThemes++;
        continue;
      }

      const entry = { id: puzzleId, rating };

      for (const theme of matchedThemes) {
        puzzlesByTheme[theme].push(entry);
        stats.shardEntries++;
      }

      stats.includedPuzzles++;
    }

    if (!headerIndexes) {
      throw new Error('Puzzle CSV is empty or has no header row.');
    }

    if (stats.includedPuzzles === 0) {
      throw new Error('No puzzles matched the selected themes and filters.');
    }
  } finally {
    lines.close();
  }

  console.log('\nWriting sorted theme shards...');

  const shardSizes = {};

  for (const theme of LESSON_THEMES) {
    const puzzles = puzzlesByTheme[theme];

    if (puzzles.length === 0) {
      throw new Error(`No puzzles found for theme: ${theme}`);
    }

    shardSizes[theme] = await writeShard(theme, puzzles);
  }

  console.log('\nPuzzle shard generation complete.');
  console.log(`Rows processed: ${stats.processedRows.toLocaleString()}`);
  console.log(
    `Unique source puzzles included: ${stats.includedPuzzles.toLocaleString()}`
  );
  console.log(
    `Total entries across shards: ${stats.shardEntries.toLocaleString()}`
  );
  console.log(`Skipped invalid rows: ${stats.skippedRows.toLocaleString()}`);
  console.log(
    `Rejected by quality filters: ${stats.qualityRejected.toLocaleString()}`
  );
  console.log(
    `No selected lesson theme: ${stats.unmatchedThemes.toLocaleString()}`
  );

  console.log('\nShard sizes:');

  for (const theme of LESSON_THEMES) {
    console.log(
      `${theme}: ${puzzlesByTheme[theme].length.toLocaleString()} puzzles, ` +
        `${(shardSizes[theme] / (1024 * 1024)).toFixed(2)} MB`
    );
  }

  const totalSize = Object.values(shardSizes).reduce(
    (sum, size) => sum + size,
    0
  );

  console.log(
    `\nTotal shard size: ${(totalSize / (1024 * 1024)).toFixed(2)} MB`
  );
  console.log(`Output directory: ${OUTPUT_DIR}`);
}

generatePuzzleShards().catch((error) => {
  console.error('\nPuzzle shard generation failed:', error.message);
  process.exitCode = 1;
});
