import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const fadeUp = (delay=0) => ({
  initial: { opacity:0, y:30 },
  whileInView: { opacity:1, y:0, transition:{ duration:0.6, delay, ease:'easeOut' } },
  viewport: { once:true }
})

function HeartECG() {
  return (
    <svg viewBox="0 0 800 120" style={{width:'100%',maxWidth:700,display:'block',margin:'0 auto',overflow:'visible'}}>
      <defs>
        <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#0066ff" stopOpacity="0"/>
          <stop offset="30%"  stopColor="#00d4ff" stopOpacity="1"/>
          <stop offset="70%"  stopColor="#00d4ff" stopOpacity="1"/>
          <stop offset="100%" stopColor="#0066ff" stopOpacity="0"/>
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <style>{`
          @keyframes ecgDraw {
            0%   { stroke-dashoffset: 1400; }
            75%  { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: 0; }
          }
          @keyframes ecgDot {
            0%        { offset-distance: 0%;   opacity: 0; }
            3%        { opacity: 1; }
            75%       { offset-distance: 100%; opacity: 1; }
            76%, 100% { offset-distance: 100%; opacity: 0; }
          }
          @keyframes endPulse {
            0%, 73%  { opacity: 0; }
            75%      { opacity: 1; }
            82%      { opacity: 0.3; }
            89%      { opacity: 1; }
            96%      { opacity: 0.3; }
            100%     { opacity: 1; }
          }
          @keyframes endPulseR {
            0%, 73%  { r: 5; }
            75%      { r: 5; }
            82%      { r: 9; }
            89%      { r: 5; }
            96%      { r: 9; }
            100%     { r: 5; }
          }
          .ecg-line {
            stroke-dasharray: 1400;
            stroke-dashoffset: 1400;
            animation: ecgDraw 8s linear infinite;
          }
          .ecg-travel-dot {
            offset-path: path("M0,60 L80,60 L95,60 L100,50 L105,60 L115,15 L120,95 L125,60 L135,60 L230,60 L245,60 L250,50 L255,60 L265,15 L270,95 L275,60 L285,60 L380,60 L395,60 L400,50 L405,60 L415,15 L420,95 L425,60 L435,60 L530,60 L545,60 L550,50 L555,60 L565,15 L570,95 L575,60 L585,60 L800,60");
            animation: ecgDot 8s linear infinite;
          }
          .ecg-end-dot-opacity {
            animation: endPulse 8s linear infinite;
          }
          .ecg-end-dot-r {
            animation: endPulseR 8s linear infinite;
          }
        `}</style>
      </defs>

      <path
        id="ecgPath"
        className="ecg-line"
        d="M0,60 L80,60 L95,60 L100,50 L105,60 L115,15 L120,95 L125,60 L135,60
           L230,60 L245,60 L250,50 L255,60 L265,15 L270,95 L275,60 L285,60
           L380,60 L395,60 L400,50 L405,60 L415,15 L420,95 L425,60 L435,60
           L530,60 L545,60 L550,50 L555,60 L565,15 L570,95 L575,60 L585,60
           L800,60"
        fill="none"
        stroke="url(#ecgGrad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#glow)"
      />
      <circle className="ecg-travel-dot" r="5" fill="#00d4ff" filter="url(#glow)" opacity="0.9"/>
      <circle
        className="ecg-end-dot-opacity ecg-end-dot-r"
        cx="800" cy="60" r="5"
        fill="#00d4ff"
        filter="url(#glow)"
      />
    </svg>
  )
}

const features = [
  {
    icon:'🧬',
    title:'Framingham Heart Study',
    desc:'This project is built on the Framingham Heart Study dataset — 4,238 real patient records with 15 clinical features including demographics, vitals, lifestyle factors, and medical history.',
  },
  {
    icon:'⚡',
    title:'4 Ensemble ML Models',
    desc:'Four ensemble classifiers were trained and compared: Random Forest, AdaBoost, Gradient Boosting, and a Voting Classifier. The best model (Random Forest, ROC-AUC 72.4%) is deployed.',
  },
  {
    icon:'🎯',
    title:'Recall-Optimised Threshold',
    desc:"Youden's J statistic was used to find the optimal decision threshold (0.458) for each model — maximising sensitivity so the model catches as many real CHD patients as possible.",
  },
  {
    icon:'🔬',
    title:'Feature Engineering',
    desc:'Two additional features are derived automatically from your inputs: pulse pressure (sysBP − diaBP) and smoking intensity (smoker × cigarettes/day), raising the total to 17 model features.',
  },
  {
    icon:'📊',
    title:'Risk Stratification',
    desc:'Results are mapped to five clear risk tiers (Very Low → Very High) based on predicted probability, with tailored health recommendations generated for each tier.',
  },
]

const stats = [
  { value:'67.5%', label:'Test Accuracy' },
  { value:'4',     label:'Models Trained' },  // ← Changed this
  { value:'17',    label:'Model Features' },
  { value:'4,238', label:'Patient Records' },
]

export default function LandingPage() {
  return (
    <div style={{paddingTop:80}}>

      {/* HERO */}
      <section style={{minHeight:'92vh',display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',textAlign:'center',padding:'0 24px'}}>
        <motion.div initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}} transition={{duration:0.5}}>
          <span style={{
            display:'inline-block',
            background:'rgba(0,212,255,0.1)',
            border:'1px solid rgba(0,212,255,0.25)',
            borderRadius:50,
            padding:'6px 20px',
            fontSize:'0.78rem',
            letterSpacing:'0.12em',
            textTransform:'uppercase',
            color:'var(--accent-cyan)',
            marginBottom:28,
            fontWeight:600,
          }}>
            ● AI-Powered Cardiac Risk Intelligence
          </span>
        </motion.div>

        <motion.h1
          initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:0.7,delay:0.1}}
          style={{
            fontFamily:'var(--font-display)',
            fontSize:'clamp(2.8rem, 7vw, 5.5rem)',
            fontWeight:800,
            lineHeight:1.05,
            letterSpacing:'-0.03em',
            maxWidth:820,
            marginBottom:24,
          }}
        >
          Predict Heart Risk<br/>
          <span className="gradient-text">Before It Strikes</span>
        </motion.h1>

        <motion.p
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.25}}
          style={{fontSize:'1.15rem',color:'var(--text-secondary)',maxWidth:580,lineHeight:1.7,marginBottom:44}}
        >
          CorAI analyzes your key health indicators using machine learning to give you
          a clear, personalized heart risk assessment. 
        </motion.p>

        <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} transition={{duration:0.5,delay:0.4}} style={{display:'flex',gap:16,flexWrap:'wrap',justifyContent:'center',marginBottom:72}}>
          <Link to="/predict" className="btn-glow" style={{fontSize:'1.05rem',padding:'16px 40px'}}>
            ❤️ Start Risk Analysis
          </Link>
          <Link to="/model" className="btn-glow" style={{background:'transparent',border:'1px solid var(--border-hover)',color:'var(--text-primary)'}}>
            📊 View Model Insights
          </Link>
        </motion.div>

        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:1,delay:0.6}} style={{width:'100%',maxWidth:540}}>
          <HeartECG/>
        </motion.div>
      </section>

      {/* STATS */}
      <section style={{padding:'60px 24px'}}>
        <div style={{maxWidth:900,margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:20}}>
          {stats.map((s,i)=>(
            <motion.div key={i} {...fadeUp(i*0.1)} className="glass-card" style={{textAlign:'center',padding:'32px 16px'}}>
              <div className="metric-value">{s.value}</div>
              <div className="metric-label" style={{marginTop:8}}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section style={{padding:'80px 24px'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <motion.div {...fadeUp()} style={{textAlign:'center',marginBottom:60}}>
            <h2 style={{
              fontFamily:'var(--font-display)',
              fontSize:'clamp(2rem,4vw,3rem)',
              fontWeight:800,
              letterSpacing:'-0.03em',
              marginBottom:16,
              WebkitBackgroundClip:'unset',
              WebkitTextFillColor:'unset',
            }}>
              What's Inside{' '}
              <span
                className="gradient-text"
                style={{
                  display:'inline-block',
                  WebkitBackgroundClip:'text',
                  WebkitTextFillColor:'transparent',
                  backgroundClip:'text',
                }}
              >
                CorAI
              </span>
            </h2>
            <p style={{color:'var(--text-secondary)',fontSize:'1.05rem',maxWidth:520,margin:'0 auto'}}>
              A full end-to-end ML pipeline built on real clinical research data from the Framingham Heart Study.
            </p>
          </motion.div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:24}}>
            {features.map((f,i)=>(
              <motion.div key={i} {...fadeUp(i*0.08)} className="glass-card" style={{padding:'32px'}}>
                <div style={{fontSize:'2rem',marginBottom:16}}>{f.icon}</div>
                <h3 style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'1.15rem',marginBottom:10,color:'var(--text-primary)'}}>{f.title}</h3>
                <p style={{color:'var(--text-secondary)',lineHeight:1.7,fontSize:'0.92rem'}}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* CTA */}
      <section style={{padding:'80px 24px',textAlign:'center'}}>
        <motion.div {...fadeUp()} className="glass-card" style={{maxWidth:700,margin:'0 auto',padding:'64px 48px'}}>
          <h2 style={{fontFamily:'var(--font-display)',fontSize:'clamp(1.8rem,4vw,2.8rem)',fontWeight:800,letterSpacing:'-0.03em',marginBottom:20}}>
            Know Your Cardiac Risk <span className="gradient-text">Today</span>
          </h2>
          <p style={{color:'var(--text-secondary)',fontSize:'1rem',lineHeight:1.7,marginBottom:36}}>
            Answer a few simple health questions and get a clear, AI-powered heart risk report. No medical knowledge needed.
          </p>
          <Link to="/predict" className="btn-glow" style={{fontSize:'1.05rem',padding:'16px 44px'}}>
            Begin Free Assessment →
          </Link>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer style={{borderTop:'1px solid var(--border)',padding:'32px 24px',textAlign:'center',color:'var(--text-muted)',fontSize:'0.85rem'}}>
        <p>CorAI © 2024 · Cardiac Risk Intelligence System · Built for Academic Research</p>
      </footer>

    </div>
  )
}