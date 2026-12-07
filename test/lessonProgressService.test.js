import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import LESSONS from '../src/lessons/lessonMetadata.js';
import { LessonProgressService } from '../src/services/lessonProgressService.js';

function createStorage(initialValue = null) {
  let value = initialValue;

  return {
    getItem() {
      return value;
    },
    setItem(key, newValue) {
      value = newValue;
    },
    get value() {
      return value;
    },
  };
}

describe('LessonProgressService', () => {
  it('initializes progress for all 15 lessons', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    assert.equal(Object.keys(service.state.lessons).length, 15);

    for (const lesson of LESSONS) {
      assert.ok(service.state.lessons[lesson.id]);
    }
  });

  it('unlocks only the first lesson initially', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    const unlocked = Object.entries(service.state.lessons)
      .filter(([, progress]) => progress.unlocked)
      .map(([id]) => id);

    assert.deepEqual(unlocked, ['mate-in-1']);
  });

  it('initializes every lesson at its configured starting rating', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    for (const lesson of LESSONS) {
      const progress = service.state.lessons[lesson.id];

      assert.equal(progress.currentRating, lesson.startingRating);
      assert.equal(progress.highestRating, lesson.startingRating);
    }
  });

  it('initializes all lessons as incomplete with zero completed puzzles', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    for (const progress of Object.values(service.state.lessons)) {
      assert.equal(progress.completed, false);
      assert.equal(progress.completedCount, 0);
    }
  });

  it('sets the first lesson as the current lesson', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    assert.equal(service.state.currentLessonId, 'mate-in-1');
  });

  it('returns a copy of progress state', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    const state = service.state;
    state.lessons['mate-in-1'].completed = true;

    assert.equal(service.state.lessons['mate-in-1'].completed, false);
  });

  it('saves progress to storage', () => {
    const storage = createStorage();
    const service = new LessonProgressService({ storage });

    service.save();

    assert.ok(storage.value);

    const saved = JSON.parse(storage.value);
    assert.equal(saved.version, 1);
    assert.equal(saved.currentLessonId, 'mate-in-1');
  });

  it('loads valid saved progress', () => {
    const storage = createStorage();
    const original = new LessonProgressService({ storage });

    original.progress.lessons['mate-in-1'].completed = true;
    original.progress.lessons['mate-in-1'].completedCount = 10;
    original.save();

    const restored = new LessonProgressService({ storage });
    restored.load();

    assert.equal(restored.state.lessons['mate-in-1'].completed, true);
    assert.equal(restored.state.lessons['mate-in-1'].completedCount, 10);
  });

  it('keeps initial progress when storage is empty', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    service.load();

    assert.equal(service.state.currentLessonId, 'mate-in-1');
    assert.equal(service.state.lessons['mate-in-1'].completed, false);
  });

  it('handles malformed saved JSON', () => {
    const service = new LessonProgressService({
      storage: createStorage('{invalid json'),
    });

    assert.doesNotThrow(() => service.load());
    assert.equal(service.state.currentLessonId, 'mate-in-1');
  });

  it('rejects saved progress with an incompatible version', () => {
    const saved = {
      version: 99,
      lessons: {},
    };

    const service = new LessonProgressService({
      storage: createStorage(JSON.stringify(saved)),
    });

    service.load();

    assert.equal(service.state.version, 1);
    assert.equal(service.state.currentLessonId, 'mate-in-1');
  });

  it('rejects saved progress with invalid lesson data', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    const invalid = service.state;
    invalid.lessons['mate-in-1'].completedCount = 99;

    const anotherService = new LessonProgressService({
      storage: createStorage(JSON.stringify(invalid)),
    });

    anotherService.load();

    assert.equal(anotherService.state.lessons['mate-in-1'].completedCount, 0);
  });

  it('allows selecting an unlocked lesson', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    service.setCurrentLesson('mate-in-1');

    assert.equal(service.state.currentLessonId, 'mate-in-1');
  });

  it('rejects selecting a locked lesson', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    assert.throws(() => service.setCurrentLesson('forks'), /Lesson is locked/);
  });

  it('updates current and highest ratings', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    service.updateLessonRating('mate-in-1', 700);

    const progress = service.getLessonProgress('mate-in-1');

    assert.equal(progress.currentRating, 700);
    assert.equal(progress.highestRating, 700);
  });

  it('does not lower the highest rating when current rating decreases', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    service.updateLessonRating('mate-in-1', 700);
    service.updateLessonRating('mate-in-1', 600);

    const progress = service.getLessonProgress('mate-in-1');

    assert.equal(progress.currentRating, 600);
    assert.equal(progress.highestRating, 700);
  });

  it('clamps ratings to the lesson difficulty range', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    const lesson = LESSONS[0];

    service.updateLessonRating(lesson.id, lesson.ratingMax + 500);

    assert.equal(
      service.getLessonProgress(lesson.id).currentRating,
      lesson.ratingMax
    );
  });

  it('records completed puzzles', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    service.recordPuzzleCompleted('mate-in-1', 415);

    const progress = service.getLessonProgress('mate-in-1');

    assert.equal(progress.completedCount, 1);
    assert.equal(progress.currentRating, 415);
  });

  it('completes a lesson after 10 puzzles', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    for (let i = 0; i < 10; i += 1) {
      service.recordPuzzleCompleted('mate-in-1', 400);
    }

    const progress = service.getLessonProgress('mate-in-1');

    assert.equal(progress.completed, true);
    assert.equal(progress.completedCount, 10);
  });

  it('unlocks the next lesson when a lesson is completed', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    for (let i = 0; i < 10; i += 1) {
      service.recordPuzzleCompleted('mate-in-1', 400);
    }

    assert.equal(service.getLessonProgress('hanging-pieces').unlocked, true);
  });

  it('does not unlock later lessons prematurely', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    for (let i = 0; i < 9; i += 1) {
      service.recordPuzzleCompleted('mate-in-1', 400);
    }

    assert.equal(service.getLessonProgress('hanging-pieces').unlocked, false);
  });

  it('does not increase historical completion count when replaying a completed lesson', () => {
    const service = new LessonProgressService({
      storage: createStorage(),
    });

    for (let i = 0; i < 10; i += 1) {
      service.recordPuzzleCompleted('mate-in-1', 400);
    }

    service.recordPuzzleCompleted('mate-in-1', 415);

    const progress = service.getLessonProgress('mate-in-1');

    assert.equal(progress.completedCount, 10);
    assert.equal(progress.currentRating, 415);
  });

  it('persists progression and unlocking', () => {
    const storage = createStorage();
    const service = new LessonProgressService({ storage });

    for (let i = 0; i < 10; i += 1) {
      service.recordPuzzleCompleted('mate-in-1', 400);
    }

    const restored = new LessonProgressService({ storage });
    restored.load();

    assert.equal(restored.getLessonProgress('mate-in-1').completed, true);
    assert.equal(restored.getLessonProgress('hanging-pieces').unlocked, true);
  });
});
