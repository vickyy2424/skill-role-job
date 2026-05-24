import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function ResultPage() {
  const [results, setResults] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const stored = localStorage.getItem('skillbridge_results')
    if (stored) setResults(JSON.parse(stored))
  }, [])

  const readinessColors = { Expert: '#22c55e', Advanced: '#3b82f6', Intermediate: '#f59e0b', Beginner: '#ef4444' }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">🎯 Your Skill Match Results</h1>
        <p className="page-subtitle">Based on your profile, here are the best career paths for you</p>

        {results.length === 0 ? (
          <div className="glass-card empty-state"><h3>No results</h3><button className="btn btn-primary" onClick={() => navigate('/profile')}>Go Back</button></div>
        ) : (
          <div className="results-grid">
            {results.map((r, i) => (
              <motion.div key={r.id} className="glass-card result-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <div className="result-header">
                  <span className="result-icon">{r.icon}</span>
                  <div>
                    <h3>{r.title}</h3>
                    <p className="result-desc">{r.description}</p>
                  </div>
                  <div className="score-circle" style={{ borderColor: readinessColors[r.readinessLevel] }}>{r.matchPercentage}%</div>
                </div>

                <div className="result-meta">
                  <span className="tag" style={{ backgroundColor: readinessColors[r.readinessLevel] + '22', color: readinessColors[r.readinessLevel] }}>{r.readinessLevel}</span>
                  <span className="tag">💰 {r.averageSalary}</span>
                  <span className="tag">📈 {r.demandLevel}</span>
                </div>

                {r.matchedSkills?.length > 0 && (
                  <div><h4>✅ Matched Skills</h4><div className="skill-tags">{r.matchedSkills.map((s, j) => <span key={j} className="tag tag-success">{s}</span>)}</div></div>
                )}
                {r.missingSkills?.length > 0 && (
                  <div><h4>❌ Missing Skills</h4><div className="skill-tags">{r.missingSkills.map((s, j) => <span key={j} className="tag tag-danger">{s}</span>)}</div></div>
                )}

                <div className="result-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/roadmap/${r.id}`)}>📚 View Roadmap</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
