import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useToast } from '../../components/Toast'
import api from '../../utils/api'

export default function PostJobPage() {
  const [form, setForm] = useState({ title: '', description: '', location: '', salary: '', jobType: 'Full-time', requiredSkills: '' })
  const [loading, setLoading] = useState(false)
  const toast = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = { ...form, requiredSkills: form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean) }
      await api.post('/jobs', data)
      toast.success('Job posted successfully! 🎉')
      navigate('/employer/manage-jobs')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">➕ Post a New Job</h1>
        <form onSubmit={handleSubmit} className="glass-card profile-form">
          <div className="form-group"><label>Job Title *</label><input type="text" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g., Frontend Developer" /></div>
          <div className="form-row">
            <div className="form-group"><label>Location</label><input type="text" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g., Bangalore, Remote" /></div>
            <div className="form-group"><label>Salary</label><input type="text" value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} placeholder="e.g., ₹8-15 LPA" /></div>
          </div>
          <div className="form-group">
            <label>Job Type</label>
            <select value={form.jobType} onChange={e => setForm({...form, jobType: e.target.value})}>
              <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Remote</option>
            </select>
          </div>
          <div className="form-group"><label>Required Skills (comma separated)</label><input type="text" value={form.requiredSkills} onChange={e => setForm({...form, requiredSkills: e.target.value})} placeholder="React, Node.js, MongoDB" /></div>
          <div className="form-group"><label>Job Description *</label><textarea required rows={6} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe the role, responsibilities, and requirements..." /></div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>{loading ? '⏳ Posting...' : '🚀 Post Job'}</button>
        </form>
      </motion.div>
    </div>
  )
}
