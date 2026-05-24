import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useToast } from '../../components/Toast'
import api from '../../utils/api'

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    api.get('/applications/my')
      .then(res => setApplications(res.data.applications || []))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false))
  }, [])

  const handleWithdraw = async (id) => {
    if (!confirm('Withdraw this application?')) return
    try {
      await api.delete(`/applications/${id}`)
      setApplications(applications.filter(a => a._id !== id))
      toast.success('Application withdrawn')
    } catch { toast.error('Failed to withdraw') }
  }

  const statusIcon = { APPLIED: '📨', SHORTLISTED: '⭐', INTERVIEW: '🎤', SELECTED: '🎉', REJECTED: '❌' }
  const statusClass = { APPLIED: '', SHORTLISTED: 'tag-info', INTERVIEW: 'tag-warning', SELECTED: 'tag-success', REJECTED: 'tag-danger' }

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">📋 My Applications</h1>

        {applications.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-icon">📭</div>
            <h3>No applications yet</h3>
            <p>Start applying to jobs!</p>
            <Link to="/" className="btn btn-primary">Browse Jobs</Link>
          </div>
        ) : (
          <div className="applications-list">
            {applications.map((app, i) => (
              <motion.div key={app._id} className="glass-card application-card-detailed" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="app-main-info">
                  <div className="app-company-logo">{app.job?.employer?.companyName?.[0] || '💼'}</div>
                  <div>
                    <h3>{app.job?.title || 'Job'}</h3>
                    <p className="app-company">{app.job?.employer?.companyName || 'Company'} • {app.job?.location || 'Remote'}</p>
                    <p className="app-date">Applied: {new Date(app.appliedDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="app-actions">
                  <span className={`tag ${statusClass[app.status] || ''}`}>
                    {statusIcon[app.status]} {app.status}
                  </span>
                  {app.status === 'REJECTED' && (
                    <Link to="/rejection-analysis" className="btn btn-sm btn-warning">🔍 Analyze Rejection</Link>
                  )}
                  {(app.status === 'APPLIED' || app.status === 'SHORTLISTED') && (
                    <button onClick={() => handleWithdraw(app._id)} className="btn btn-sm btn-danger">Withdraw</button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
