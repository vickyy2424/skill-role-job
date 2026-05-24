import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import api from '../utils/api'

export default function JobDetailPage() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const { isAuthenticated, isJobSeeker } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    fetchJob()
    if (isAuthenticated && isJobSeeker) checkIfApplied()
  }, [id])

  const fetchJob = async () => {
    try {
      const res = await api.get(`/jobs/${id}`)
      setJob(res.data.job)
    } catch { toast.error('Failed to load job') }
    finally { setLoading(false) }
  }

  const checkIfApplied = async () => {
    try {
      const res = await api.get('/applications/my')
      const alreadyApplied = res.data.applications?.some(a => a.job?._id === id)
      setApplied(alreadyApplied)
    } catch {}
  }

  const handleApply = async () => {
    if (!isAuthenticated) return navigate('/login')
    if (!resumeFile) return toast.warning('Please upload your resume (PDF)')
    setApplying(true)
    try {
      const formData = new FormData()
      formData.append('coverLetter', coverLetter)
      formData.append('resume', resumeFile)

      await api.post(`/applications/apply/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setApplied(true)
      toast.success('Applied successfully! 🎉')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply')
    } finally { setApplying(false) }
  }

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /><p>Loading job...</p></div></div>
  if (!job) return <div className="page-container"><div className="empty-state glass-card"><h3>Job not found</h3></div></div>

  return (
    <div className="page-container">
      <motion.div className="glass-card job-detail-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="job-detail-header">
          <div className="job-company-logo-lg">{job.employer?.companyName?.[0] || '💼'}</div>
          <div>
            <h1>{job.title}</h1>
            <p className="job-company-name">{job.employer?.companyName}</p>
            <div className="job-detail-meta">
              <span className="tag">📍 {job.location || 'Remote'}</span>
              <span className="tag">💼 {job.jobType || 'Full-time'}</span>
              <span className="tag tag-salary">💰 {job.salary || 'Not Disclosed'}</span>
              <span className="tag">📅 {new Date(job.postedDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="job-detail-body">
          <h3>Job Description</h3>
          <p className="job-full-desc">{job.description}</p>

          {job.requiredSkills?.length > 0 && (
            <>
              <h3>Required Skills</h3>
              <div className="skill-tags">
                {job.requiredSkills.map((s, i) => <span key={i} className="tag tag-skill">{s}</span>)}
              </div>
            </>
          )}

          {job.employer?.description && (
            <>
              <h3>About {job.employer.companyName}</h3>
              <p>{job.employer.description}</p>
            </>
          )}

          {job.employer?.contactEmail && (
            <p className="contact-info">📧 {job.employer.contactEmail}</p>
          )}
        </div>

        <div className="job-detail-actions">
          {isAuthenticated && isJobSeeker && !applied && (
            <div className="apply-section">
              <div className="form-group" style={{ marginBottom: '1rem', textAlign: 'left' }}>
                <label>Upload Resume (PDF)*</label>
                <input type="file" accept=".pdf" onChange={e => setResumeFile(e.target.files[0])} style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', width: '100%', color: '#fff' }} />
              </div>
              <textarea placeholder="Cover letter (optional)" value={coverLetter} onChange={e => setCoverLetter(e.target.value)} className="cover-letter-input" rows={3} />
              <button className="btn btn-primary btn-lg" onClick={handleApply} disabled={applying}>
                {applying ? '⏳ Applying...' : '📤 Apply Now'}
              </button>
            </div>
          )}
          {applied && <div className="applied-badge">✅ You have applied to this job</div>}
          {!isAuthenticated && <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>Login to Apply</button>}
        </div>
      </motion.div>
    </div>
  )
}
