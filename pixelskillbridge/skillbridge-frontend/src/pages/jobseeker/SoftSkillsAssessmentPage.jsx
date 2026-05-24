import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import quantQuestionsData from '../../data/quant_questions.json'
import reasoningQuestionsData from '../../data/reasoning_questions.json'

export default function SoftSkillsAssessmentPage() {
  const { type } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  
  const [timeLeft, setTimeLeft] = useState(10 * 60) // 10 minutes
  
  const title = type === 'quant' ? 'Quantitative Aptitude Test' : 'Logical Reasoning Test'
  const icon = type === 'quant' ? '🔢' : '🧠'

  useEffect(() => {
    fetchQuestions()
  }, [type])

  useEffect(() => {
    if (loading || result) return
    if (timeLeft <= 0) {
      handleSubmit()
      return
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [timeLeft, loading, result])

  const fetchQuestions = async () => {
    try {
      setLoading(true)
      const allQuestions = type === 'quant' ? quantQuestionsData : reasoningQuestionsData
      // Shuffle & pick 10
      const shuffled = [...allQuestions].sort(() => 0.5 - Math.random())
      const selected = shuffled.slice(0, 10)
      
      setQuestions(selected)
      setAnswers({})
      setResult(null)
      setTimeLeft(10 * 60)
    } catch (err) {
      setError('Failed to load assessment data.')
    } finally {
      setLoading(false)
    }
  }

  const handleOptionSelect = (qId, option) => {
    setAnswers(prev => ({ ...prev, [qId]: option }))
  }

  const handleSubmit = async () => {
    if (submitting || result) return
    setSubmitting(true)
    try {
      let score = 0
      const total = questions.length
      
      for (const q of questions) {
        const userAns = answers[q.id]
        if (userAns && String(userAns).trim().toLowerCase() === String(q.answer).trim().toLowerCase()) {
          score++
        }
      }
      
      const percentage = Math.round((score / Math.max(total, 1)) * 100)
      let feedback = ''
      if (percentage >= 80) feedback = "Excellent performance! You have strong skills in this area."
      else if (percentage >= 60) feedback = "Good job. You have a solid foundation but could use some practice."
      else if (percentage >= 40) feedback = "Fair attempt. We recommend reviewing the basics."
      else feedback = "Needs improvement. Don't worry, practice makes perfect!"

      setResult({ score, total, percentage, feedback })
    } catch (err) {
      setError('Evaluation failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading Assessment...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="glass-card error-state">
          <h2>⚠️ Error</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/jobseeker/dashboard')}>Back to Dashboard</button>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        
        <div className="glass-card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title" style={{ margin: 0 }}>{icon} {title}</h1>
            <p className="subtitle" style={{ margin: 0 }}>Answer all questions to the best of your ability.</p>
          </div>
          {!result && (
            <div className="timer" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: timeLeft < 60 ? 'var(--danger)' : 'var(--primary)' }}>
              ⏱️ {formatTime(timeLeft)}
            </div>
          )}
        </div>

        {result ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card results-view">
            <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Assessment Complete</h2>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '2rem 0' }}>
              <div style={{ textAlign: 'center', background: 'rgba(var(--primary-rgb), 0.1)', padding: '2rem', borderRadius: '50%', width: '150px', height: '150px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{result.score}/{result.total}</span>
                <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>Score</span>
              </div>
            </div>
            
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h3 style={{ color: result.percentage >= 60 ? 'var(--success)' : 'var(--warning)' }}>
                {result.percentage}% Accuracy
              </h3>
              <p style={{ marginTop: '0.5rem', fontSize: '1.2rem' }}>{result.feedback}</p>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => fetchQuestions()}>Try Again</button>
              <button className="btn btn-primary" onClick={() => navigate('/jobseeker/dashboard')}>Back to Dashboard</button>
            </div>
          </motion.div>
        ) : (
          <div className="questions-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {questions.map((q, index) => (
              <div key={q.id} className="glass-card question-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '500' }}>{index + 1}. {q.question}</h3>
                  {q.difficulty && <span className={`tag tag-status-${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>}
                </div>
                
                <div className="options-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {q.options.map((opt, i) => (
                    <label 
                      key={i} 
                      className={`option-label ${answers[q.id] === opt ? 'selected' : ''}`}
                      style={{
                        padding: '1rem', 
                        border: answers[q.id] === opt ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        background: answers[q.id] === opt ? 'rgba(var(--primary-rgb), 0.1)' : 'transparent',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <input 
                        type="radio" 
                        name={`q_${q.id}`} 
                        value={opt} 
                        checked={answers[q.id] === opt}
                        onChange={() => handleOptionSelect(q.id, opt)}
                        style={{ margin: 0 }}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button 
                className="btn btn-primary btn-lg" 
                onClick={handleSubmit} 
                disabled={submitting || Object.keys(answers).length < questions.length}
              >
                {submitting ? 'Submitting...' : 'Submit Assessment'}
              </button>
            </div>
            {Object.keys(answers).length < questions.length && (
              <p style={{ textAlign: 'right', fontSize: '0.9rem', color: 'var(--warning)', marginTop: '0.5rem' }}>
                Please answer all questions before submitting.
              </p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}
