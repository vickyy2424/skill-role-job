import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useToast } from '../../components/Toast'
import api from '../../utils/api'

export default function ApplicantsPage() {
  const { jobId } = useParams()
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    api.get(`/applications/job/${jobId}`)
      .then(res => setApplicants(res.data.applications || []))
      .catch(() => toast.error('Failed to load applicants'))
      .finally(() => setLoading(false))
  }, [jobId])

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status })
      setApplicants(applicants.map(a => a._id === appId ? { ...a, status } : a))
      toast.success(`Status updated to ${status}`)
    } catch { toast.error('Failed to update status') }
  }

  const statusColors = { APPLIED: '', SHORTLISTED: 'tag-info', INTERVIEW: 'tag-warning', SELECTED: 'tag-success', REJECTED: 'tag-danger' }

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">👥 Applicants</h1>

        {applicants.length === 0 ? (
          <div className="glass-card empty-state"><div className="empty-icon">📭</div><h3>No applicants yet</h3></div>
        ) : (
          <div className="applicants-list">
            {applicants.map((app, i) => (
              <motion.div key={app._id} className="glass-card applicant-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                <div className="applicant-info">
                  <h3>{app.jobSeeker?.fullName || app.jobSeeker?.user?.username || 'Applicant'}</h3>
                  <p>📧 {app.jobSeeker?.user?.email}</p>
                  {app.jobSeeker?.phone && <p>📱 {app.jobSeeker.phone}</p>}
                  {app.jobSeeker?.skills?.length > 0 && (
                    <div className="skill-tags" style={{ marginTop: '0.5rem' }}>
                      {app.jobSeeker.skills.map((s, j) => <span key={j} className="tag tag-skill">{s}</span>)}
                    </div>
                  )}
                  {app.coverLetter && <p className="cover-letter-preview">💌 {app.coverLetter}</p>}
                  {app.resumeUrl && (
                    <a href={`http://localhost:5000${app.resumeUrl}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-secondary" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
                      📄 View Resume
                    </a>
                  )}
                  <p className="apply-date">Applied: {new Date(app.appliedDate).toLocaleDateString()}</p>
                </div>
                <div className="applicant-actions">
                  <span className={`tag ${statusColors[app.status] || ''}`}>{app.status}</span>
                  <select value={app.status} onChange={e => updateStatus(app._id, e.target.value)} className="status-select">
                    <option value="APPLIED">Applied</option>
                    <option value="SHORTLISTED">Shortlisted</option>
                    <option value="INTERVIEW">Interview</option>
                    <option value="SELECTED">Selected</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
