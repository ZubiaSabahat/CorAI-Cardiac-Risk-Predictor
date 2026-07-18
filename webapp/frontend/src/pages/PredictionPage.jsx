import React, { useState } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'

// ── Circular progress ring ──────────────────────────────────────────────────
function RingProgress({ pct, color, size = 200 }) {
  const r = (size - 24) / 2
  const c = 2 * Math.PI * r
  const dash = (pct / 100) * c
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(0,212,255,0.08)" strokeWidth={12} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={12}
        strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1.4s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 6px ${color}99)` }} />
    </svg>
  )
}

// ── Slider field ────────────────────────────────────────────────────────────
function SliderField({ label, name, min, max, step = 1, value, onChange, unit = '' }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <label style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
        <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(name, parseFloat(e.target.value))}
        style={{ accentColor: 'var(--accent-cyan)' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        <span>{min}{unit}</span><span>{max}{unit}</span>
      </div>
    </div>
  )
}

// ── Toggle field ─────────────────────────────────────────────────────────────
function ToggleField({ label, name, value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
      <label className="toggle">
        <input type="checkbox" checked={!!value} onChange={e => onChange(name, e.target.checked ? 1 : 0)} />
        <span className="toggle-slider" />
      </label>
    </div>
  )
}

// ── Select field ─────────────────────────────────────────────────────────────
function SelectField({ label, name, options, value, onChange }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <label style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8 }}>{label}</label>
      <select value={value} onChange={e => onChange(name, parseFloat(e.target.value))}>
        {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </div>
  )
}

// ── Risk levels match final.ipynb exactly: Low / Moderate / High / Very High ──
const RISK_COLORS = {
  'Low':       '#00d4ff',
  'Moderate':  '#4d9fff',
  'High':      '#a78bfa',
  'Very High': '#c084fc',
}

const RISK_ICONS = {
  'Low':       '🔵',
  'Moderate':  '🔷',
  'High':      '🟣',
  'Very High': '⚡',
}

const TIER_LIST   = ['Low', 'Moderate', 'High', 'Very High']
const TIER_COLORS = ['#00d4ff', '#4d9fff', '#a78bfa', '#c084fc']

const DEFAULTS = {
  male: 1, age: 50, education: 2, currentSmoker: 0, cigsPerDay: 0,
  BPMeds: 0, prevalentStroke: 0, prevalentHyp: 0, diabetes: 0,
  totChol: 220, sysBP: 120, diaBP: 80, BMI: 25.0, heartRate: 75, glucose: 90,
}

export default function PredictionPage() {
  const [form, setForm]       = useState(DEFAULTS)
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const set = (name, val) => setForm(f => ({ ...f, [name]: val }))

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    setResult(null)
    const [res] = await Promise.allSettled([
      axios.post('/predict', form),
      new Promise(r => setTimeout(r, 2200)),
    ])
    setLoading(false)
    if (res.status === 'fulfilled') {
      setResult(res.value.data)
    } else {
      setError(res.reason?.response?.data?.error || 'Server error. Make sure the Flask backend is running.')
    }
  }

  const riskColor = result ? (RISK_COLORS[result.risk_level] || '#4d9fff') : 'var(--accent-cyan)'
  const riskIcon  = result ? (RISK_ICONS[result.risk_level]  || '🔷')      : '🔷'
  const pct       = result ? Math.round(result.probability * 100) : 0
  const tierIndex = result ? TIER_LIST.indexOf(result.risk_level) : -1

  return (
    <div style={{ minHeight: '100vh', padding: '100px 24px 80px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* ── Page header ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 48, textAlign: 'center' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,5vw,3.2rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>
            Cardiac Risk <span className="gradient-text">Analysis</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>
            Enter your clinical parameters below. All fields are used by the AI model for risk assessment.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, alignItems: 'start' }}>

          {/* ── LEFT COLUMN ── */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>

            {/* Demographics */}
            <div className="glass-card" style={{ padding: '32px', marginBottom: 24 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 24, fontSize: '1.05rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                👤 Demographics
              </h3>
              <SelectField label="Gender" name="male" value={form.male} onChange={set}
                options={[{ v: 1, l: 'Male' }, { v: 0, l: 'Female' }]} />
              <SliderField label="Age" name="age" min={20} max={90} value={form.age} onChange={set} unit=" yrs" />
              <SelectField label="Education Level" name="education" value={form.education} onChange={set}
                options={[{ v: 1, l: 'Some High School' }, { v: 2, l: 'High School / GED' }, { v: 3, l: 'Some College' }, { v: 4, l: 'College Degree' }]} />
            </div>

            {/* Lifestyle */}
            <div className="glass-card" style={{ padding: '32px', marginBottom: 24 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 24, fontSize: '1.05rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                🚬 Lifestyle
              </h3>
              <ToggleField label="Current Smoker" name="currentSmoker" value={form.currentSmoker} onChange={set} />
              {!!form.currentSmoker && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: 20 }}>
                  <SliderField label="Cigarettes per Day" name="cigsPerDay" min={0} max={60} value={form.cigsPerDay} onChange={set} />
                </motion.div>
              )}
              <div style={{ marginTop: 12 }}>
                <SliderField label="BMI" name="BMI" min={15} max={55} step={0.1} value={form.BMI} onChange={set} unit=" kg/m²" />
              </div>
            </div>

            {/* Medical History */}
            <div className="glass-card" style={{ padding: '32px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16, fontSize: '1.05rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                🏥 Medical History
              </h3>
              <ToggleField label="On BP Medication"       name="BPMeds"          value={form.BPMeds}          onChange={set} />
              <ToggleField label="Previous Stroke"        name="prevalentStroke" value={form.prevalentStroke} onChange={set} />
              <ToggleField label="Hypertension Diagnosed" name="prevalentHyp"    value={form.prevalentHyp}    onChange={set} />
              <ToggleField label="Diabetes Diagnosed"     name="diabetes"        value={form.diabetes}        onChange={set} />
            </div>

          </motion.div>

          {/* ── RIGHT COLUMN ── */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
            <div className="glass-card" style={{ padding: '32px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 24, fontSize: '1.05rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                💉 Clinical Vitals
              </h3>
              <SliderField label="Total Cholesterol"        name="totChol"   min={100} max={400} value={form.totChol}   onChange={set} unit=" mg/dL" />
              <SliderField label="Systolic Blood Pressure"  name="sysBP"     min={80}  max={220} value={form.sysBP}     onChange={set} unit=" mmHg"  />
              <SliderField label="Diastolic Blood Pressure" name="diaBP"     min={50}  max={140} value={form.diaBP}     onChange={set} unit=" mmHg"  />
              <SliderField label="Heart Rate"               name="heartRate" min={40}  max={150} value={form.heartRate} onChange={set} unit=" bpm"   />
              <SliderField label="Blood Glucose"            name="glucose"   min={50}  max={400} value={form.glucose}   onChange={set} unit=" mg/dL" />
            </div>
          </motion.div>

        </div>

        {/* ── Derived values preview ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', margin: '28px 0 32px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span>Pulse Pressure: <strong style={{ color: 'var(--accent-cyan)' }}>{form.sysBP - form.diaBP} mmHg</strong></span>
          <span>|</span>
          <span>Smoking Intensity: <strong style={{ color: 'var(--accent-cyan)' }}>{form.currentSmoker * form.cigsPerDay}</strong></span>
        </motion.div>

        {/* ── Submit ── */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <button className="btn-glow" onClick={handleSubmit} disabled={loading}
            style={{ fontSize: '1.1rem', padding: '18px 64px', opacity: loading ? 0.7 : 1, cursor: loading ? 'wait' : 'pointer', letterSpacing: '0.04em' }}>
            {loading ? '⏳ Analyzing...' : '🫀 Start Prediction'}
          </button>
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{ background: 'rgba(255,51,102,0.1)', border: '1px solid rgba(255,51,102,0.3)', borderRadius: 'var(--radius)', padding: '16px 24px', color: '#ff3366', textAlign: 'center', marginBottom: 32 }}>
            ⚠️ {error}
          </div>
        )}

        {/* ── Loading animation ── */}
        <AnimatePresence>
          {loading && (
            <motion.div
              key="loader"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35 }}
              style={{
                textAlign: 'center',
                padding: '64px 32px',
                background: 'rgba(0,212,255,0.03)',
                border: '1px solid rgba(0,212,255,0.1)',
                borderRadius: 20,
                marginBottom: 32,
              }}
            >
              <style>{`
                @keyframes hbeat { 0%,100%{transform:scale(1)} 14%{transform:scale(1.25)} 28%{transform:scale(1)} 42%{transform:scale(1.15)} 56%{transform:scale(1)} }
                @keyframes dot1  { 0%,80%,100%{opacity:0.2} 40%{opacity:1} }
                @keyframes dot2  { 0%,100%{opacity:0.2} 20%,60%{opacity:0.2} 40%,80%{opacity:1} }
                @keyframes dot3  { 0%,20%,100%{opacity:0.2} 60%{opacity:1} }
                @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100%)} }
              `}</style>

              <div style={{ fontSize: '3.5rem', marginBottom: 20, animation: 'hbeat 1.4s ease-in-out infinite', display: 'inline-block' }}>💓</div>

              <div style={{ width: 180, height: 2, background: 'rgba(0,212,255,0.1)', borderRadius: 2, margin: '0 auto 24px', overflow: 'hidden', position: 'relative' }}>
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(90deg, transparent, var(--accent-cyan), transparent)',
                  animation: 'scanline 1.2s linear infinite',
                }} />
              </div>

              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                AI Model Analyzing Parameters
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 20 }}>
                Processing 17 clinical features through Random Forest classifier...
              </p>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                {[1,2,3].map(i => (
                  <div key={i} style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: 'var(--accent-cyan)',
                    animation: `dot${i} 1.2s ease-in-out infinite`,
                  }} />
                ))}
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 28, flexWrap: 'wrap' }}>
                {['KNN Imputation', 'Feature Engineering', 'Scaling', 'Prediction'].map((step, i) => (
                  <span key={i} style={{
                    fontSize: '0.72rem',
                    color: 'var(--accent-cyan)',
                    background: 'rgba(0,212,255,0.08)',
                    border: '1px solid rgba(0,212,255,0.2)',
                    borderRadius: 20,
                    padding: '4px 12px',
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                  }}>✓ {step}</span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── RESULTS SECTION ── */}
        <AnimatePresence>
          {result && !loading && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
            >
              <div style={{
                borderRadius: 24,
                padding: 2,
                background: `linear-gradient(135deg, ${riskColor}66, rgba(0,102,255,0.4) 50%, ${riskColor}33)`,
                marginTop: 16,
              }}>
                <div style={{ background: 'rgba(6,11,20,0.98)', borderRadius: 22, padding: '52px 48px' }}>

                  {/* ── Risk badge ── */}
                  <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.45, delay: 0.1 }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 10,
                        background: `${riskColor}15`,
                        border: `1.5px solid ${riskColor}88`,
                        borderRadius: 50,
                        padding: '10px 36px',
                        fontSize: '0.82rem',
                        letterSpacing: '0.2em',
                        textTransform: 'uppercase',
                        color: riskColor,
                        fontWeight: 800,
                        fontFamily: 'var(--font-display)',
                        boxShadow: `0 0 24px ${riskColor}28`,
                      }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: riskColor, display: 'inline-block', boxShadow: `0 0 8px ${riskColor}` }} />
                        {result.risk_level} Risk
                      </span>
                    </motion.div>
                  </div>

                  {/* ── Ring chart ── */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <RingProgress pct={pct} color={riskColor} size={220} />
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}>
                        <div style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '3.2rem',
                          fontWeight: 900,
                          color: riskColor,
                          lineHeight: 1,
                          letterSpacing: '-0.02em',
                          textShadow: `0 0 30px ${riskColor}55`,
                        }}>{pct}%</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.14em', marginTop: 6 }}>CHD Risk</div>
                      </div>
                    </div>
                  </div>

                  {/* Threshold / raw prob */}
                  <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 44, letterSpacing: '0.02em' }}>
                    Decision threshold:&nbsp;
                    <strong style={{ color: 'var(--accent-cyan)' }}>{(result.threshold_used * 100).toFixed(1)}%</strong>
                    &nbsp;·&nbsp;Raw probability:&nbsp;
                    <strong style={{ color: 'var(--accent-cyan)' }}>{(result.probability * 100).toFixed(2)}%</strong>
                  </p>

                  {/* ── 3 STAT CARDS ── */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, marginBottom: 40 }}>

                    {/* Card 1 — Verdict */}
                    {(() => {
                      const isAtRisk = result.prediction === 1
                      const c = isAtRisk ? '#c084fc' : '#00e5a0'
                      return (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                          style={{
                            position: 'relative', overflow: 'hidden',
                            borderRadius: 16, padding: '30px 24px 26px',
                            background: `linear-gradient(160deg, ${c}12 0%, rgba(6,11,20,0.6) 100%)`,
                            border: `1px solid ${c}35`,
                            textAlign: 'center',
                          }}
                        >
                          <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: 2, background: `linear-gradient(90deg, transparent, ${c}cc, transparent)`, borderRadius: 2 }} />
                          <div style={{ fontSize: '1.8rem', marginBottom: 14 }}>{isAtRisk ? '⚠️' : '✅'}</div>
                          <div style={{
                            fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900,
                            color: c, marginBottom: 8, letterSpacing: '-0.02em',
                            textShadow: `0 0 20px ${c}55`,
                          }}>
                            {isAtRisk ? 'At Risk' : 'Low Risk'}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, marginBottom: 14 }}>
                            Verdict
                          </div>
                          <div style={{
                            background: `${c}14`, border: `1px solid ${c}30`,
                            borderRadius: 20, padding: '5px 16px',
                            fontSize: '0.78rem', color: c, fontWeight: 600, display: 'inline-block',
                          }}>
                            {isAtRisk ? 'CHD risk detected' : 'No CHD detected'}
                          </div>
                          <div style={{ marginTop: 14, fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            {isAtRisk
                              ? 'Probability exceeds decision threshold. Clinical follow-up recommended.'
                              : 'Probability is below the decision threshold. Routine monitoring advised.'}
                          </div>
                        </motion.div>
                      )
                    })()}

                    {/* Card 2 — Probability */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                      style={{
                        position: 'relative', overflow: 'hidden',
                        borderRadius: 16, padding: '30px 24px 26px',
                        background: `linear-gradient(160deg, ${riskColor}12 0%, rgba(6,11,20,0.6) 100%)`,
                        border: `1px solid ${riskColor}35`,
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: 2, background: `linear-gradient(90deg, transparent, ${riskColor}cc, transparent)`, borderRadius: 2 }} />
                      <div style={{ fontSize: '1.8rem', marginBottom: 14 }}>📊</div>
                      <div style={{
                        fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900,
                        color: riskColor, marginBottom: 8, letterSpacing: '-0.02em',
                        textShadow: `0 0 20px ${riskColor}55`,
                      }}>
                        {(result.probability * 100).toFixed(1)}%
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, marginBottom: 14 }}>
                        Probability
                      </div>
                      <div style={{
                        background: `${riskColor}14`, border: `1px solid ${riskColor}30`,
                        borderRadius: 20, padding: '5px 16px',
                        fontSize: '0.78rem', color: riskColor, fontWeight: 600, display: 'inline-block',
                      }}>
                        10-year CHD probability
                      </div>
                      <div style={{ marginTop: 14, fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        Estimated likelihood of developing coronary heart disease within the next 10 years based on your clinical profile.
                      </div>
                    </motion.div>

                    {/* Card 3 — Risk Tier */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                      style={{
                        position: 'relative', overflow: 'hidden',
                        borderRadius: 16, padding: '30px 24px 26px',
                        background: `linear-gradient(160deg, ${riskColor}12 0%, rgba(6,11,20,0.6) 100%)`,
                        border: `1px solid ${riskColor}35`,
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: 2, background: `linear-gradient(90deg, transparent, ${riskColor}cc, transparent)`, borderRadius: 2 }} />
                      <div style={{ fontSize: '1.8rem', marginBottom: 14 }}>🎯</div>
                      <div style={{
                        fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900,
                        color: riskColor, marginBottom: 8, letterSpacing: '-0.02em',
                        textShadow: `0 0 20px ${riskColor}55`,
                      }}>
                        {result.risk_level}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, marginBottom: 14 }}>
                        Risk Tier
                      </div>
                      {/* Tier dot bar */}
                      <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginBottom: 6 }}>
                        {TIER_LIST.map((tier, i) => {
                          const active = i === tierIndex
                          return (
                            <div key={i} title={tier} style={{
                              width: active ? 28 : 12,
                              height: 6,
                              borderRadius: 3,
                              background: active ? TIER_COLORS[i] : 'rgba(255,255,255,0.1)',
                              transition: 'width 0.4s ease',
                              boxShadow: active ? `0 0 8px ${TIER_COLORS[i]}` : 'none',
                            }} />
                          )
                        })}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                        Tier {tierIndex + 1} of 4
                      </div>
                      <div style={{ marginTop: 4, fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        Risk is classified across 4 tiers from Low to Very High based on predicted CHD probability.
                      </div>
                    </motion.div>

                  </div>

                  {/* ── AI Recommendations ── */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                    style={{
                      background: 'rgba(0,102,255,0.04)',
                      border: '1px solid rgba(0,212,255,0.12)',
                      borderRadius: 16,
                      padding: '32px 36px',
                    }}
                  >
                    <h4 style={{
                      fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 22,
                      color: 'var(--accent-cyan)', fontSize: '0.95rem',
                      textTransform: 'uppercase', letterSpacing: '0.1em',
                      display: 'flex', alignItems: 'center', gap: 10,
                    }}>
                      🩺 AI Health Recommendations
                    </h4>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {result.recommendations.map((r, i) => (
                        <li key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', fontSize: '0.93rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: 24, height: 24, borderRadius: '50%',
                            background: 'rgba(0,212,255,0.1)',
                            border: '1px solid rgba(0,212,255,0.22)',
                            color: 'var(--accent-cyan)',
                            fontSize: '0.72rem', fontWeight: 700, flexShrink: 0, marginTop: 2,
                          }}>{i + 1}</span>
                          {r}
                        </li>
                      ))}
                    </ul>
                  </motion.div>

                  {/* Disclaimer */}
                  <p style={{ textAlign: 'center', marginTop: 28, fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                    ⚠️ AI-powered assessment for academic use only. Consult a licensed physician for medical decisions.
                  </p>

                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}