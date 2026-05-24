import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useToast } from '../components/Toast'
import api from '../utils/api'

export default function VerificationPage() {
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const toast = useToast()

  useEffect(() => {
    api.get('/quiz').then(res => setQuestions(res.data.questions || []))
      .catch(() => toast.error('Failed to load quiz'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast.warning('Please answer all questions')
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post('/quiz/submit', { answers })
      setResult(res.data)
      toast.success(res.data.passed ? 'Congratulations! You passed! 🎉' : 'Keep practicing! 💪')
    } catch { toast.error('Submission failed') }
    finally { setSubmitting(false) }
  }

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">✅ Skill Verification Quiz</h1>
        <p className="page-subtitle">Test your knowledge and verify your skills. Score 60%+ to pass!</p>

        {!result ? (
          <div>
            {questions.map((q, i) => (
              <motion.div key={q.id} className="glass-card quiz-question" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                <div className="question-header">
                  <span className="question-number">Q{i + 1}</span>
                  <span className="tag">{q.category}</span>
                </div>
                <h3>{q.question}</h3>
                <div className="options-list">
                  {q.options.map((opt, j) => (
                    <label key={j} className={`option-label ${answers[q.id] === j ? 'selected' : ''}`}>
                      <input type="radio" name={q.id} checked={answers[q.id] === j} onChange={() => setAnswers({ ...answers, [q.id]: j })} />
                      <span className="option-text">{opt}</span>
                    </label>
                  ))}
                </div>
              </motion.div>
            ))}
            <button className="btn btn-primary btn-lg btn-block" style={{ marginTop: '1rem' }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? '⏳ Submitting...' : '📤 Submit Answers'}
            </button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="glass-card result-summary">
              <div className="score-circle large" style={{ borderColor: result.passed ? '#22c55e' : '#ef4444' }}>{result.score}%</div>
              <div>
                <h2 className={result.passed ? 'text-success' : 'text-danger'}>{result.grade}</h2>
                <p>{result.correct}/{result.total} correct answers</p>
              </div>
            </div>

            <h3 style={{ margin: '1.5rem 0 1rem' }}>📝 Detailed Feedback</h3>
            {result.feedback?.map((f, i) => (
              <div key={i} className={`glass-card feedback-card ${f.isCorrect ? 'correct' : 'wrong'}`}>
                <div className="feedback-header">
                  <span>{f.isCorrect ? '✅' : '❌'}</span>
                  <strong>{f.question}</strong>
                </div>
                <p>Your answer: <strong>{f.yourAnswer}</strong></p>
                {!f.isCorrect && <p>Correct answer: <strong className="text-success">{f.correctAnswer}</strong></p>}
                <p className="explanation">{f.explanation}</p>
              </div>
            ))}

            <button className="btn btn-primary btn-lg" style={{ marginTop: '1rem' }} onClick={() => { setResult(null); setAnswers({}) }}>🔄 Retake Quiz</button>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
