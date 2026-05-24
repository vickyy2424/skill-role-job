import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useToast } from '../../components/Toast'
import api from '../../utils/api'

export default function EmployerProfilePage() {
  const [form, setForm] = useState({ companyName: '', industry: '', location: '', description: '', contactEmail: '', contactPhone: '' })
  const [exists, setExists] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    api.get('/employer/profile').then(res => {
      if (res.data.profile) {
        const p = res.data.profile
        setForm({ companyName: p.companyName || '', industry: p.industry || '', location: p.location || '', description: p.description || '', contactEmail: p.contactEmail || '', contactPhone: p.contactPhone || '' })
        setExists(true)
      }
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (exists) {
        await api.put('/employer/profile', form)
        toast.success('Profile updated!')
      } else {
        await api.post('/employer/profile', form)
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
        <h1 className="page-title">🏢 Company Profile</h1>
        <form onSubmit={handleSubmit} className="glass-card profile-form">
          <div className="form-row">
            <div className="form-group"><label>Company Name *</label><input type="text" required value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} /></div>
            <div className="form-group"><label>Industry</label><input type="text" value={form.industry} onChange={e => setForm({...form, industry: e.target.value})} placeholder="e.g., Technology, Finance" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Location</label><input type="text" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g., Bangalore, India" /></div>
            <div className="form-group"><label>Contact Email</label><input type="email" value={form.contactEmail} onChange={e => setForm({...form, contactEmail: e.target.value})} /></div>
          </div>
          <div className="form-group"><label>Contact Phone</label><input type="text" value={form.contactPhone} onChange={e => setForm({...form, contactPhone: e.target.value})} /></div>
          <div className="form-group"><label>Description</label><textarea rows={4} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Tell us about your company..." /></div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? '⏳ Saving...' : exists ? '✏️ Update Profile' : '➕ Create Profile'}</button>
        </form>
      </motion.div>
    </div>
  )
}
