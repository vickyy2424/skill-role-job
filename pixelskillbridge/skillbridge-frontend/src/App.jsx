import React from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProfilePage from './pages/ProfilePage'
import ProcessingPage from './pages/ProcessingPage'
import ResultPage from './pages/ResultPage'
import RoadmapPage from './pages/RoadmapPage'

import ProgressDashboard from './pages/ProgressDashboard'
import InterviewPage from './pages/InterviewPage'
import JobDetailPage from './pages/JobDetailPage'
import AIResumePage from './pages/AIResumePage'
import RejectionAnalysisPage from './pages/RejectionAnalysisPage'

import EmployerDashboard from './pages/employer/DashboardPage'
import EmployerProfile from './pages/employer/ProfilePage'
import ManageJobsPage from './pages/employer/ManageJobsPage'
import PostJobPage from './pages/employer/PostJobPage'
import ApplicantsPage from './pages/employer/ApplicantsPage'

import JobSeekerDashboard from './pages/jobseeker/DashboardPage'
import JobSeekerProfile from './pages/jobseeker/ProfilePage'
import MyApplicationsPage from './pages/jobseeker/MyApplicationsPage'
import SoftSkillsAssessmentPage from './pages/jobseeker/SoftSkillsAssessmentPage'

function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, logout, isEmployer, isJobSeeker } = useAuth()
  const isHome = location.pathname === '/'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate('/')}>
        <span className="navbar-logo">🌉</span>
        <span>Skill<span className="gradient-text">Bridge</span></span>
      </div>
      <div className="navbar-links">
        <Link to="/" className="nav-link">Jobs</Link>
        {isAuthenticated && isJobSeeker && (
          <>
            <Link to="/jobseeker/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/profile" className="nav-link">Skills</Link>
            <Link to="/ai-resume" className="nav-link">AI Analysis</Link>
          </>
        )}
        {isAuthenticated && isEmployer && (
          <>
            <Link to="/employer/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/employer/post-job" className="nav-link">Post Job</Link>
          </>
        )}
        {isAuthenticated ? (
          <div className="navbar-user">
            <span className="navbar-username">{user?.username}</span>
            <span className="navbar-role-badge">{user?.role === 'EMPLOYER' ? '🏢' : '👤'}</span>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div className="navbar-auth">
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  )
}

function BgDecoration() {
  return (
    <div className="bg-decoration">
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />
    </div>
  )
}

const pageVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.25 } }
}

function AnimatedPage({ children }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  )
}

function AppRoutes() {
  const location = useLocation()
  return (
    <>
      <BgDecoration />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public */}
          <Route path="/" element={<AnimatedPage><HomePage /></AnimatedPage>} />
          <Route path="/login" element={<AnimatedPage><LoginPage /></AnimatedPage>} />
          <Route path="/register" element={<AnimatedPage><RegisterPage /></AnimatedPage>} />
          <Route path="/jobs/:id" element={<AnimatedPage><JobDetailPage /></AnimatedPage>} />

          {/* SkillBridge core (jobseeker) */}
          <Route path="/profile" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><ProfilePage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/processing" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><ProcessingPage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/results" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><ResultPage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/roadmap/:roleId" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><RoadmapPage /></AnimatedPage></ProtectedRoute>} />

          <Route path="/progress" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><ProgressDashboard /></AnimatedPage></ProtectedRoute>} />
          <Route path="/interview" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><InterviewPage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/ai-resume" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><AIResumePage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/rejection-analysis" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><RejectionAnalysisPage /></AnimatedPage></ProtectedRoute>} />

          {/* Employer */}
          <Route path="/employer/dashboard" element={<ProtectedRoute role="EMPLOYER"><AnimatedPage><EmployerDashboard /></AnimatedPage></ProtectedRoute>} />
          <Route path="/employer/profile" element={<ProtectedRoute role="EMPLOYER"><AnimatedPage><EmployerProfile /></AnimatedPage></ProtectedRoute>} />
          <Route path="/employer/manage-jobs" element={<ProtectedRoute role="EMPLOYER"><AnimatedPage><ManageJobsPage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/employer/post-job" element={<ProtectedRoute role="EMPLOYER"><AnimatedPage><PostJobPage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/employer/applicants/:jobId" element={<ProtectedRoute role="EMPLOYER"><AnimatedPage><ApplicantsPage /></AnimatedPage></ProtectedRoute>} />

          {/* Job Seeker Portal */}
          <Route path="/jobseeker/dashboard" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><JobSeekerDashboard /></AnimatedPage></ProtectedRoute>} />
          <Route path="/jobseeker/profile" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><JobSeekerProfile /></AnimatedPage></ProtectedRoute>} />
          <Route path="/jobseeker/applications" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><MyApplicationsPage /></AnimatedPage></ProtectedRoute>} />
          <Route path="/assessment/:type" element={<ProtectedRoute role="JOBSEEKER"><AnimatedPage><SoftSkillsAssessmentPage /></AnimatedPage></ProtectedRoute>} />
        </Routes>
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
