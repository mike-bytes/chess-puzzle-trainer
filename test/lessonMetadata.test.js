import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import lessons, {
  LESSON_THEMES,
  LESSON_CONFIG,
} from '../src/lessons/lessonMetadata.js';

describe('Lesson metadata', () => {
  it('defines 15 lessons with unique IDs', () => {
    assert.equal(lessons.length, 15);
    assert.equal(new Set(lessons.map((lesson) => lesson.id)).size, 15);
  });

  it('orders lessons sequentially from 1 to 15', () => {
    assert.deepEqual(
      lessons.map((lesson) => lesson.order),
      Array.from({ length: 15 }, (_, index) => index + 1)
    );
  });

  it('defines all 14 individual Lichess themes', () => {
    assert.equal(LESSON_THEMES.length, 14);
    assert.equal(new Set(LESSON_THEMES).size, 14);
  });

  it('maps each individual lesson to a valid theme', () => {
    lessons.slice(0, 14).forEach((lesson) => {
      assert.ok(LESSON_THEMES.includes(lesson.theme));
    });
  });

  it('assigns all themes to Mixed Tactics', () => {
    assert.deepEqual(lessons[14].theme, LESSON_THEMES);
  });

  it('has valid difficulty ranges for every lesson', () => {
    lessons.forEach((lesson) => {
      assert.ok(lesson.ratingMin < lesson.startingRating);
      assert.ok(lesson.startingRating < lesson.ratingMax);
    });
  });

  it('uses the approved beginner-friendly starting ratings', () => {
    assert.deepEqual(
      lessons.map((lesson) => lesson.startingRating),
      [
        650, // Checkmate in 1
        750, // Hanging Pieces
        750, // Forks
        900, // Pins
        750, // Skewers
        750, // Checkmate in 2
        900, // Discovered Attacks
        1100, // Removing the Defender
        1000, // Deflection
        1100, // Trapped Pieces
        850, // Checkmate in 3
        1100, // Attraction
        1200, // Clearance
        1200, // Interference
        850, // Mixed Tactics
      ]
    );
  });

  it('defines the agreed lesson completion and rating adjustments', () => {
    assert.equal(LESSON_CONFIG.puzzlesToComplete, 10);
    assert.equal(LESSON_CONFIG.ratingAdjustment.correct, 15);
    assert.equal(LESSON_CONFIG.ratingAdjustment.incorrect, -25);
  });

  it('provides descriptions, explanations, and example placeholders', () => {
    lessons.forEach((lesson) => {
      assert.ok(lesson.title);
      assert.ok(lesson.description);
      assert.ok(lesson.explanation);
      assert.equal(lesson.example, null);
    });
  });
});
