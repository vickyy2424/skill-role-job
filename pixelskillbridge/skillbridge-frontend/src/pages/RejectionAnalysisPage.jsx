import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useToast } from '../components/Toast'
import api from '../utils/api'

export default function RejectionAnalysisPage() {
  const [form, setForm] = useState({ rejectionDetails: '', jobTitle: '', companyName: '' })
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const handleAnalyze = async () => {
    if (form.rejectionDetails.trim().length < 10) {
      toast.error('Please describe what happened (min 10 characters)')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/ai/rejection-analysis', form)
      setAnalysis(res.data.analysis)
      toast.success('Analysis complete! 💡')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">🔍 Rejection Analysis</h1>
        <p className="page-subtitle">Got rejected? Let AI help you understand why and how to improve for next time</p>

        <div className="glass-card">
          <div className="form-row">
            <div className="form-group">
              <label>Company Name</label>
              <input type="text" value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} placeholder="e.g., Google, TCS, Infosys" />
            </div>
            <div className="form-group">
              <label>Job Title</label>
              <input type="text" value={form.jobTitle} onChange={e => setForm({...form, jobTitle: e.target.value})} placeholder="e.g., Frontend Developer" />
            </div>
          </div>
          <div className="form-group">
            <label>What happened? Describe your experience</label>
            <textarea rows={6} value={form.rejectionDetails} onChange={e => setForm({...form, rejectionDetails: e.target.value})} placeholder="Describe what happened — the interview process, any feedback you got, what you think went wrong, how you felt about the technical/HR rounds..." />
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleAnalyze} disabled={loading}>
            {loading ? '⏳ AI Analyzing...' : '🤖 Analyze Rejection'}
          </button>
        </div>

        {analysis && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="analysis-results">
            <div className="glass-card motivational-card">
              <div className="score-circle large">{analysis.readinessScore || 0}</div>
              <div>
                <h2>Readiness Score</h2>
                <p className="motivational-msg">{analysis.motivationalMessage}</p>
              </div>
            </div>

            <div className="analysis-grid">
              <div className="glass-card">
                <h3>🔴 Root Causes</h3>
                <ul className="analysis-list">
                  {(analysis.rootCauses || []).map((rc, i) => (
                    <li key={i}>
                      <span className={`severity-badge severity-${rc.severity?.toLowerCase()}`}>{rc.severity}</span>
                      {rc.cause}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card">
                <h3>📚 Skill Gaps</h3>
                <div className="skill-tags">
                  {(analysis.skillGaps || []).map((s, i) => <span key={i} className="tag tag-warning">{s}</span>)}
                </div>
              </div>

              {analysis.behavioralIssues?.length > 0 && (
                <div className="glass-card">
                  <h3>🗣️ Behavioral Issues</h3>
                  <ul className="analysis-list">
                    {analysis.behavioralIssues.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                </div>
              )}

              <div className="glass-card" style={{ gridColumn: '1 / -1' }}>
                <h3>📋 Improvement Plan</h3>
                <div className="improvement-steps">
                  {(analysis.improvementPlan || []).map((step, i) => (
                    <div key={i} className="improvement-step">
                      <div className="step-number">{step.step || i + 1}</div>
                      <div>
                        <strong>{step.action}</strong>
                        <p className="step-timeline">⏱️ {step.timeline}</p>
                        {step.resources?.length > 0 && (
                          <div className="step-resources">
                            {step.resources.map((r, j) => <span key={j} className="tag">{r}</span>)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card" style={{ gridColumn: '1 / -1' }}>
                <h3>🚀 Next Steps</h3>
                <ul className="analysis-list">
                  {(analysis.nextSteps || []).map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
