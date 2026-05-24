import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useToast } from '../components/Toast'
import api from '../utils/api'

export default function AIResumePage() {
  const [resumeText, setResumeText] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const handleAnalyze = async () => {
    if (!resumeFile && resumeText.trim().length < 20) {
      toast.error('Please upload a PDF or enter at least 20 characters')
      return
    }
    setLoading(true)
    try {
      const formData = new FormData()
      if (resumeFile) formData.append('resume', resumeFile)
      if (resumeText) formData.append('resumeText', resumeText)

      const res = await api.post('/ai/analyze-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setAnalysis(res.data.analysis)
      toast.success('Resume analyzed successfully! 🤖')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">🤖 AI Resume Analysis</h1>
        <p className="page-subtitle">Upload your resume and get instant AI-powered feedback on your skills, strengths, and career readiness</p>

        <div className="glass-card">
          <h3>📄 Upload or Paste Your Resume</h3>
          
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label>Upload Resume (PDF)</label>
            <input type="file" accept=".pdf" onChange={e => setResumeFile(e.target.files[0])} style={{ padding: '0.8rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', width: '100%', color: '#fff', display: 'block', marginTop: '0.5rem' }} />
          </div>

          <div style={{ textAlign: 'center', margin: '1rem 0', color: 'rgba(255,255,255,0.5)' }}>— OR PATSE TEXT —</div>

          <textarea className="resume-textarea" rows={6} value={resumeText} onChange={e => setResumeText(e.target.value)} placeholder="Paste your resume content here..." disabled={!!resumeFile} style={{ opacity: resumeFile ? 0.5 : 1 }} />
          
          <button className="btn btn-primary btn-lg" onClick={handleAnalyze} disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? '⏳ Analyzing with AI...' : '🔍 Analyze Resume'}
          </button>
        </div>

        {analysis && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="analysis-results">
            <div className="glass-card">
              <div className="analysis-header">
                <div className="score-circle large">{analysis.overallScore || 0}</div>
                <div>
                  <h2>Resume Score</h2>
                  <p className="progress-stage">Stage: <strong>{analysis.progressStage}</strong></p>
                  <p className="skill-level">Level: <strong>{analysis.skillLevel}</strong></p>
                </div>
              </div>
              <p className="analysis-summary">{analysis.summary}</p>
            </div>

            <div className="analysis-grid">
              <div className="glass-card">
                <h3>💪 Extracted Skills</h3>
                <div className="skill-tags">
                  {(analysis.extractedSkills || []).map((s, i) => <span key={i} className="tag tag-skill">{s}</span>)}
                </div>
              </div>

              <div className="glass-card">
                <h3>🎯 Suggested Roles</h3>
                <div className="skill-tags">
                  {(analysis.suggestedRoles || []).map((r, i) => <span key={i} className="tag">{r}</span>)}
                </div>
              </div>

              <div className="glass-card">
                <h3>✅ Strengths</h3>
                <ul className="analysis-list">
                  {(analysis.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>

              <div className="glass-card">
                <h3>⚠️ Weaknesses</h3>
                <ul className="analysis-list">
                  {(analysis.weaknesses || []).map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>

              <div className="glass-card" style={{ gridColumn: '1 / -1' }}>
                <h3>📋 Recommendations</h3>
                <ul className="analysis-list">
                  {(analysis.recommendations || []).map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
