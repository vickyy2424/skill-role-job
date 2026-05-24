import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useToast } from '../../components/Toast'
import api from '../../utils/api'

export default function JobSeekerProfilePage() {
  const [form, setForm] = useState({ fullName: '', skills: '', experience: '', education: '', phone: '', interests: '', certifications: '' })
  const [exists, setExists] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    api.get('/jobseeker/profile').then(res => {
      if (res.data.profile) {
        const p = res.data.profile
        setForm({
          fullName: p.fullName || '',
          skills: (p.skills || []).join(', '),
          experience: p.experience || '',
          education: p.education || '',
          phone: p.phone || '',
          interests: (p.interests || []).join(', '),
          certifications: (p.certifications || []).join(', ')
        })
        setExists(true)
      }
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        interests: form.interests.split(',').map(s => s.trim()).filter(Boolean),
        certifications: form.certifications.split(',').map(s => s.trim()).filter(Boolean)
      }
      if (exists) {
        await api.put('/jobseeker/profile', data)
        toast.success('Profile updated!')
      } else {
        await api.post('/jobseeker/profile', data)
        setExists(true)
        toast.success('Profile created!')
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">👤 My Profile</h1>
        <form onSubmit={handleSubmit} className="glass-card profile-form">
          <div className="form-row">
            <div className="form-group"><label>Full Name *</label><input type="text" required value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} /></div>
            <div className="form-group"><label>Phone</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
          </div>
          <div className="form-group"><label>Skills (comma separated)</label><input type="text" value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} placeholder="React, Node.js, Python, SQL" /></div>
          <div className="form-group"><label>Education</label><input type="text" value={form.education} onChange={e => setForm({...form, education: e.target.value})} placeholder="B.Tech Computer Science, XYZ University" /></div>
          <div className="form-group"><label>Experience</label><textarea rows={3} value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} placeholder="Describe your experience..." /></div>
          <div className="form-group"><label>Interests (comma separated)</label><input type="text" value={form.interests} onChange={e => setForm({...form, interests: e.target.value})} placeholder="Web Development, Cloud, AI" /></div>
          <div className="form-group"><label>Certifications (comma separated)</label><input type="text" value={form.certifications} onChange={e => setForm({...form, certifications: e.target.value})} placeholder="AWS SAA, Google Cloud, React Nano" /></div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? '⏳ Saving...' : exists ? '✏️ Update Profile' : '➕ Create Profile'}</button>
        </form>
      </motion.div>
    </div>
  )
}
