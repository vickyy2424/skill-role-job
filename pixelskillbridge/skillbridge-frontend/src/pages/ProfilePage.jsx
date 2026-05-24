import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useToast } from '../components/Toast'
import api from '../utils/api'

export default function ProfilePage() {
  const [step, setStep] = useState(1)
  const [availableSkills, setAvailableSkills] = useState([])
  const [selectedSkills, setSelectedSkills] = useState([])
  const [customSkill, setCustomSkill] = useState('')
  const [interests, setInterests] = useState('')
  const [certifications, setCertifications] = useState('')
  const navigate = useNavigate()
  const toast = useToast()

  useEffect(() => {
    api.get('/skills/skills').then(res => setAvailableSkills(res.data.skills || [])).catch(() => {})
    // Load from existing profile
    api.get('/jobseeker/profile').then(res => {
      if (res.data.profile) {
        setSelectedSkills(res.data.profile.skills || [])
        setInterests((res.data.profile.interests || []).join(', '))
        setCertifications((res.data.profile.certifications || []).join(', '))
      }
    }).catch(() => {})
  }, [])

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill])
  }

  const addCustomSkill = () => {
    if (customSkill.trim() && !selectedSkills.includes(customSkill.trim())) {
      setSelectedSkills([...selectedSkills, customSkill.trim()])
      setCustomSkill('')
    }
  }

  const handleSubmit = async () => {
    if (selectedSkills.length === 0) { toast.error('Select at least one skill'); return }

    // Save to profile
    try {
      const profileData = {
        skills: selectedSkills,
        interests: interests.split(',').map(s => s.trim()).filter(Boolean),
        certifications: certifications.split(',').map(s => s.trim()).filter(Boolean)
      }
      await api.put('/jobseeker/profile', profileData).catch(() =>
        api.post('/jobseeker/profile', { ...profileData, fullName: 'User' })
      )
    } catch {}

    // Store for results page
    localStorage.setItem('skillbridge_skills', JSON.stringify(selectedSkills))
    localStorage.setItem('skillbridge_interests', interests)
    localStorage.setItem('skillbridge_certs', certifications)

    navigate('/processing')
  }

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">🎯 Skill Profile Analysis</h1>
        <p className="page-subtitle">Select your skills and we'll match you with the best career paths</p>

        <div className="glass-card">
          {step === 1 && (
            <div>
              <h3>Step 1: Select Your Skills</h3>
              <div className="skill-selector">
                {availableSkills.map(skill => (
                  <button key={skill} className={`skill-chip ${selectedSkills.includes(skill) ? 'active' : ''}`} onClick={() => toggleSkill(skill)}>
                    {selectedSkills.includes(skill) ? '✅' : '➕'} {skill}
                  </button>
                ))}
              </div>
              <div className="custom-skill-row">
                <input type="text" value={customSkill} onChange={e => setCustomSkill(e.target.value)} placeholder="Add custom skill" onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())} />
                <button onClick={addCustomSkill} className="btn btn-secondary btn-sm">Add</button>
              </div>
              <p className="selected-count">{selectedSkills.length} skills selected</p>
              <button className="btn btn-primary btn-lg" onClick={() => setStep(2)} disabled={selectedSkills.length === 0}>Next →</button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3>Step 2: Interests & Certifications</h3>
              <div className="form-group">
                <label>Interests (comma separated)</label>
                <input type="text" value={interests} onChange={e => setInterests(e.target.value)} placeholder="Web Development, AI, Cloud" />
              </div>
              <div className="form-group">
                <label>Certifications (comma separated)</label>
                <input type="text" value={certifications} onChange={e => setCertifications(e.target.value)} placeholder="AWS SAA, Google Cloud" />
              </div>
              <div className="btn-row">
                <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary btn-lg" onClick={handleSubmit}>🔍 Analyze My Skills</button>
              </div>
            </div>
          )}
        </div>

        {selectedSkills.length > 0 && (
          <div className="glass-card" style={{ marginTop: '1rem' }}>
            <h4>Your Selected Skills</h4>
            <div className="skill-tags">
              {selectedSkills.map(s => (
                <span key={s} className="tag tag-skill" onClick={() => toggleSkill(s)} style={{ cursor: 'pointer' }}>
                  {s} ✕
                </span>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
