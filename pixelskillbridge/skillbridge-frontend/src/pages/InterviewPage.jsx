import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useToast } from '../components/Toast'
import api from '../utils/api'

export default function InterviewPage() {
  const [text, setText] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const handleAnalyze = async () => {
    if (text.trim().length < 10) { toast.error('Please provide more details (min 10 chars)'); return }
    setLoading(true)
    try {
      const res = await api.post('/ai/interview-feedback', { text })
      setAnalysis(res.data.analysis)
      toast.success('Analysis complete! 🤖')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">🎤 AI Interview Feedback</h1>
        <p className="page-subtitle">Describe your interview experience and get AI-powered feedback</p>

        <div className="glass-card">
          <textarea rows={6} value={text} onChange={e => setText(e.target.value)} className="resume-textarea" placeholder="Describe your interview experience... What went well? What went wrong? Did you feel nervous? Were there technical questions you couldn't answer?" />
          <button className="btn btn-primary btn-lg" onClick={handleAnalyze} disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? '⏳ Analyzing...' : '🤖 Get AI Feedback'}
          </button>
        </div>

        {analysis && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-card">
              <div className="analysis-header">
                <div className="score-circle large">{analysis.analysisScore || 0}</div>
                <div>
                  <h2>Interview Score</h2>
                  <p>{analysis.overallFeedback}</p>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              {analysis.strengths?.length > 0 && (
                <div className="glass-card"><h3>💪 Strengths</h3><ul className="analysis-list">{analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
              )}
              {analysis.mistakes?.length > 0 && (
                <div className="glass-card"><h3>⚠️ Areas to Improve</h3><ul className="analysis-list">{analysis.mistakes.map((m, i) => <li key={i}>{m}</li>)}</ul></div>
              )}
              <div className="glass-card" style={{ gridColumn: '1 / -1' }}>
                <h3>💡 Suggestions</h3>
                <ul className="analysis-list">{(analysis.suggestions || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
              {analysis.practiceAreas?.length > 0 && (
                <div className="glass-card" style={{ gridColumn: '1 / -1' }}>
                  <h3>📚 Practice Areas</h3>
                  <div className="skill-tags">{analysis.practiceAreas.map((a, i) => <span key={i} className="tag">{a}</span>)}</div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
