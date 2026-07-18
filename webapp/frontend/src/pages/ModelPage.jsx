import React from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer, Cell,
} from 'recharts'

const fadeUp = (delay=0) => ({
  initial:{opacity:0,y:24},
  whileInView:{opacity:1,y:0,transition:{duration:0.55,delay,ease:'easeOut'}},
  viewport:{once:true}
})

// ✅ Exact values from final.ipynb notebook
const models = [
  { name:'Random Forest',     shortName:'RF',  accuracy:67.5, precision:24.2, recall:68.0, roc_auc:72.4, cv_auc:85.4, threshold:'0.458', color:'#00d4ff' },
  { name:'AdaBoost',          shortName:'AB',  accuracy:69.4, precision:25.3, recall:67.0, roc_auc:72.2, cv_auc:75.3, threshold:'0.542', color:'#a78bfa' },
  { name:'Voting Classifier', shortName:'VC',  accuracy:70.3, precision:25.5, recall:64.9, roc_auc:71.9, cv_auc:88.9, threshold:'0.456', color:'#00e5a0' },
  { name:'Gradient Boosting', shortName:'GB',  accuracy:69.9, precision:24.6, recall:61.9, roc_auc:68.9, cv_auc:92.5, threshold:'0.361', color:'#ffb300' },
]

const barData = models.map(m => ({
  name: m.name,
  Accuracy:  m.accuracy,
  Recall:    m.recall,
  'ROC-AUC': m.roc_auc,
  Precision: m.precision,
}))

const TOOLTIP_STYLE = {
  background:'rgba(6,11,20,0.95)',
  border:'1px solid rgba(0,212,255,0.2)',
  borderRadius:10,
  color:'#e8f0fe',
  fontFamily:'Space Grotesk,sans-serif',
  fontSize:'0.85rem',
}

// ✅ All 4 confusion matrices — exact numbers from your screenshot
const confusionMatrices = [
  {
    name: 'Random Forest',
    recall: '68%', auc: '72.4%',
    color: '#00d4ff',
    tn: 429, fp: 207,
    fn: 31,  tp: 66,
    deployed: true,
  },
  {
    name: 'Gradient Boosting',
    recall: '62%', auc: '69.0%',
    color: '#ffb300',
    tn: 452, fp: 184,
    fn: 37,  tp: 60,
    deployed: false,
  },
  {
    name: 'AdaBoost',
    recall: '67%', auc: '72.2%',
    color: '#a78bfa',
    tn: 444, fp: 192,
    fn: 32,  tp: 65,
    deployed: false,
  },
  {
    name: 'Voting Classifier',
    recall: '65%', auc: '71.9%',
    color: '#00e5a0',
    tn: 452, fp: 184,
    fn: 34,  tp: 63,
    deployed: false,
  },
]

const pipeline_steps = [
  {
    step:'01', title:'Data Collection',
    icon:'📂',
    desc:'4,240 patient records from the Framingham Heart Study. 15 raw features: age, gender, smoking, blood pressure, cholesterol, glucose, BMI, and medical history.',
  },
  {
    step:'02', title:'Missing Value Imputation',
    icon:'🔧',
    desc:'Some patient records had missing values. KNN Imputer fills them using values from the 5 most similar patients — so no data is thrown away.',
  },
  {
    step:'03', title:'Feature Engineering',
    icon:'⚙️',
    desc:'Two new features created from existing data:\n• Pulse Pressure = Systolic BP − Diastolic BP\n• Smoking Intensity = Smoker × Cigarettes per Day',
  },
  {
    step:'04', title:'IQR Outlier Removal',
    icon:'🧹',
    desc:'Extreme values that could confuse the model are removed using the Interquartile Range method. Only clean, realistic data is kept for training.',
  },
  {
    step:'05', title:'SMOTE Balancing',
    icon:'⚖️',
    desc:'The dataset had 85% healthy vs 15% CHD patients. SMOTE creates synthetic CHD samples so the model learns both classes equally well.',
  },
  {
    step:'06', title:'Train / Test Split',
    icon:'✂️',
    desc:'Data split 80% for training and 20% for testing (n=733 test patients). The test set was never seen by the model during training.',
  },
  {
    step:'07', title:'Model Training',
    icon:'🤖',
    desc:'Four ensemble models trained: Random Forest, AdaBoost, Voting Classifier, Gradient Boosting — all on the SMOTE-balanced training data.',
  },
  {
    step:'08', title:'Threshold Optimization',
    icon:'🎯',
    desc:"Youden's J statistic finds the best probability cutoff per model. Random Forest threshold = 0.458 — tuned to catch more CHD patients (high recall).",
  },
  {
    step:'09', title:'Best Model Deployment',
    icon:'🚀',
    desc:'Random Forest selected as best by ROC-AUC (72.4%) and Recall (68%). Saved with scaler and imputer for real-time predictions in this web app.',
  },
]

const raw_features = [
  { name:'male',            label:'Gender',             desc:'1 = Male, 0 = Female' },
  { name:'age',             label:'Age',                desc:'Patient age in years (32–70)' },
  { name:'education',       label:'Education',          desc:'1=Some High School, 2=HS/GED, 3=Some College, 4=College Degree' },
  { name:'currentSmoker',   label:'Current Smoker',     desc:'1 = Yes, 0 = No' },
  { name:'cigsPerDay',      label:'Cigarettes / Day',   desc:'Number of cigarettes smoked per day' },
  { name:'BPMeds',          label:'BP Medication',      desc:'Currently on blood pressure medication (1=Yes)' },
  { name:'prevalentStroke', label:'Previous Stroke',    desc:'History of stroke (1=Yes)' },
  { name:'prevalentHyp',    label:'Hypertension',       desc:'Diagnosed hypertension (1=Yes)' },
  { name:'diabetes',        label:'Diabetes',           desc:'Diagnosed diabetes (1=Yes)' },
  { name:'totChol',         label:'Total Cholesterol',  desc:'Total cholesterol in mg/dL' },
  { name:'sysBP',           label:'Systolic BP',        desc:'Systolic blood pressure in mmHg' },
  { name:'diaBP',           label:'Diastolic BP',       desc:'Diastolic blood pressure in mmHg' },
  { name:'BMI',             label:'BMI',                desc:'Body Mass Index (kg/m²)' },
  { name:'heartRate',       label:'Heart Rate',         desc:'Resting heart rate in BPM' },
  { name:'glucose',         label:'Blood Glucose',      desc:'Fasting blood glucose in mg/dL' },
]

const engineered_features = [
  { name:'pulse_pressure',    label:'Pulse Pressure',      desc:'sysBP − diaBP — indicator of arterial stiffness' },
  { name:'smoking_intensity', label:'Smoking Intensity',   desc:'currentSmoker × cigsPerDay — combined smoking load' },
]

// ── Confusion Matrix mini component ──
function ConfusionMatrix({ data }) {
  const total = data.tn + data.fp + data.fn + data.tp
  const cells = [
    { label:'TN', value:data.tn, bg:'rgba(0,212,255,0.18)', hint:'Correctly said No CHD' },
    { label:'FP', value:data.fp, bg:'rgba(255,80,80,0.13)',  hint:'Said Has CHD but wrong' },
    { label:'FN', value:data.fn, bg:'rgba(255,150,0,0.13)',  hint:'Missed a real CHD case' },
    { label:'TP', value:data.tp, bg:'rgba(0,229,160,0.18)', hint:'Correctly caught CHD' },
  ]
  return (
    <motion.div {...fadeUp(0.08)} className="glass-card" style={{
      padding:'24px',
      borderColor: data.deployed ? 'rgba(0,212,255,0.35)' : 'rgba(255,255,255,0.06)',
      position:'relative', overflow:'hidden',
    }}>
      {/* top color bar */}
      <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:data.color,borderRadius:'16px 16px 0 0'}}/>

      {/* deployed badge */}
      {data.deployed && (
        <div style={{
          position:'absolute',top:12,right:12,
          background:'rgba(0,212,255,0.15)',
          border:'1px solid rgba(0,212,255,0.3)',
          borderRadius:20,padding:'2px 10px',
          fontSize:'0.68rem',color:'var(--accent-cyan)',fontWeight:600,
        }}>DEPLOYED</div>
      )}

      {/* title */}
      <div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1rem',color:data.color,marginBottom:2}}>{data.name}</div>
      <div style={{fontSize:'0.75rem',color:'var(--text-muted)',marginBottom:16}}>
        Recall={data.recall} | AUC={data.auc} | n={total}
      </div>

      {/* axis labels */}
      <div style={{display:'grid',gridTemplateColumns:'auto 1fr 1fr',gap:4,alignItems:'center'}}>

        {/* top-left corner empty */}
        <div/>
        <div style={{textAlign:'center',fontSize:'0.68rem',color:'var(--text-muted)',paddingBottom:4}}>Pred: No CHD</div>
        <div style={{textAlign:'center',fontSize:'0.68rem',color:'var(--text-muted)',paddingBottom:4}}>Pred: Has CHD</div>

        {/* row 1: True No CHD */}
        <div style={{fontSize:'0.68rem',color:'var(--text-muted)',writingMode:'horizontal-tb',paddingRight:6,textAlign:'right'}}>True:<br/>No CHD</div>
        <div title={cells[0].hint} style={{background:cells[0].bg,borderRadius:8,padding:'14px 8px',textAlign:'center',fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.3rem',color:'var(--text-primary)',cursor:'default'}}>
          {cells[0].value}
          <div style={{fontSize:'0.6rem',color:'var(--text-muted)',fontWeight:400,marginTop:2}}>{cells[0].label}</div>
        </div>
        <div title={cells[1].hint} style={{background:cells[1].bg,borderRadius:8,padding:'14px 8px',textAlign:'center',fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.3rem',color:'var(--text-primary)',cursor:'default'}}>
          {cells[1].value}
          <div style={{fontSize:'0.6rem',color:'var(--text-muted)',fontWeight:400,marginTop:2}}>{cells[1].label}</div>
        </div>

        {/* row 2: True Has CHD */}
        <div style={{fontSize:'0.68rem',color:'var(--text-muted)',writingMode:'horizontal-tb',paddingRight:6,textAlign:'right'}}>True:<br/>Has CHD</div>
        <div title={cells[2].hint} style={{background:cells[2].bg,borderRadius:8,padding:'14px 8px',textAlign:'center',fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.3rem',color:'var(--text-primary)',cursor:'default'}}>
          {cells[2].value}
          <div style={{fontSize:'0.6rem',color:'var(--text-muted)',fontWeight:400,marginTop:2}}>{cells[2].label}</div>
        </div>
        <div title={cells[3].hint} style={{background:cells[3].bg,borderRadius:8,padding:'14px 8px',textAlign:'center',fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.3rem',color:'var(--text-primary)',cursor:'default'}}>
          {cells[3].value}
          <div style={{fontSize:'0.6rem',color:'var(--text-muted)',fontWeight:400,marginTop:2}}>{cells[3].label}</div>
        </div>
      </div>

      {/* legend */}
      <div style={{marginTop:14,display:'flex',flexWrap:'wrap',gap:'6px 14px'}}>
        {cells.map(c=>(
          <div key={c.label} style={{fontSize:'0.7rem',color:'var(--text-muted)'}}>
            <span style={{fontWeight:700,color:'var(--text-secondary)'}}>{c.label}</span> = {c.hint}
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export default function ModelPage() {
  return (
    <div style={{padding:'100px 24px 80px'}}>
      <div style={{maxWidth:1100,margin:'0 auto'}}>

        {/* ── Header ── */}
        <motion.div {...fadeUp()} style={{textAlign:'center',marginBottom:64}}>
          <h1 style={{fontFamily:'var(--font-display)',fontSize:'clamp(2rem,5vw,3.2rem)',fontWeight:800,letterSpacing:'-0.03em',marginBottom:12}}>
            Model <span className="gradient-text">Intelligence</span>
          </h1>
          <p style={{color:'var(--text-secondary)',fontSize:'1rem',maxWidth:520,margin:'0 auto'}}>
            Comparison of all 4 trained ensemble classifiers on the Framingham validation set (n=733 patients).
          </p>
        </motion.div>

        {/* ── Best model banner ── */}
        <motion.div {...fadeUp(0.1)} className="glass-card" style={{padding:'32px 40px',marginBottom:36,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:20,borderColor:'rgba(0,212,255,0.25)'}}>
          <div>
            <p style={{fontSize:'0.78rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:6}}>
              ✅ Best Deployed Model — Ranked by ROC-AUC
            </p>
            <h2 style={{fontFamily:'var(--font-display)',fontSize:'1.8rem',fontWeight:800,color:'var(--accent-cyan)',marginBottom:4}}>
              Random Forest Classifier
            </h2>
            <p style={{color:'var(--text-secondary)',fontSize:'0.9rem'}}>
              Threshold: 0.458 · SMOTE-balanced training · 17 features (15 raw + 2 engineered) · CV AUC: 85.4%
            </p>
          </div>
          <div style={{display:'flex',gap:24,flexWrap:'wrap'}}>
            {[
              {label:'Test Accuracy', val:'67.5%'},
              {label:'Recall (CHD)', val:'68.0%'},
              {label:'ROC-AUC',      val:'72.4%'},
              {label:'CV AUC',       val:'85.4%'},
            ].map((m,i)=>(
              <div key={i} style={{textAlign:'center'}}>
                <div style={{fontFamily:'var(--font-display)',fontSize:'1.6rem',fontWeight:800,color:'var(--accent-cyan)'}}>{m.val}</div>
                <div style={{fontSize:'0.72rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.08em',marginTop:2}}>{m.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Model cards ── */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:20,marginBottom:48}}>
          {models.map((m,i)=>(
            <motion.div key={i} {...fadeUp(i*0.07)} className="glass-card" style={{padding:'28px',borderColor:`${m.color}22`,position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:m.color,borderRadius:'16px 16px 0 0'}}/>
              {i===0 && (
                <div style={{position:'absolute',top:12,right:12,background:'rgba(0,212,255,0.15)',border:'1px solid rgba(0,212,255,0.3)',borderRadius:20,padding:'2px 10px',fontSize:'0.68rem',color:'var(--accent-cyan)',fontWeight:600}}>
                  DEPLOYED
                </div>
              )}
              <div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.05rem',marginBottom:4,color:m.color}}>{m.name}</div>
              <div style={{fontSize:'0.72rem',color:'var(--text-muted)',marginBottom:18}}>Threshold: {m.threshold} · CV AUC: {m.cv_auc}%</div>
              {['accuracy','precision','recall','roc_auc'].map(key=>(
                <div key={key} style={{marginBottom:12}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                    <span style={{fontSize:'0.78rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em'}}>
                      {key === 'roc_auc' ? 'ROC-AUC' : key.charAt(0).toUpperCase() + key.slice(1)}
                    </span>
                    <span style={{fontSize:'0.85rem',fontWeight:700,color:'var(--text-primary)'}}>{m[key]}%</span>
                  </div>
                  <div style={{height:4,background:'rgba(255,255,255,0.06)',borderRadius:4}}>
                    <div style={{height:'100%',width:`${m[key]}%`,background:m.color,borderRadius:4,transition:'width 1s ease'}}/>
                  </div>
                </div>
              ))}
            </motion.div>
          ))}
        </div>

        {/* ── Bar Chart — All Models All Metrics ── */}
        <motion.div {...fadeUp(0.1)} className="glass-card" style={{padding:'32px',marginBottom:48}}>
          <h3 style={{fontFamily:'var(--font-display)',fontWeight:700,marginBottom:6,fontSize:'1.1rem',color:'var(--text-primary)'}}>
            📊 All Models — Metric Comparison
          </h3>
          <p style={{fontSize:'0.82rem',color:'var(--text-muted)',marginBottom:28}}>
            Accuracy, Recall, ROC-AUC, and Precision (%) for all 4 models on the test set (n=733)
          </p>
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={barData} barCategoryGap="25%" barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis
                dataKey="name"
                tick={{fill:'#8ba3c7',fontSize:12,fontFamily:'Space Grotesk,sans-serif',fontWeight:600}}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[0,100]}
                tick={{fill:'#8ba3c7',fontSize:11}}
                tickLine={false}
                axisLine={false}
                tickFormatter={v=>`${v}%`}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(v,name)=>[`${v}%`, name]}
                cursor={{fill:'rgba(255,255,255,0.03)'}}
              />
              <Legend
                wrapperStyle={{color:'#8ba3c7',fontSize:13,paddingTop:16}}
              />
              <Bar dataKey="Accuracy"  fill="#4d9fff" radius={[4,4,0,0]} maxBarSize={28}/>
              <Bar dataKey="Recall"    fill="#00d4ff" radius={[4,4,0,0]} maxBarSize={28}/>
              <Bar dataKey="ROC-AUC"   fill="#00e5a0" radius={[4,4,0,0]} maxBarSize={28}/>
              <Bar dataKey="Precision" fill="#a78bfa" radius={[4,4,0,0]} maxBarSize={28}/>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* ── ALL 4 Confusion Matrices ── */}
        <motion.div {...fadeUp(0.1)} style={{marginBottom:48}}>
          <h3 style={{fontFamily:'var(--font-display)',fontWeight:700,marginBottom:6,fontSize:'1.1rem',color:'var(--text-primary)'}}>
            🔲 Confusion Matrices — All 4 Ensemble Models
          </h3>
          <p style={{fontSize:'0.82rem',color:'var(--text-muted)',marginBottom:24}}>
            How many patients each model correctly and incorrectly classified on the test set (n=733).
            <br/>
            <span style={{color:'rgba(0,212,255,0.7)'}}>TN</span> = correctly said No CHD &nbsp;|&nbsp;
            <span style={{color:'rgba(0,229,160,0.8)'}}>TP</span> = correctly caught CHD &nbsp;|&nbsp;
            <span style={{color:'rgba(255,80,80,0.8)'}}>FP</span> = false alarm &nbsp;|&nbsp;
            <span style={{color:'rgba(255,150,0,0.8)'}}>FN</span> = missed CHD (dangerous)
          </p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:20}}>
            {confusionMatrices.map((cm,i)=>(
              <ConfusionMatrix key={i} data={cm}/>
            ))}
          </div>
        </motion.div>

        {/* ── Overfitting table ── */}
        <motion.div {...fadeUp(0.1)} className="glass-card" style={{padding:'32px',marginBottom:48}}>
          <h3 style={{fontFamily:'var(--font-display)',fontWeight:700,marginBottom:6,fontSize:'1.1rem'}}>
            📉 Overfitting Analysis
          </h3>
          <p style={{fontSize:'0.82rem',color:'var(--text-muted)',marginBottom:20}}>
            Difference between Training Accuracy and Test Accuracy. Smaller gap = less overfitting.
          </p>
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse',fontSize:'0.88rem'}}>
              <thead>
                <tr style={{borderBottom:'1px solid var(--border)'}}>
                  {['Model','Train Accuracy','Test Accuracy','Gap','Status'].map(h=>(
                    <th key={h} style={{padding:'10px 16px',textAlign:'left',color:'var(--text-muted)',fontWeight:600,textTransform:'uppercase',fontSize:'0.75rem',letterSpacing:'0.08em'}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  {name:'Random Forest',     train:'77.7%', test:'67.5%', gap:'10.2%', status:'Acceptable', color:'#ffb300'},
                  {name:'AdaBoost',          train:'62.1%', test:'69.4%', gap:'7.4%',  status:'Good',       color:'#00e5a0'},
                  {name:'Voting Classifier', train:'78.5%', test:'70.3%', gap:'8.2%',  status:'Good',       color:'#00e5a0'},
                  {name:'Gradient Boosting', train:'82.6%', test:'69.9%', gap:'12.7%', status:'Acceptable', color:'#ffb300'},
                ].map((r,i)=>(
                  <tr key={i} style={{borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
                    <td style={{padding:'12px 16px',color:'var(--text-primary)',fontWeight:500}}>{r.name}</td>
                    <td style={{padding:'12px 16px',color:'var(--text-secondary)'}}>{r.train}</td>
                    <td style={{padding:'12px 16px',color:'var(--text-secondary)'}}>{r.test}</td>
                    <td style={{padding:'12px 16px',color:'var(--text-secondary)'}}>{r.gap}</td>
                    <td style={{padding:'12px 16px'}}><span style={{color:r.color,fontWeight:600}}>● {r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* ── ML Pipeline ── */}
        <motion.div {...fadeUp(0.1)} style={{marginBottom:48}}>
          <h2 style={{fontFamily:'var(--font-display)',fontSize:'1.8rem',fontWeight:800,letterSpacing:'-0.02em',marginBottom:8,textAlign:'center'}}>
            ML <span className="gradient-text">Pipeline</span>
          </h2>
          <p style={{textAlign:'center',color:'var(--text-muted)',fontSize:'0.88rem',marginBottom:36}}>
            Step-by-step flow from raw data to live prediction
          </p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:20}}>
            {pipeline_steps.map((s,i)=>(
              <motion.div key={i} {...fadeUp(i*0.06)} className="glass-card" style={{padding:'28px',display:'flex',gap:18,alignItems:'flex-start'}}>
                <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6,flexShrink:0}}>
                  <div style={{fontSize:'1.4rem'}}>{s.icon}</div>
                  <div style={{fontFamily:'var(--font-display)',fontSize:'0.75rem',fontWeight:800,color:'rgba(0,212,255,0.4)',letterSpacing:'0.05em'}}>{s.step}</div>
                </div>
                <div>
                  <h4 style={{fontFamily:'var(--font-display)',fontWeight:700,marginBottom:8,fontSize:'0.98rem',color:'var(--text-primary)'}}>{s.title}</h4>
                  <p style={{fontSize:'0.85rem',color:'var(--text-secondary)',lineHeight:1.65,whiteSpace:'pre-line'}}>{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Features box ── */}
        <motion.div {...fadeUp(0.1)} className="glass-card" style={{padding:'32px 40px',borderColor:'rgba(0,212,255,0.15)'}}>
          <h3 style={{fontFamily:'var(--font-display)',fontWeight:700,marginBottom:4,fontSize:'1.1rem'}}>
            📋 Input Features Used by the Model
          </h3>
          <p style={{fontSize:'0.82rem',color:'var(--text-muted)',marginBottom:24}}>
            15 raw clinical features entered by the user + 2 features automatically calculated by the pipeline = 17 total
          </p>

          <p style={{fontSize:'0.78rem',fontWeight:700,color:'var(--text-secondary)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:12}}>
            Raw Features (entered by user)
          </p>
          <div style={{display:'flex',flexWrap:'wrap',gap:10,marginBottom:28}}>
            {raw_features.map((f,i)=>(
              <div key={i} title={f.desc} style={{
                background:'rgba(255,255,255,0.04)',
                border:'1px solid var(--border)',
                borderRadius:50,
                padding:'5px 16px',
                fontSize:'0.82rem',
                color:'var(--text-secondary)',
                cursor:'default',
              }}>
                {f.label}
                <span style={{fontSize:'0.7rem',color:'var(--text-muted)',marginLeft:6}}>({f.name})</span>
              </div>
            ))}
          </div>

          <p style={{fontSize:'0.78rem',fontWeight:700,color:'var(--accent-cyan)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:12}}>
            ★ Engineered Features (auto-calculated, not entered by user)
          </p>
          <div style={{display:'flex',flexWrap:'wrap',gap:10,marginBottom:20}}>
            {engineered_features.map((f,i)=>(
              <div key={i} title={f.desc} style={{
                background:'rgba(0,212,255,0.1)',
                border:'1px solid rgba(0,212,255,0.3)',
                borderRadius:50,
                padding:'5px 16px',
                fontSize:'0.82rem',
                color:'var(--accent-cyan)',
                fontWeight:600,
                cursor:'default',
              }}>
                {f.label}
                <span style={{fontSize:'0.7rem',color:'rgba(0,212,255,0.6)',marginLeft:6}}>({f.name})</span>
              </div>
            ))}
          </div>

          <p style={{fontSize:'0.8rem',color:'var(--text-muted)',lineHeight:1.6}}>
            ★ <strong style={{color:'var(--accent-cyan)'}}>pulse_pressure</strong> = sysBP − diaBP &nbsp;|&nbsp;
            ★ <strong style={{color:'var(--accent-cyan)'}}>smoking_intensity</strong> = currentSmoker × cigsPerDay
            <br/>These are created automatically inside the pipeline — the user never enters them directly.
          </p>
        </motion.div>

      </div>
    </div>
  )
}