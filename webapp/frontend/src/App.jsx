import React from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import LandingPage from './pages/LandingPage'
import PredictionPage from './pages/PredictionPage'
import ModelPage from './pages/ModelPage'
import GuidePage from './pages/GuidePage'

function Navbar() {
  const loc = useLocation()
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">Cor<span>AI</span></Link>
      <ul className="navbar-links">
        <li><Link to="/" style={loc.pathname==='/' ? {color:'var(--accent-cyan)'} : {}}>Home</Link></li>
        <li><Link to="/predict" style={loc.pathname==='/predict' ? {color:'var(--accent-cyan)'} : {}}>Risk Analysis</Link></li>
        <li><Link to="/model" style={loc.pathname==='/model' ? {color:'var(--accent-cyan)'} : {}}>Model Insights</Link></li>
        <li><Link to="/guide" style={loc.pathname==='/guide' ? {color:'var(--accent-cyan)'} : {}}>Field Guide</Link></li>
      </ul>
    </nav>
  )
}

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -10, transition: { duration: 0.25 } }
}

export default function App() {
  const loc = useLocation()
  return (
    <>
      {/* Background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <Navbar />

      <AnimatePresence mode="wait">
        <motion.div key={loc.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit" className="page-content">
          <Routes location={loc} key={loc.pathname}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/predict" element={<PredictionPage />} />
            <Route path="/model" element={<ModelPage />} />
            <Route path="/guide" element={<GuidePage />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </>
  )
}
