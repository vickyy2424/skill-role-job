import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function HomePage() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const { isAuthenticated, isJobSeeker, isEmployer } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async (query = '') => {
    setLoading(true)
    try {
      const res = await api.get(`/jobs${query ? `?search=${query}` : ''}`)
      setJobs(res.data.jobs || [])
    } catch {
      setJobs([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchJobs(search)
  }

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="hero-section">
        <motion.div className="hero-content" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="hero-title">
            Turn Your <span className="gradient-text">Skills</span><br />
            Into a Career You <span className="gradient-text">Actually Love</span>
          </h1>
          <p className="hero-subtitle">
            Not sure where your skills can take you? We help you discover the right path, learn what matters, and move closer to your dream job --step by step
          </p>
          <div className="hero-actions">
            {!isAuthenticated && (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">Get Started Free 🚀</Link>
                <Link to="/login" className="btn btn-secondary btn-lg">Login</Link>
              </>
            )}
            {isAuthenticated && isJobSeeker && (
              <>
                <Link to="/jobseeker/dashboard" className="btn btn-primary btn-lg">My Dashboard</Link>
                <Link to="/profile" className="btn btn-secondary btn-lg">Analyze Skills</Link>
              </>
            )}
            {isAuthenticated && isEmployer && (
              <>
                <Link to="/employer/dashboard" className="btn btn-primary btn-lg">Employer Dashboard</Link>
                <Link to="/employer/post-job" className="btn btn-secondary btn-lg">Post a Job</Link>
              </>
            )}
          </div>
        </motion.div>

        {/* Stats removed as per user request */}
      </section>

      {/* Job Search */}
      <section className="section">
        <h2 className="section-title">🔍 Browse Jobs</h2>
        <form onSubmit={handleSearch} className="search-bar">
          <input type="text" placeholder="Search jobs by title, description..." value={search} onChange={e => setSearch(e.target.value)} className="search-input" />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        {loading ? (
          <div className="loading-state"><div className="loading-spinner" /><p>Loading jobs...</p></div>
        ) : jobs.length === 0 ? (
          <div className="empty-state glass-card">
            <div className="empty-icon">💼</div>
            <h3>No Jobs Posted Yet</h3>
            <p>Be the first employer to post a job, or check back later!</p>
            {isEmployer && <Link to="/employer/post-job" className="btn btn-primary">Post a Job</Link>}
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map((job, i) => (
              <motion.div key={job._id} className="glass-card job-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} onClick={() => navigate(`/jobs/${job._id}`)}>
                <div className="job-card-header">
                  <div className="job-company-logo">{job.employer?.companyName?.[0] || '💼'}</div>
                  <div>
                    <h3 className="job-title">{job.title}</h3>
                    <p className="job-company">{job.employer?.companyName || 'Company'}</p>
                  </div>
                </div>
                <p className="job-description">{job.description?.substring(0, 100)}...</p>
                <div className="job-tags">
                  <span className="tag">{job.location || 'Remote'}</span>
                  <span className="tag">{job.jobType || 'Full-time'}</span>
                  <span className="tag tag-salary">{job.salary || 'Not Disclosed'}</span>
                </div>
                <div className="job-date">Posted {new Date(job.postedDate).toLocaleDateString()}</div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Features if not logged in */}
      {!isAuthenticated && (
        <section className="section features-section">
          <h2 className="section-title">✨ Why SkillBridge?</h2>
          <div className="features-grid">
            {[
              { icon: '🎯', title: 'Smart Skill Matching', desc: 'AI matches your skills to the best career paths' },
              { icon: '📊', title: 'Progress Tracking', desc: 'Track your growth with verified quizzes and certificates' },
              { icon: '🤖', title: 'AI Resume Analysis', desc: 'Get instant AI feedback on your resume and skills' },
              { icon: '💼', title: 'Live Job Portal', desc: 'Apply to real jobs posted by employers' },
              { icon: '🗺️', title: 'Learning Roadmaps', desc: 'Step-by-step guides to master any role' },
              { icon: '🔍', title: 'Rejection Analysis', desc: 'AI helps you understand and learn from rejections' }
            ].map((f, i) => (
              <motion.div key={i} className="glass-card feature-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
