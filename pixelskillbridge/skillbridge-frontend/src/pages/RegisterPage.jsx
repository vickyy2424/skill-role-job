import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', role: 'JOBSEEKER' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuth()
  const toast = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      const user = await register(form.username, form.email, form.password, form.role)
      toast.success(`Welcome, ${user.username}! 🎉`)
      navigate(user.role === 'EMPLOYER' ? '/employer/dashboard' : '/jobseeker/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container auth-page">
      <motion.div className="glass-card auth-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Join SkillBridge and start your journey</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Username</label>
            <input type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required minLength={3} placeholder="Choose a username" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required placeholder="your@email.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={6} placeholder="Min 6 characters" />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required placeholder="Repeat password" />
          </div>
          <div className="form-group">
            <label>I am a</label>
            <div className="role-selector">
              <button type="button" className={`role-btn ${form.role === 'JOBSEEKER' ? 'active' : ''}`} onClick={() => setForm({...form, role: 'JOBSEEKER'})}>
                👤 Job Seeker
              </button>
              <button type="button" className={`role-btn ${form.role === 'EMPLOYER' ? 'active' : ''}`} onClick={() => setForm({...form, role: 'EMPLOYER'})}>
                🏢 Employer
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? '⏳ Creating Account...' : '🚀 Sign Up'}
          </button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Login here</Link></p>
      </motion.div>
    </div>
  )
}
