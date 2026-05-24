import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../utils/api'

export default function ProcessingPage() {
  const [progress, setProgress] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const skills = JSON.parse(localStorage.getItem('skillbridge_skills') || '[]')

    const doMatch = async () => {
      try {
        const res = await api.post('/skills/match', { skills })
        localStorage.setItem('skillbridge_results', JSON.stringify(res.data.results))
      } catch {
        localStorage.setItem('skillbridge_results', '[]')
      }
    }

    doMatch()

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) { clearInterval(interval); setTimeout(() => navigate('/results'), 300); return 100 }
        return prev + 4
      })
    }, 60)

    return () => clearInterval(interval)
  }, [navigate])

  const messages = [
    'Analyzing your skill profile...',
    'Matching with career paths...',
    'Calculating compatibility scores...',
    'Identifying skill gaps...',
    'Generating recommendations...'
  ]
  const msgIndex = Math.min(Math.floor(progress / 20), messages.length - 1)

  return (
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <motion.div className="glass-card" style={{ textAlign: 'center', padding: '3rem', maxWidth: '500px' }} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div className="processing-animation">
          <div className="score-circle large">{progress}%</div>
        </div>
        <h2 style={{ margin: '1.5rem 0 0.5rem' }}>Processing...</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{messages[msgIndex]}</p>
        <div className="progress-bar-container" style={{ marginTop: '1.5rem' }}>
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </motion.div>
    </div>
  )
}
