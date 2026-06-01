export default function QuizBoard({ question, round, totalRounds, scores, onAnswer, answered }) {
  if (!question) {
    return <div className="card text-center text-muted">Waiting for next question...</div>;
  }

  return (
    <div className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
      <div className="flex justify-between mb-2">
        <span className="text-muted">Round {round + 1} / {totalRounds}</span>
        <span className="text-muted">Score: {scores ?? 0}</span>
      </div>

      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>{question.question}</h2>

      <div className="flex flex-col gap-1">
        {question.options.map((opt, i) => (
          <button
            key={i}
            className="btn-secondary"
            disabled={answered}
            onClick={() => onAnswer?.(i)}
            style={{ textAlign: 'left', padding: '1rem' }}
          >
            {String.fromCharCode(65 + i)}. {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
