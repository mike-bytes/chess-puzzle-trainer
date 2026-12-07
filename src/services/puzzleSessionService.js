import LESSONS, { LESSON_CONFIG } from '../lessons/lessonMetadata.js';
import { selectPuzzle } from './puzzleSelectionService.js';
import { getPuzzleById } from './puzzleService.js';

/**
 * Manages an active lesson's puzzle session.
 */
export class PuzzleSessionService {
  constructor({
    lessons = LESSONS,
    select = selectPuzzle,
    retrieve = getPuzzleById,
  } = {}) {
    this.lessons = lessons;
    this.select = select;
    this.retrieve = retrieve;

    this.lesson = null;
    this.targetRating = null;
    this.completedCount = 0;
    this.seenPuzzleIds = new Set();
    this.unavailablePuzzleIds = new Set();
    this.currentPuzzle = null;
  }

  get state() {
    return {
      lesson: this.lesson,
      targetRating: this.targetRating,
      completedCount: this.completedCount,
      puzzlesToComplete: LESSON_CONFIG.puzzlesToComplete,
      completed: this.completedCount >= LESSON_CONFIG.puzzlesToComplete,
      currentPuzzle: this.currentPuzzle,
    };
  }

  startLesson(lessonId, startingRating = null, completedCount = 0) {
    const lesson = this.lessons.find((item) => item.id === lessonId);

    if (!lesson) {
      throw new Error(`Unknown lesson: ${lessonId}`);
    }

    const initialRating = startingRating ?? lesson.startingRating;

    if (!Number.isFinite(initialRating)) {
      throw new Error('Starting rating must be a finite number');
    }

    if (
      !Number.isInteger(completedCount) ||
      completedCount < 0 ||
      completedCount > LESSON_CONFIG.puzzlesToComplete
    ) {
      throw new Error('Completed count is outside the valid range');
    }

    this.lesson = lesson;
    this.targetRating = Math.max(
      lesson.ratingMin,
      Math.min(initialRating, lesson.ratingMax)
    );
    this.completedCount = completedCount;
    this.currentPuzzle = null;
    this.unavailablePuzzleIds.clear();

    return this.state;
  }

  async loadNextPuzzle() {
    if (!this.lesson) {
      throw new Error('Start a lesson before loading a puzzle');
    }
    if (this.state.completed) {
      throw new Error('The lesson is already completed');
    }
    if (this.currentPuzzle) {
      throw new Error('Complete the active puzzle before loading another');
    }

    const selected = await this.select({
      lesson: this.lesson,
      targetRating: this.targetRating,
      seenPuzzleIds: this.seenPuzzleIds,
      unavailablePuzzleIds: this.unavailablePuzzleIds,
    });

    try {
      const puzzle = await this.retrieve(selected);

      this.seenPuzzleIds.add(selected.id);
      this.currentPuzzle = puzzle;

      return puzzle;
    } catch (error) {
      this.unavailablePuzzleIds.add(selected.id);
      throw error;
    }
  }

  recordCorrectPuzzle() {
    if (!this.currentPuzzle) {
      throw new Error('There is no active puzzle');
    }

    this.completedCount += 1;
    this.targetRating = Math.min(
      this.lesson.ratingMax,
      this.targetRating + LESSON_CONFIG.ratingAdjustment.correct
    );
    this.currentPuzzle = null;

    return this.state;
  }

  recordIncorrectMove() {
    if (!this.currentPuzzle) {
      throw new Error('There is no active puzzle');
    }

    this.targetRating = Math.max(
      this.lesson.ratingMin,
      this.targetRating + LESSON_CONFIG.ratingAdjustment.incorrect
    );

    return this.state;
  }
}
