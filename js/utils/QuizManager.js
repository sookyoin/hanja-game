class QuizManager {
  static STORAGE_KEY = 'hanja-game-progress';
  static QUESTIONS_PER_ROUND = null; // null = use all chars in the grade
  static CHOICES_COUNT = 3;
  static MAX_RETRIES_PER_CHAR = 1; // Only retry each wrong char once

  // Grade labels for each level
  static GRADE_LABELS = {
    1: '8급', 2: '7급', 3: '6급', 4: '5급', 5: '4급',
    6: '3급', 7: '2급', 8: '준1급', 9: '1급', 10: '특급'
  };

  constructor(level) {
    this.level = level;
    this.levelData = (typeof HANJA_DATA !== 'undefined' ? HANJA_DATA : [])
      .filter(item => item.level === level);

    this.questionQueue = [];
    this.retryQueue = [];
    this.retriedChars = new Set(); // Track chars already retried to prevent loops
    this.questionsAsked = 0;
    this.baseQuestionsAsked = 0; // Only counts non-retry questions
    this.stats = {
      total: 0,
      correct: 0,
      wrong: 0,
      missed: []
    };

    this._buildQuestionQueue();
  }

  get totalQuestions() {
    return this.levelData.length;
  }

  _buildQuestionQueue() {
    const pool = [...this.levelData];
    this._fisherYatesShuffle(pool);
    this.questionQueue = pool; // Use ALL characters in the grade
  }

  _fisherYatesShuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  getNextQuestion() {
    if (this.isRoundComplete()) return null;

    // Check retry queue first - insert a retry if one is ready
    let questionItem = null;
    for (let i = 0; i < this.retryQueue.length; i++) {
      if (this.retryQueue[i].insertAfter <= this.questionsAsked) {
        questionItem = this.retryQueue.splice(i, 1)[0];
        break;
      }
    }

    // Otherwise pull from the main queue
    if (!questionItem && this.questionQueue.length > 0) {
      questionItem = this.questionQueue.shift();
      this.baseQuestionsAsked++;
    }

    // If neither has items, drain remaining retries
    if (!questionItem && this.retryQueue.length > 0) {
      questionItem = this.retryQueue.shift();
    }

    if (!questionItem) return null;

    const correct = {
      char: questionItem.char,
      meaning: questionItem.meaning,
      reading: questionItem.reading
    };

    const distractors = this._pickDistractors(correct);
    const choices = [
      { meaning: correct.meaning, reading: correct.reading },
      ...distractors
    ];
    this._fisherYatesShuffle(choices);

    this.questionsAsked++;

    return { correct, choices };
  }

  _pickDistractors(correct) {
    const candidates = this.levelData.filter(
      item => item.char !== correct.char && item.meaning !== correct.meaning
    );
    this._fisherYatesShuffle(candidates);

    const distractors = [];
    const usedMeanings = new Set([correct.meaning]);
    const usedReadings = new Set([correct.reading]);

    for (const candidate of candidates) {
      if (distractors.length >= QuizManager.CHOICES_COUNT - 1) break;
      // Avoid both duplicate meanings AND duplicate "meaning reading" combos
      const combo = candidate.meaning + ' ' + candidate.reading;
      const correctCombo = correct.meaning + ' ' + correct.reading;
      if (combo === correctCombo) continue;
      if (usedMeanings.has(candidate.meaning) && usedReadings.has(candidate.reading)) continue;
      usedMeanings.add(candidate.meaning);
      usedReadings.add(candidate.reading);
      distractors.push({
        meaning: candidate.meaning,
        reading: candidate.reading
      });
    }

    return distractors;
  }

  recordAnswer(isCorrect, hanjaChar) {
    this.stats.total++;

    if (isCorrect) {
      this.stats.correct++;
    } else {
      this.stats.wrong++;

      const item = this.levelData.find(d => d.char === hanjaChar);
      if (item && !this.stats.missed.find(m => m.char === hanjaChar)) {
        this.stats.missed.push({
          char: item.char,
          meaning: item.meaning,
          reading: item.reading
        });
      }

      // Only retry once per character to prevent infinite loops
      if (item && !this.retriedChars.has(hanjaChar)) {
        this.retriedChars.add(hanjaChar);
        this.retryQueue.push({
          ...item,
          insertAfter: this.questionsAsked + 2 // Retry after 2 more questions
        });
      }
    }
  }

  isRoundComplete() {
    return (
      this.questionQueue.length === 0 &&
      this.retryQueue.length === 0
    );
  }

  getRoundStats() {
    const accuracy = this.stats.total > 0
      ? Math.round((this.stats.correct / this.stats.total) * 100)
      : 0;

    return {
      total: this.stats.total,
      correct: this.stats.correct,
      wrong: this.stats.wrong,
      missed: [...this.stats.missed],
      accuracy
    };
  }

  static getGradeLabel(level) {
    return this.GRADE_LABELS[level] || `${level}단계`;
  }

  static saveProgress(level, accuracy) {
    const progress = this.loadProgress();

    if (accuracy >= 60 && level >= progress.unlockedLevel && level < 10) {
      progress.unlockedLevel = level + 1;
    }

    const prevBest = progress.scores[level] || 0;
    if (accuracy > prevBest) {
      progress.scores[level] = accuracy;
    }

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('Failed to save progress:', e);
    }

    return progress;
  }

  static loadProgress() {
    const defaultProgress = {
      unlockedLevel: 1,
      scores: {},
      weakChars: []
    };

    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return defaultProgress;
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: parsed.unlockedLevel || 1,
        scores: parsed.scores || {},
        weakChars: parsed.weakChars || []
      };
    } catch (e) {
      console.warn('Failed to load progress:', e);
      return defaultProgress;
    }
  }

  static getWeakCharacters() {
    const progress = this.loadProgress();
    return [...progress.weakChars].sort((a, b) => b.wrongCount - a.wrongCount);
  }
}
