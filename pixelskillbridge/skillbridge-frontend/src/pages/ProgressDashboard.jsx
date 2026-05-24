import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useToast } from '../components/Toast'
import api from '../utils/api'

export default function ProgressDashboard() {
  const [progress, setProgress] = useState(null)
  const [certForm, setCertForm] = useState({ name: '', issuer: '' })
  const [certFile, setCertFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const toast = useToast()

  useEffect(() => {
    api.get('/progress').then(res => setProgress(res.data.progress))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const addCertificate = async () => {
    if (!certForm.name.trim()) { toast.error('Certificate name required'); return }
    if (!certFile) { toast.error('Please upload a certificate file'); return }
    setAdding(true)
    try {
      const formData = new FormData()
      formData.append('name', certForm.name)
      formData.append('issuer', certForm.issuer)
      formData.append('certificate', certFile)

      const res = await api.post('/progress/certificate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setProgress(res.data.progress)
      setCertForm({ name: '', issuer: '' })
      setCertFile(null)
      toast.success('Certificate added! Progress updated 📈')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setAdding(false) }
  }

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">📊 Progress Dashboard</h1>

        {/* Overall Score */}
        <div className="glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="score-circle xlarge">{progress?.progressScore || 0}%</div>
          <h2 style={{ marginTop: '1rem' }}>Overall Progress Score</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Based on quizzes, verified skills, and certificates</p>
        </div>

        <div className="dashboard-stats" style={{ marginTop: '1.5rem' }}>
          <div className="glass-card stat-card"><div className="stat-number">{progress?.verifiedSkills?.length || 0}</div><div className="stat-label">Verified Skills</div></div>
          <div className="glass-card stat-card"><div className="stat-number">{progress?.quizScores?.length || 0}</div><div className="stat-label">Quizzes Taken</div></div>
          <div className="glass-card stat-card"><div className="stat-number">{progress?.certificates?.length || 0}</div><div className="stat-label">Certificates</div></div>
          <div className="glass-card stat-card"><div className="stat-number">{progress?.completedRoles?.length || 0}</div><div className="stat-label">Roles Completed</div></div>
        </div>

        {/* Verified Skills */}
        {progress?.verifiedSkills?.length > 0 && (
          <div className="glass-card" style={{ marginTop: '1.5rem' }}>
            <h3>✅ Verified Skills</h3>
            <div className="skill-tags">
              {progress.verifiedSkills.map((s, i) => (
                <span key={i} className="tag tag-success">
                  {s.skillName} ({s.score}%) — {new Date(s.verifiedAt).toLocaleDateString()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Quiz History */}
        {progress?.quizScores?.length > 0 && (
          <div className="glass-card" style={{ marginTop: '1rem' }}>
            <h3>📝 Quiz History</h3>
            <div className="quiz-history">
              {progress.quizScores.map((q, i) => (
                <div key={i} className={`quiz-score-item ${q.passed ? 'passed' : 'failed'}`}>
                  <span className="tag">{q.category}</span>
                  <span>{q.score}% ({q.passed ? '✅ PASS' : '❌ FAIL'})</span>
                  <span className="quiz-date">{new Date(q.takenAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resume Analysis */}
        {progress?.resumeAnalysis?.lastAnalyzedAt && (
          <div className="glass-card" style={{ marginTop: '1rem' }}>
            <h3>🤖 AI Resume Analysis</h3>
            <p>Stage: <strong>{progress.resumeAnalysis.progressStage}</strong></p>
            <p>Last analyzed: {new Date(progress.resumeAnalysis.lastAnalyzedAt).toLocaleDateString()}</p>
            {progress.resumeAnalysis.extractedSkills?.length > 0 && (
              <div className="skill-tags" style={{ marginTop: '0.5rem' }}>
                {progress.resumeAnalysis.extractedSkills.map((s, i) => <span key={i} className="tag tag-skill">{s}</span>)}
              </div>
            )}
          </div>
        )}

        {/* Add Certificate */}
        <div className="glass-card" style={{ marginTop: '1.5rem' }}>
          <h3>📜 Add Certificate</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Adding certificates boosts your progress score by 5 points each</p>
          <div className="form-row">
            <div className="form-group"><label>Certificate Name *</label><input type="text" value={certForm.name} onChange={e => setCertForm({...certForm, name: e.target.value})} placeholder="e.g., AWS Solutions Architect" /></div>
            <div className="form-group"><label>Issuer</label><input type="text" value={certForm.issuer} onChange={e => setCertForm({...certForm, issuer: e.target.value})} placeholder="e.g., Amazon" /></div>
          </div>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label>Upload Certificate (PDF/Image) *</label>
            <input type="file" accept=".pdf,image/*" onChange={e => setCertFile(e.target.files[0])} style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', width: '100%', color: '#fff', marginTop: '0.5rem' }} />
          </div>
          <button className="btn btn-primary" onClick={addCertificate} disabled={adding}>{adding ? '⏳ Adding...' : '➕ Add Certificate'}</button>
        </div>

        {/* Certificates List */}
        {progress?.certificates?.length > 0 && (
          <div className="glass-card" style={{ marginTop: '1rem' }}>
            <h3>📜 My Certificates</h3>
            <div className="certificates-list">
              {progress.certificates.map((c, i) => (
                <div key={i} className="certificate-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span className="cert-icon">🏆</span>
                    <div>
                      <strong>{c.name}</strong>
                      {c.issuer && <p>{c.issuer}</p>}
                      <span className="quiz-date">{new Date(c.uploadDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {c.fileUrl && (
                    <a href={`http://localhost:5000${c.fileUrl}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-secondary">
                      View Certificate
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
