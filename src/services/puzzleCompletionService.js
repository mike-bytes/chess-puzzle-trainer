export class PuzzleCompletionService {
  constructor({ session, lessonProgress, puzzleRatings, dragonProfile }) {
    this.session = session;
    this.lessonProgress = lessonProgress;
    this.puzzleRatings = puzzleRatings;
    this.dragonProfile = dragonProfile;
  }

  completePuzzle() {
    if (!this.session.state.currentPuzzle) {
      throw new Error('There is no active puzzle');
    }

    const currentPuzzle = this.session.state.currentPuzzle;

    if (!this.session.state.completed && !this.session.state.currentPuzzle) {
      throw new Error('There is no active puzzle');
    }

    const previousLevel = this.dragonProfile.state.level;
    const hadIncorrectMove = this.session.state.currentPuzzleHadIncorrectMove;

    const selectedTheme =
      currentPuzzle.theme ??
      (Array.isArray(this.session.state.lesson.theme)
        ? currentPuzzle.themes?.find((theme) =>
            this.session.state.lesson.theme.includes(theme)
          )
        : this.session.state.lesson.theme);

    if (selectedTheme) {
      this.puzzleRatings.recordPuzzleResult({
        theme: selectedTheme,
        puzzleRating: currentPuzzle.rating,
        solvedWithoutMistakes: !hadIncorrectMove,
      });

      this.puzzleRatings.save();
    }

    if (hadIncorrectMove) {
      this.session.recordSolvedPuzzleWithMistake();
    } else {
      this.session.recordCorrectPuzzle();

      this.lessonProgress.recordPuzzleCompleted(
        this.session.state.lesson.id,
        this.session.state.targetRating
      );
    }

    this.dragonProfile.addSnacks(10);

    return {
      hadIncorrectMove,
      lessonCompleted: !hadIncorrectMove && this.session.state.completed,
      levelChanged: previousLevel !== this.dragonProfile.state.level,
      puzzleRating: currentPuzzle.rating,
      selectedTheme,
      dragonProfile: this.dragonProfile.state,
      puzzleRatings: this.puzzleRatings.state,
      session: this.session.state,
      lessonProgress: this.lessonProgress.state,
    };
  }
}
