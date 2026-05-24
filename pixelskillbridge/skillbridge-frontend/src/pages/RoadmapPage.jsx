import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../utils/api'

const ResourceTag = ({ resource }) => {
  if (typeof resource === 'string') {
    return <span className="tag tag-skill">{resource}</span>
  }
  return (
    <a href={resource.url} target="_blank" rel="noopener noreferrer" className="tag tag-skill" style={{ textDecoration: 'none', cursor: 'pointer' }}>
      🔗 {resource.name}
    </a>
  )
}

const PlatformTag = ({ item }) => {
  if (typeof item === 'string') {
    return <span className="tag">{item}</span>
  }
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className="tag" style={{ textDecoration: 'none', cursor: 'pointer' }}>
      🔗 {item.name}
    </a>
  )
}

export default function RoadmapPage() {
  const { roleId } = useParams()
  const [roadmap, setRoadmap] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/skills/roadmap/${roleId}`)
      .then(res => setRoadmap(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [roleId])

  if (loading) return <div className="page-container"><div className="loading-state"><div className="loading-spinner" /></div></div>
  if (!roadmap) return <div className="page-container"><div className="glass-card empty-state"><h3>Roadmap not found</h3></div></div>

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">🗺️ {roadmap.title} Roadmap</h1>

        <div className="roadmap-timeline">
          {(roadmap.roadmap || []).map((step, i) => (
            <motion.div key={i} className="glass-card roadmap-step" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
              <div className="step-number">{step.step}</div>
              <div className="step-content">
                <h3>{step.title}</h3>
                <span className="tag">⏱️ {step.duration}</span>
                <div className="step-resources">
                  <h4>Resources:</h4>
                  {step.resources.map((r, j) => <ResourceTag key={j} resource={r} />)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {roadmap.projects?.length > 0 && (
          <div className="glass-card" style={{ marginTop: '1.5rem' }}>
            <h3>🛠️ Suggested Projects</h3>
            <ul className="analysis-list">{roadmap.projects.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
        )}

        {roadmap.softSkills?.length > 0 && (
          <div className="glass-card" style={{ marginTop: '1rem' }}>
            <h3>🤝 Soft Skills</h3>
            <div className="skill-tags">{roadmap.softSkills.map((s, i) => <span key={i} className="tag">{s}</span>)}</div>
          </div>
        )}

        {roadmap.platforms && (
          <div className="analysis-grid" style={{ marginTop: '1rem' }}>
            <div className="glass-card"><h3>📚 Learn</h3><div className="skill-tags">{(roadmap.platforms.learn || []).map((p, i) => <PlatformTag key={i} item={p} />)}</div></div>
            <div className="glass-card"><h3>💻 Practice</h3><div className="skill-tags">{(roadmap.platforms.practice || []).map((p, i) => <PlatformTag key={i} item={p} />)}</div></div>
            <div className="glass-card"><h3>👥 Community</h3><div className="skill-tags">{(roadmap.platforms.community || []).map((p, i) => <PlatformTag key={i} item={p} />)}</div></div>
          </div>
        )}
      </motion.div>
    </div>
  )
}

