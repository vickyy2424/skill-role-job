import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../utils/api'

export default function EmployerDashboard() {
  const [profile, setProfile] = useState(null)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, jobsRes] = await Promise.all([
          api.get('/employer/profile').catch(() => null),
          api.get('/jobs/employer').catch(() => ({ data: { jobs: [] } }))
        ])
        if (profileRes?.data?.profile) setProfile(profileRes.data.profile)
        setJobs(jobsRes?.data?.jobs || [])
      } catch {} finally { setLoading(false) }
    }
    fetchData()
  }, [])

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">🏢 Employer Dashboard</h1>

        {!profile ? (
          <div className="glass-card empty-state">
            <div className="empty-icon">📝</div>
            <h3>Complete Your Company Profile</h3>
            <p>Set up your company profile to start posting jobs</p>
            <Link to="/employer/profile" className="btn btn-primary">Create Profile</Link>
          </div>
        ) : (
          <>
            <div className="dashboard-stats">
              <div className="glass-card stat-card"><div className="stat-number">{jobs.length}</div><div className="stat-label">Jobs Posted</div></div>
              <div className="glass-card stat-card"><div className="stat-number">{jobs.filter(j => j.isActive).length}</div><div className="stat-label">Active Jobs</div></div>
              <div className="glass-card stat-card"><div className="stat-number">{profile.companyName}</div><div className="stat-label">Company</div></div>
            </div>

            <div className="dashboard-actions">
              <Link to="/employer/post-job" className="btn btn-primary btn-lg">➕ Post New Job</Link>
              <Link to="/employer/manage-jobs" className="btn btn-secondary btn-lg">📋 Manage Jobs</Link>
              <Link to="/employer/profile" className="btn btn-secondary btn-lg">✏️ Edit Profile</Link>
            </div>

            <h2 className="section-title">Recent Jobs</h2>
            <div className="jobs-grid">
              {jobs.slice(0, 6).map((job, i) => (
                <motion.div key={job._id} className="glass-card job-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                  <h3>{job.title}</h3>
                  <div className="job-tags">
                    <span className="tag">{job.location}</span>
                    <span className="tag">{job.jobType}</span>
                    <span className={`tag ${job.isActive ? 'tag-success' : 'tag-warning'}`}>{job.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <Link to={`/employer/applicants/${job._id}`} className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }}>View Applicants</Link>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
