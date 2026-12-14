import { Award, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getQuiz } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { useAsyncData } from '../../shared/useAsyncData.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export function CommunityPage() {
  const { data, loading, error, retry } = useAsyncData(
    async () => (await getQuiz()).questions || [],
    []
  );
  const questions = data || [];
  const [difficulty, setDifficulty] = useState('Beginner');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const currentQuestions = useMemo(
    () => questions.filter((q) => q.difficulty === difficulty),
    [questions, difficulty]
  );

  const score = useMemo(() => {
    if (!submitted) return 0;
    return currentQuestions.reduce((acc, q) => (answers[q._id] === q.correctAnswer ? acc + 1 : acc), 0);
  }, [submitted, currentQuestions, answers]);

  const changeDifficulty = (d) => {
    setDifficulty(d);
    setAnswers({});
    setSubmitted(false);
  };

  if (loading || error) {
    return (
      <LoadState
        loading={loading}
        error={error}
        retry={retry}
        loadingMessage="Loading Wushu quiz…"
        errorMessage="Unable to load the Wushu quiz. Please try again."
        className="max-w-4xl mx-auto px-4 py-16 text-sm text-[var(--text-muted)]"
      />
    );
  }

  return (
    <section className="py-16">
      <SEOHead title="Community — Wushu Quiz" description="Test your knowledge of Taolu, Sanda, Wushu rules, and terminology with the JDWA interactive Wushu quiz." />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">COMMUNITY ENGAGEMENT</span>
            <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">Interactive Wushu Quiz</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Select a difficulty level, choose A–D for each question, and submit to see your score and explanations.
            </p>
          </div>
          <div className="flex gap-2">
            {['Beginner', 'Intermediate', 'Advanced'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => changeDifficulty(d)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                  difficulty === d
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {currentQuestions.length === 0 && (
            <p className="jdwa-surface rounded-xl p-6 text-sm text-[var(--text-muted)]">
              No {difficulty.toLowerCase()} questions are published yet. Please try another difficulty level.
            </p>
          )}
          {currentQuestions.map((q, idx) => {
            const opts = { A: q.optionA, B: q.optionB, C: q.optionC, D: q.optionD };
            const chosen = answers[q._id];
            return (
              <div key={q._id} className="jdwa-surface rounded-xl p-5 flex flex-col gap-3">
                {q.isDemo && <DemoLabel />}
                <p className="text-base font-bold text-[var(--text-primary)]">
                  {idx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LETTERS.map((letter) => {
                    const isChosen = chosen === letter;
                    const isCorrect = q.correctAnswer === letter;
                    let cls = 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';
                    if (submitted) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/15 text-[var(--text-primary)] font-semibold';
                      else if (isChosen) cls = 'border-rose-500 bg-rose-500/15 text-[var(--text-primary)]';
                    } else if (isChosen) {
                      cls = 'border-[var(--accent)] bg-[var(--badge-bg)] text-[var(--accent)] font-semibold';
                    }
                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q._id]: letter }))}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${cls}`}
                      >
                        <strong className="mr-2">{letter}.</strong>
                        <span>{opts[letter]}</span>
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-sm text-[var(--accent)]">
                    <strong>Answer ({q.correctAnswer}):</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={submitted || currentQuestions.length === 0}
              onClick={() => setSubmitted(true)}
              className="jdwa-btn-primary px-5 py-2.5 rounded-lg text-sm disabled:opacity-50"
            >
              {submitted ? 'Quiz Submitted' : 'Submit Quiz'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm"
            >
              <RotateCcw className="w-4 h-4" /> Try Again
            </button>
          </div>
          {submitted && (
            <div className="inline-flex items-center gap-2 text-base font-bold text-[var(--medal-gold)]">
              <Award className="w-5 h-5" />
              <span>
                Score: {score} / {currentQuestions.length}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
