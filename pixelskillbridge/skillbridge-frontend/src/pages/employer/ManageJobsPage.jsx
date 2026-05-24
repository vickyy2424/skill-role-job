import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useToast } from '../../components/Toast'
import api from '../../utils/api'

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    api.get('/jobs/employer').then(res => setJobs(res.data.jobs || []))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this job?')) return
    try {
      await api.delete(`/jobs/${id}`)
      setJobs(jobs.filter(j => j._id !== id))
      toast.success('Job deleted')
    } catch { toast.error('Failed to delete') }
  }

  const toggleActive = async (job) => {
    try {
      await api.put(`/jobs/${job._id}`, { isActive: !job.isActive })
      setJobs(jobs.map(j => j._id === job._id ? { ...j, isActive: !j.isActive } : j))
      toast.success(job.isActive ? 'Job deactivated' : 'Job activated')
    } catch { toast.error('Failed to update') }
  }

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="page-header-row">
          <h1 className="page-title">📋 Manage Jobs</h1>
          <Link to="/employer/post-job" className="btn btn-primary">➕ Post New Job</Link>
        </div>

        {jobs.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-icon">💼</div>
            <h3>No Jobs Posted Yet</h3>
            <Link to="/employer/post-job" className="btn btn-primary">Post Your First Job</Link>
          </div>
        ) : (
          <div className="table-container glass-card">
            <table className="data-table">
              <thead>
                <tr><th>Title</th><th>Location</th><th>Type</th><th>Status</th><th>Posted</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {jobs.map(job => (
                  <tr key={job._id}>
                    <td><strong>{job.title}</strong></td>
                    <td>{job.location}</td>
                    <td>{job.jobType}</td>
                    <td><span className={`tag ${job.isActive ? 'tag-success' : 'tag-warning'}`}>{job.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>{new Date(job.postedDate).toLocaleDateString()}</td>
                    <td className="action-btns">
                      <Link to={`/employer/applicants/${job._id}`} className="btn btn-sm btn-secondary">👥 Applicants</Link>
                      <button onClick={() => toggleActive(job)} className="btn btn-sm btn-secondary">{job.isActive ? '⏸️' : '▶️'}</button>
                      <button onClick={() => handleDelete(job._id)} className="btn btn-sm btn-danger">🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
