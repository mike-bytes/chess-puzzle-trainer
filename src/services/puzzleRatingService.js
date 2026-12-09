import { THEMES } from '../constants/puzzleThemes.js';

const INITIAL_RATING = 400;
const INITIAL_RD = 200;
const INITIAL_VOLATILITY = 0.06;

const DEFAULT_PUZZLE_RD = 100;
const GLICKO_SCALE = 173.7178;
const TAU = 0.5;
const EPSILON = 0.000001;

const MAX_ITERATIONS = 100;

function createRatingProfile() {
  return {
    rating: INITIAL_RATING,
    highestRating: INITIAL_RATING,
    ratingDeviation: INITIAL_RD,
    volatility: INITIAL_VOLATILITY,
    highestPuzzleRatingSolved: null,
    puzzlesPlayed: 0,
  };
}

function toGlickoScale(rating, rd) {
  return {
    mu: (rating - 1500) / GLICKO_SCALE,
    phi: rd / GLICKO_SCALE,
  };
}

function fromGlickoScale(mu, phi) {
  return {
    rating: mu * GLICKO_SCALE + 1500,
    ratingDeviation: phi * GLICKO_SCALE,
  };
}

function g(phi) {
  return 1 / Math.sqrt(1 + (3 * phi ** 2) / Math.PI ** 2);
}

function expectedScore(mu, opponentMu, opponentPhi) {
  return 1 / (1 + Math.exp(-g(opponentPhi) * (mu - opponentMu)));
}

function calculateNewVolatility(phi, sigma, variance, delta) {
  const a = Math.log(sigma ** 2);

  const f = (x) => {
    const expX = Math.exp(x);
    const numerator = expX * (delta ** 2 - phi ** 2 - variance - expX);
    const denominator = 2 * (phi ** 2 + variance + expX) ** 2;

    return numerator / denominator - (x - a) / TAU ** 2;
  };

  let A = a;
  let B;

  if (delta ** 2 > phi ** 2 + variance) {
    B = Math.log(delta ** 2 - phi ** 2 - variance);
  } else {
    let k = 1;

    while (f(a - k * TAU) < 0 && k < MAX_ITERATIONS) {
      k += 1;
    }

    B = a - k * TAU;
  }

  let fA = f(A);
  let fB = f(B);
  let iterations = 0;

  while (Math.abs(B - A) > EPSILON && iterations < MAX_ITERATIONS) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);

    if (fC * fB < 0) {
      A = B;
      fA = fB;
    } else {
      fA /= 2;
    }

    B = C;
    fB = fC;
    iterations += 1;
  }

  return Math.exp(A / 2);
}

function updateGlicko2(profile, opponentRating, opponentRD, score) {
  const { mu, phi } = toGlickoScale(profile.rating, profile.ratingDeviation);

  const opponent = toGlickoScale(opponentRating, opponentRD);
  const gValue = g(opponent.phi);
  const expected = expectedScore(mu, opponent.mu, opponent.phi);

  const variance = 1 / (gValue ** 2 * expected * (1 - expected));
  const delta = variance * gValue * (score - expected);

  const newVolatility = calculateNewVolatility(
    phi,
    profile.volatility,
    variance,
    delta
  );

  const phiStar = Math.sqrt(phi ** 2 + newVolatility ** 2);
  const newPhi = 1 / Math.sqrt(1 / phiStar ** 2 + 1 / variance);
  const newMu = mu + newPhi ** 2 * gValue * (score - expected);

  const result = fromGlickoScale(newMu, newPhi);

  const rating = Math.round(result.rating);

  return {
    ...profile,
    rating,
    highestRating: Math.max(profile.highestRating, rating),
    ratingDeviation: result.ratingDeviation,
    volatility: newVolatility,
  };
}

export class PuzzleRatingService {
  constructor({ storage = globalThis.localStorage } = {}) {
    this.storage = storage;
    this.overall = createRatingProfile();
    this.themes = Object.fromEntries(
      THEMES.map((theme) => [theme, createRatingProfile()])
    );
  }

  get state() {
    return {
      overall: { ...this.overall },
      themes: Object.fromEntries(
        Object.entries(this.themes).map(([theme, profile]) => [
          theme,
          { ...profile },
        ])
      ),
    };
  }

  recordPuzzleResult({ theme, puzzleRating, solvedWithoutMistakes }) {
    if (!THEMES.includes(theme)) {
      throw new Error(`Unknown puzzle theme: ${theme}`);
    }

    if (!Number.isFinite(puzzleRating) || puzzleRating <= 0) {
      throw new Error('Puzzle rating must be a positive number');
    }

    if (typeof solvedWithoutMistakes !== 'boolean') {
      throw new Error(
        'Puzzle result must specify whether it was solved cleanly'
      );
    }

    const score = solvedWithoutMistakes ? 1 : 0;

    this.overall = updateGlicko2(
      this.overall,
      puzzleRating,
      DEFAULT_PUZZLE_RD,
      score
    );

    this.themes[theme] = updateGlicko2(
      this.themes[theme],
      puzzleRating,
      DEFAULT_PUZZLE_RD,
      score
    );

    this.overall.puzzlesPlayed += 1;
    this.themes[theme].puzzlesPlayed += 1;

    if (solvedWithoutMistakes) {
      this.overall.highestPuzzleRatingSolved = Math.max(
        this.overall.highestPuzzleRatingSolved ?? 0,
        puzzleRating
      );

      this.themes[theme].highestPuzzleRatingSolved = Math.max(
        this.themes[theme].highestPuzzleRatingSolved ?? 0,
        puzzleRating
      );
    }

    return this.state;
  }

  save() {
    try {
      this.storage.setItem(
        'chess-puzzle-trainer-ratings',
        JSON.stringify({
          version: 1,
          overall: this.overall,
          themes: this.themes,
        })
      );

      return true;
    } catch {
      return false;
    }
  }

  load() {
    let saved;

    try {
      const raw = this.storage.getItem('chess-puzzle-trainer-ratings');
      if (!raw) return false;

      saved = JSON.parse(raw);
    } catch {
      return false;
    }

    if (
      saved?.version !== 1 ||
      !this.isValidProfile(saved.overall) ||
      !saved.themes ||
      !THEMES.every((theme) => this.isValidProfile(saved.themes[theme]))
    ) {
      return false;
    }

    this.overall = {
      ...saved.overall,
      puzzlesPlayed: saved.overall.puzzlesPlayed ?? 0,
    };

    this.themes = Object.fromEntries(
      THEMES.map((theme) => [
        theme,
        {
          ...saved.themes[theme],
          puzzlesPlayed: saved.themes[theme].puzzlesPlayed ?? 0,
        },
      ])
    );

    return true;
  }

  isValidProfile(profile) {
    return (
      profile &&
      Number.isFinite(profile.rating) &&
      Number.isFinite(profile.highestRating) &&
      Number.isFinite(profile.ratingDeviation) &&
      Number.isFinite(profile.volatility) &&
      (profile.highestPuzzleRatingSolved === null ||
        Number.isFinite(profile.highestPuzzleRatingSolved)) &&
      (profile.puzzlesPlayed === undefined ||
        (Number.isInteger(profile.puzzlesPlayed) && profile.puzzlesPlayed >= 0))
    );
  }
}
