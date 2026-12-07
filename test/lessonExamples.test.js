import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { LESSON_EXAMPLES } from '../src/lessons/lessonExamples.js';
import { LESSONS } from '../src/lessons/lessonMetadata.js';

test('has one example entry for every lesson', () => {
  assert.deepEqual(
    Object.keys(LESSON_EXAMPLES).sort(),
    LESSONS.map((lesson) => lesson.id).sort()
  );
});

test('every populated example has valid metadata and a legal move sequence', () => {
  for (const [lessonId, example] of Object.entries(LESSON_EXAMPLES)) {
    if (!example.startingFen) {
      assert.equal(example.moves.length, 0);
      continue;
    }

    assert.ok(example.id, `${lessonId}: missing example ID`);
    assert.ok(example.title, `${lessonId}: missing title`);
    assert.ok(example.description, `${lessonId}: missing description`);
    assert.ok(example.conclusion, `${lessonId}: missing conclusion`);
    assert.ok(example.moves.length > 0, `${lessonId}: missing moves`);

    const game = new Chess(example.startingFen);

    for (const [index, move] of example.moves.entries()) {
      assert.ok(move.uci, `${lessonId}: move ${index + 1} is missing UCI`);
      assert.ok(
        move.explanation,
        `${lessonId}: move ${index + 1} is missing an explanation`
      );

      const appliedMove = game.move({
        from: move.uci.slice(0, 2),
        to: move.uci.slice(2, 4),
        ...(move.uci.length === 5 ? { promotion: move.uci[4] } : {}),
      });

      assert.ok(
        appliedMove,
        `${lessonId}: illegal move ${move.uci} at move ${index + 1}`
      );
    }
  }
});

test('Checkmate in 1 example ends in checkmate', () => {
  const example = LESSON_EXAMPLES['mate-in-1'];
  const game = new Chess(example.startingFen);

  for (const move of example.moves) {
    game.move({
      from: move.uci.slice(0, 2),
      to: move.uci.slice(2, 4),
      ...(move.uci.length === 5 ? { promotion: move.uci[4] } : {}),
    });
  }

  assert.equal(game.isCheckmate(), true);
});
