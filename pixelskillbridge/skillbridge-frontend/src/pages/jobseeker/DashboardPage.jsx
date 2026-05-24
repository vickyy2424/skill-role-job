import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../utils/api'
import './dashboard.css' // Import newly created CSS

export default function JobSeekerDashboard() {
  const [profile, setProfile] = useState(null)
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showSoftSkills, setShowSoftSkills] = useState(false)

  useEffect(() => {
    // Check if Navbar should be hidden. 
    // Usually Navbar is in App.jsx. For a full override, we might just position this absolute or fixed over everything, or tell App.js to hide Navbar.
    // Rather than modifying App.js which can be complex, let's style the wrapper to cover the whole screen.
    document.body.style.overflowX = 'hidden'
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, progressRes] = await Promise.all([
          api.get('/jobseeker/profile').catch(() => null),
          api.get('/progress').catch(() => null)
        ])
        if (profileRes?.data?.profile) setProfile(profileRes.data.profile)
        if (progressRes?.data?.progress) setProgress(progressRes.data.progress)
      } catch {} finally { setLoading(false) }
    }
    fetchData()
  }, [])

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>

  // Dummy or Real Data calculation
  // To match screenshot exactly: Frontend Developer (75%)
  const topMatchTitle = profile?.skills?.length ? profile.skills[0] + " Specialist" : "Frontend Developer"
  const topMatchScore = progress?.progressScore || 75
  const verifiedSkillsCount = progress?.verifiedSkills?.length || 0
  
  // Render SVG Donut
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (topMatchScore / 100) * circumference;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 1000, background: '#FAF4EE', overflowY: 'auto' }}>
      <div className="dashboard-layout">
        
        {/* SIDEBAR */}
        <div className="dashboard-sidebar">
          <div className="sidebar-logo">
            <span>🌉</span> SkillBridge
          </div>

          <div className="sidebar-section-title">Your Journey</div>
          <Link to="/jobseeker/dashboard" className="sidebar-item active">
            <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
              📊 Progress Overview
            </div>
          </Link>


          <div className="sidebar-section-title">Career Tools</div>
          <Link to="/interview" className="sidebar-item">
            <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
              💬 Interview Coach
            </div>
          </Link>
          <Link to="/results" className="sidebar-item">
            <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
              🎯 Role Matches
            </div>
          </Link>
          <Link to="/jobseeker/profile" className="sidebar-item">
            <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
              ✏️ Edit Profile
            </div>
          </Link>
          
          <div className="sidebar-item" onClick={() => setShowSoftSkills(!showSoftSkills)}>
            <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
              🧠 Soft Skills
            </div>
            <span>{showSoftSkills ? '▲' : '▼'}</span>
          </div>
          
          {showSoftSkills && (
            <div className="ss-dropdown">
              <Link to="/assessment/quant" className="ss-dropdown-item">Quantitative Aptitude</Link>
              <Link to="/assessment/reasoning" className="ss-dropdown-item">Logical Reasoning</Link>
            </div>
          )}
        </div>

        {/* MAIN CONTENT */}
        <div className="dashboard-main">
          
          <div className="dashboard-header">
            <Link to="/" className="home-btn">— Home</Link>
          </div>

          <h1 className="dashboard-title">Career <span className="title-highlight">Overview</span></h1>
          <p className="dashboard-subtitle">Your skill readiness and verified career paths.</p>

          <div className="dashboard-grid-top">
            {/* Top Match */}
            <div className="dash-card">
              <div className="dash-card-header">
                <span className="card-icon icon-target">🎯</span> Top Match
              </div>
              <div className="dash-stat-value">{topMatchScore}%</div>
              <div className="dash-stat-label">{topMatchTitle}</div>
            </div>



            {/* Roadmap Steps */}
            <div className="dash-card">
              <div className="dash-card-header">
                <span className="card-icon icon-map">🗺️</span> Roadmap Steps
              </div>
              <div className="dash-stat-value stat-gold">0</div>
              <div className="dash-stat-label">Steps finished</div>
            </div>
          </div>

          <div className="dashboard-grid-mid">
            {/* Overall Readiness */}
            <div className="dash-card" style={{ alignItems: 'center' }}>
              <div className="dash-card-header" style={{ alignSelf: 'flex-start' }}>
                <span className="card-icon" style={{background: 'transparent'}}>📊</span> Overall Readiness
              </div>
              
              <div className="donut-container">
                <svg width="160" height="160" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r={radius} fill="none" stroke="#F0E6DD" strokeWidth="18" />
                  <circle 
                    cx="80" cy="80" r={radius} 
                    fill="none" 
                    stroke="#D66655" 
                    strokeWidth="18" 
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    transform="rotate(-90 80 80)"
                  />
                </svg>
                <div className="donut-text">{topMatchScore}%</div>
              </div>
            </div>

            {/* Roadmap Progress */}
            <div className="dash-card">
              <div className="dash-card-header">
                <span className="card-icon" style={{background: 'transparent'}}>🗺️</span> Roadmap Progress
              </div>
              <div className="dash-empty-state">
                <span style={{fontSize: '2rem'}}>⏳</span>
                <p>No roadmaps started</p>
              </div>
            </div>
          </div>

          <div className="dashboard-grid-bottom">
            {/* Latest Role Matches */}
            <div className="dash-card">
              <div className="dash-card-header">
                <span className="card-icon icon-target">🎯</span> Latest Role Matches
              </div>
              
              <div style={{marginTop: '1rem'}}>
                <div className="role-match-item">
                  <span className="role-icon">💻</span>
                  <div className="role-name">{topMatchTitle}</div>
                  <div className="role-bar-container">
                    <div className="role-bar-fill" style={{ width: `${topMatchScore}%` }}></div>
                  </div>
                  <div className="role-percent">{topMatchScore}%</div>
                </div>

                <div className="role-match-item">
                  <span className="role-icon">🔗</span>
                  <div className="role-name">Full Stack Developer</div>
                  <div className="role-bar-container">
                    <div className="role-bar-fill" style={{ width: `55%` }}></div>
                  </div>
                  <div className="role-percent">55%</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
