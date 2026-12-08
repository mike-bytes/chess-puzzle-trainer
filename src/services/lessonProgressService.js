import LESSONS, { LESSON_CONFIG } from '../lessons/lessonMetadata.js';

const STORAGE_KEY = 'chess-puzzle-trainer-progress';
const PROGRESS_VERSION = 2;
const PREVIOUS_PROGRESS_VERSION = 1;

export class LessonProgressService {
  constructor({ storage = globalThis.localStorage } = {}) {
    this.storage = storage;
    this.progress = this.createInitialProgress();
  }

  createInitialProgress() {
    const lessons = {};

    for (const lesson of LESSONS) {
      lessons[lesson.id] = {
        unlocked: lesson.order === 1,
        completed: false,
        completedCount: 0,
        totalPuzzlesCompleted: 0,
        currentRating: lesson.startingRating,
        highestRating: lesson.startingRating,
      };
    }

    return {
      version: PROGRESS_VERSION,
      currentLessonId: LESSONS[0].id,
      lessons,
    };
  }

  get state() {
    return structuredClone(this.progress);
  }

  save() {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    return this.state;
  }

  load() {
    const saved = this.storage.getItem(STORAGE_KEY);

    if (!saved) {
      return this.state;
    }

    try {
      const parsed = JSON.parse(saved);

      if (parsed?.version === PREVIOUS_PROGRESS_VERSION) {
        if (!this.isValidProgress(parsed, true)) {
          return this.state;
        }

        for (const lesson of LESSONS) {
          const entry = parsed.lessons[lesson.id];
          entry.totalPuzzlesCompleted = entry.completedCount;
        }

        parsed.version = PROGRESS_VERSION;
      }

      if (!this.isValidProgress(parsed)) {
        return this.state;
      }

      this.progress = parsed;
      this.save();

      return this.state;
    } catch {
      return this.state;
    }
  }

  isValidProgress(progress, allowLegacy = false) {
    if (
      !progress ||
      ![
        PROGRESS_VERSION,
        ...(allowLegacy ? [PREVIOUS_PROGRESS_VERSION] : []),
      ].includes(progress.version) ||
      !progress.lessons ||
      typeof progress.lessons !== 'object'
    ) {
      return false;
    }

    return LESSONS.every((lesson) => {
      const entry = progress.lessons[lesson.id];

      return (
        entry &&
        typeof entry.unlocked === 'boolean' &&
        typeof entry.completed === 'boolean' &&
        Number.isInteger(entry.completedCount) &&
        entry.completedCount >= 0 &&
        entry.completedCount <= LESSON_CONFIG.puzzlesToComplete &&
        (allowLegacy ||
          (Number.isInteger(entry.totalPuzzlesCompleted) &&
            entry.totalPuzzlesCompleted >= entry.completedCount)) &&
        Number.isFinite(entry.currentRating) &&
        Number.isFinite(entry.highestRating)
      );
    });
  }

  getLessonProgress(lessonId) {
    const progress = this.progress.lessons[lessonId];

    if (!progress) {
      throw new Error(`Unknown lesson: ${lessonId}`);
    }

    return structuredClone(progress);
  }

  setCurrentLesson(lessonId) {
    const lesson = LESSONS.find((item) => item.id === lessonId);
    const progress = this.progress.lessons[lessonId];

    if (!lesson || !progress) {
      throw new Error(`Unknown lesson: ${lessonId}`);
    }

    if (!progress.unlocked) {
      throw new Error(`Lesson is locked: ${lessonId}`);
    }

    this.progress.currentLessonId = lessonId;
    return this.save();
  }

  updateCurrentRating(lessonId, rating) {
    const lesson = LESSONS.find((item) => item.id === lessonId);
    const progress = this.progress.lessons[lessonId];

    if (!lesson || !progress) {
      throw new Error(`Unknown lesson: ${lessonId}`);
    }

    if (!progress.unlocked) {
      throw new Error(`Lesson is locked: ${lessonId}`);
    }

    if (!Number.isFinite(rating)) {
      throw new Error('Rating must be a finite number');
    }

    progress.currentRating = Math.max(
      lesson.ratingMin,
      Math.min(rating, lesson.ratingMax)
    );

    return this.save();
  }

  updateLessonRating(lessonId, rating) {
    const lesson = LESSONS.find((item) => item.id === lessonId);
    const progress = this.progress.lessons[lessonId];

    if (!lesson || !progress) {
      throw new Error(`Unknown lesson: ${lessonId}`);
    }

    if (!progress.unlocked) {
      throw new Error(`Lesson is locked: ${lessonId}`);
    }

    if (!Number.isFinite(rating)) {
      throw new Error('Rating must be a finite number');
    }

    const boundedRating = Math.max(
      lesson.ratingMin,
      Math.min(rating, lesson.ratingMax)
    );

    progress.currentRating = boundedRating;
    progress.highestRating = Math.max(progress.highestRating, boundedRating);

    return this.save();
  }

  recordPuzzleCompleted(lessonId, rating) {
    const lesson = LESSONS.find((item) => item.id === lessonId);
    const progress = this.progress.lessons[lessonId];

    if (!lesson || !progress) {
      throw new Error(`Unknown lesson: ${lessonId}`);
    }

    if (!progress.unlocked) {
      throw new Error(`Lesson is locked: ${lessonId}`);
    }

    if (!Number.isFinite(rating)) {
      throw new Error('Rating must be a finite number');
    }

    const boundedRating = Math.max(
      lesson.ratingMin,
      Math.min(rating, lesson.ratingMax)
    );

    progress.currentRating = boundedRating;
    progress.highestRating = Math.max(progress.highestRating, boundedRating);
    progress.totalPuzzlesCompleted += 1;

    if (!progress.completed) {
      progress.completedCount = Math.min(
        progress.completedCount + 1,
        LESSON_CONFIG.puzzlesToComplete
      );

      if (progress.completedCount >= LESSON_CONFIG.puzzlesToComplete) {
        progress.completed = true;

        const nextLesson = LESSONS.find(
          (item) => item.order === lesson.order + 1
        );

        if (nextLesson) {
          this.progress.lessons[nextLesson.id].unlocked = true;
        }
      }
    }

    return this.save();
  }
}
