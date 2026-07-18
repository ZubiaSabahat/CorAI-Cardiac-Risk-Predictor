import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const fadeUp = (delay=0) => ({
  initial:{opacity:0,y:24},
  whileInView:{opacity:1,y:0,transition:{duration:0.55,delay,ease:'easeOut'}},
  viewport:{once:true}
})

const guides = [
  {
    id:'age',
    icon:'🎂',
    label:'Age',
    range:'20 – 90 years',
    color:'#00d4ff',
    simple:'How old are you?',
    detail:'Your age in complete years. Heart risk goes up as you get older, especially after 45 for men and 55 for women.',
    example:'If you were born in 1990, enter 34.',
    tip:'You cannot change your age, but you can control many other risk factors.',
  },
  {
    id:'gender',
    icon:'👤',
    label:'Gender',
    range:'Male / Female',
    color:'#a78bfa',
    simple:'Select Male or Female.',
    detail:'Gender plays a role in heart risk. Men tend to face higher heart risk at younger ages. For women, risk increases more after the age of 55.',
    example:'Select the option that applies to you.',
    tip:'This is used purely for medical risk calculation based on the Framingham Heart Study data.',
  },
  {
    id:'education',
    icon:'🎓',
    label:'Education Level',
    range:'4 levels',
    color:'#00e5a0',
    simple:'What is the highest level of education you have completed?',
    detail:'Education level is used as a general indicator of lifestyle habits, diet, and healthcare access. This is about what you have already finished, not what you are currently studying.',
    example:'If you are a university student who has not graduated yet, select "Some College". If you finished your degree, select "College Degree".',
    tip:'Higher education tends to link with lower heart risk due to better lifestyle awareness.',
    options:[
      {v:'1', l:'Some High School', desc:'Did not complete high school'},
      {v:'2', l:'High School / GED', desc:'Completed high school or equivalent'},
      {v:'3', l:'Some College', desc:'Currently in college or attended but did not graduate'},
      {v:'4', l:'College Degree', desc:'Completed a bachelor\'s degree or higher'},
    ]
  },
  {
    id:'smoker',
    icon:'🚬',
    label:'Current Smoker',
    range:'Yes / No',
    color:'#ff7043',
    simple:'Do you smoke cigarettes regularly right now?',
    detail:'Smoking is one of the biggest risk factors for heart disease. It damages blood vessels and reduces oxygen flow to the heart.',
    example:'If you quit smoking 2 years ago, select NO. If you smoke occasionally, select YES.',
    tip:'Even 1 to 5 cigarettes per day increases your heart risk noticeably.',
  },
  {
    id:'cigs',
    icon:'🔢',
    label:'Cigarettes Per Day',
    range:'0 – 60',
    color:'#ff7043',
    simple:'On average, how many cigarettes do you smoke each day?',
    detail:'This only appears if you selected YES for Current Smoker. It helps calculate how much smoking is affecting your heart health.',
    example:'Half a pack = 10 cigarettes. One full pack = 20. Two packs = 40.',
    tip:'If you smoke less than 1 cigarette per day, just enter 1.',
  },
  {
    id:'bmi',
    icon:'⚖️',
    label:'BMI',
    range:'15 – 55 kg/m²',
    color:'#ffb300',
    simple:'BMI is a number that shows if your weight is healthy for your height.',
    detail:'BMI is calculated as weight (kg) divided by height (m) squared. A higher BMI means more body fat, which increases the chance of high blood pressure, diabetes, and heart problems.',
    example:'Weight 70 kg, Height 1.70 m → BMI = 70 ÷ (1.70 × 1.70) = 24.2',
    tip:'You can search "BMI calculator" on Google to find yours quickly.',
    table:[
      {range:'Below 18.5', label:'Underweight'},
      {range:'18.5 – 24.9', label:'Normal weight'},
      {range:'25.0 – 29.9', label:'Overweight'},
      {range:'30.0 and above', label:'Obese'},
    ]
  },
  {
    id:'cholesterol',
    icon:'🧪',
    label:'Total Cholesterol',
    range:'100 – 400 mg/dL',
    color:'#ffb300',
    simple:'The total amount of cholesterol found in your blood, from a blood test.',
    detail:'Cholesterol is a fatty substance in your blood. Too much of it blocks your arteries over time, which can lead to a heart attack. You can find this value on any standard blood test report.',
    example:'If your blood report shows "Total Cholesterol: 195 mg/dL", enter 195.',
    tip:'If you have never had a blood test, use the default value of 220 or visit a clinic.',
    table:[
      {range:'Below 200', label:'Healthy'},
      {range:'200 – 239', label:'Borderline High'},
      {range:'240 and above', label:'High — increased risk'},
    ]
  },
  {
    id:'sysbp',
    icon:'💓',
    label:'Systolic Blood Pressure',
    range:'80 – 220 mmHg',
    color:'#ff3366',
    simple:'The top number in your blood pressure reading. For example, in 120/80, the systolic is 120.',
    detail:'This measures how hard your heart pushes blood when it beats. A high number puts extra strain on your heart and arteries over time.',
    example:'If your BP reading is 135/85, enter 135 here.',
    tip:'This is one of the strongest heart risk indicators in the model.',
    table:[
      {range:'Below 120', label:'Normal'},
      {range:'120 – 129', label:'Slightly Elevated'},
      {range:'130 – 139', label:'High (Stage 1)'},
      {range:'140 and above', label:'High (Stage 2) — see a doctor'},
    ]
  },
  {
    id:'diabp',
    icon:'💗',
    label:'Diastolic Blood Pressure',
    range:'50 – 140 mmHg',
    color:'#ff3366',
    simple:'The bottom number in your blood pressure reading. For example, in 120/80, the diastolic is 80.',
    detail:'This measures the pressure in your arteries between heartbeats. The model uses both numbers together to calculate a heart health indicator called pulse pressure.',
    example:'If your BP reading is 135/85, enter 85 here.',
    tip:'A normal diastolic is below 80. Above 90 is considered high.',
  },
  {
    id:'heartrate',
    icon:'❤️',
    label:'Heart Rate',
    range:'40 – 150 bpm',
    color:'#ff3366',
    simple:'How many times your heart beats per minute while you are at rest.',
    detail:'A lower resting heart rate usually means your heart is in better shape. A consistently high heart rate (above 100) is linked to higher cardiac risk.',
    example:'Count your pulse for 15 seconds and multiply by 4. If you count 18 beats, that is 72 bpm.',
    tip:'Athletes often have heart rates of 40 to 60 bpm, which is completely normal.',
    table:[
      {range:'40 – 60 bpm', label:'Excellent'},
      {range:'60 – 100 bpm', label:'Normal'},
      {range:'Above 100 bpm', label:'High — consider seeing a doctor'},
    ]
  },
  {
    id:'glucose',
    icon:'🍬',
    label:'Blood Glucose',
    range:'50 – 400 mg/dL',
    color:'#00e5a0',
    simple:'The amount of sugar in your blood, measured from a fasting blood test.',
    detail:'High blood sugar levels are linked to diabetes, which significantly raises heart risk. Even slightly high levels (pre-diabetes) matter for this calculation.',
    example:'If your blood report says "Fasting Glucose: 98 mg/dL", enter 98.',
    tip:'Fasting means no food for 8 hours before the test. If you have no test result, use the default value of 90.',
    table:[
      {range:'Below 100', label:'Normal'},
      {range:'100 – 125', label:'Pre-diabetic'},
      {range:'126 and above', label:'Diabetic range'},
    ]
  },
  {
    id:'bpmeds',
    icon:'💊',
    label:'BP Medication',
    range:'Yes / No',
    color:'#00d4ff',
    simple:'Are you currently taking medicine prescribed by a doctor to lower your blood pressure?',
    detail:'If you are on blood pressure medication, it means you have been diagnosed with high blood pressure. Even if your BP is controlled now, it still affects your overall heart risk.',
    example:'If you take amlodipine, lisinopril, or any blood pressure pill → select YES.',
    tip:'Do not count vitamins or general supplements. Only prescribed BP medicine counts.',
  },
  {
    id:'stroke',
    icon:'🧠',
    label:'Previous Stroke',
    range:'Yes / No',
    color:'#ff7043',
    simple:'Have you ever had a stroke before?',
    detail:'A past stroke means your cardiovascular system has already been seriously affected. This is one of the highest-weight factors in the model.',
    example:'If a doctor told you that you had a stroke or mini-stroke (TIA) → select YES.',
    tip:'If you are not sure, check your medical records or ask your doctor.',
  },
  {
    id:'hyp',
    icon:'🩺',
    label:'Hypertension Diagnosed',
    range:'Yes / No',
    color:'#ff3366',
    simple:'Has a doctor ever told you that you have high blood pressure (hypertension)?',
    detail:'This is different from having one high reading. It means your blood pressure is consistently high and you have been officially diagnosed.',
    example:'If your doctor said "you have high blood pressure" → select YES. If you only had one high reading once → select NO.',
    tip:'Many people have high blood pressure without knowing it. It is known as the silent killer.',
  },
  {
    id:'diabetes',
    icon:'💉',
    label:'Diabetes Diagnosed',
    range:'Yes / No',
    color:'#ffb300',
    simple:'Has a doctor diagnosed you with diabetes (Type 1 or Type 2)?',
    detail:'Diabetes damages blood vessels and nerves over time. People with diabetes are significantly more likely to develop heart disease.',
    example:'Diagnosed with Type 2 diabetes → select YES. Pre-diabetic or borderline → select NO.',
    tip:'Even well-managed diabetes with medication still raises your heart risk baseline.',
  },
]

function AccordionItem({ item, isOpen, onClick }) {
  return (
    <motion.div
      className="glass-card"
      style={{marginBottom:12,overflow:'hidden',borderColor: isOpen ? `${item.color}44` : 'var(--border)',transition:'border-color 0.3s'}}
    >
      <button
        onClick={onClick}
        style={{
          width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'20px 24px', background:'transparent', border:'none', cursor:'pointer',
          textAlign:'left', gap:16,
        }}
      >
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <span style={{fontSize:'1.5rem'}}>{item.icon}</span>
          <div>
            <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'1rem',color:'var(--text-primary)'}}>{item.label}</div>
            <div style={{fontSize:'0.8rem',color:'var(--text-muted)',marginTop:2}}>Range: {item.range}</div>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12,flexShrink:0}}>
          <span style={{fontSize:'0.82rem',color:item.color,fontWeight:600,background:`${item.color}15`,border:`1px solid ${item.color}33`,borderRadius:20,padding:'3px 12px'}}>{item.range}</span>
          <span style={{color:'var(--text-muted)',fontSize:'1.2rem',transition:'transform 0.3s',display:'inline-block',transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)'}}>+</span>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
            transition={{duration:0.3,ease:'easeInOut'}}
            style={{overflow:'hidden'}}
          >
            <div style={{padding:'0 24px 24px'}}>
              <div style={{borderTop:'1px solid var(--border)',paddingTop:20,display:'flex',flexDirection:'column',gap:16}}>

                {/* Simple explanation */}
                <div style={{background:`${item.color}0d`,border:`1px solid ${item.color}22`,borderRadius:10,padding:'14px 18px'}}>
                  <p style={{fontSize:'0.92rem',color:'var(--text-primary)',fontWeight:500,lineHeight:1.6}}>💬 {item.simple}</p>
                </div>

                {/* Detail */}
                <p style={{fontSize:'0.9rem',color:'var(--text-secondary)',lineHeight:1.7}}>{item.detail}</p>

                {/* Options table if exists */}
                {item.options && (
                  <div>
                    <p style={{fontSize:'0.78rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:10,fontWeight:600}}>Options explained:</p>
                    <div style={{display:'flex',flexDirection:'column',gap:6}}>
                      {item.options.map((o,i)=>(
                        <div key={i} style={{display:'flex',gap:12,alignItems:'flex-start',fontSize:'0.88rem'}}>
                          <span style={{color:item.color,fontWeight:700,minWidth:20}}>{o.v}.</span>
                          <span><strong style={{color:'var(--text-primary)'}}>{o.l}</strong> — <span style={{color:'var(--text-secondary)'}}>{o.desc}</span></span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reference table if exists */}
                {item.table && (
                  <div>
                    <p style={{fontSize:'0.78rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:10,fontWeight:600}}>Reference ranges:</p>
                    <table style={{width:'100%',borderCollapse:'collapse',fontSize:'0.85rem'}}>
                      <tbody>
                        {item.table.map((row,i)=>(
                          <tr key={i} style={{borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
                            <td style={{padding:'8px 12px',color:item.color,fontWeight:600}}>{row.range}</td>
                            <td style={{padding:'8px 12px',color:'var(--text-secondary)'}}>{row.label}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Example */}
                <div style={{background:'rgba(255,255,255,0.03)',borderRadius:8,padding:'12px 16px',borderLeft:`3px solid ${item.color}`}}>
                  <p style={{fontSize:'0.78rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6,fontWeight:600}}>Example</p>
                  <p style={{fontSize:'0.88rem',color:'var(--text-secondary)',lineHeight:1.6}}>{item.example}</p>
                </div>

                {/* Tip */}
                <div style={{display:'flex',gap:10,alignItems:'flex-start'}}>
                  <span style={{fontSize:'1rem',flexShrink:0}}>💡</span>
                  <p style={{fontSize:'0.85rem',color:'var(--text-secondary)',lineHeight:1.6,fontStyle:'italic'}}>{item.tip}</p>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function GuidePage() {
  const [openId, setOpenId] = useState(null)
  const toggle = (id) => setOpenId(prev => prev === id ? null : id)

  return (
    <div style={{paddingTop:100,padding:'100px 24px 80px'}}>
      <div style={{maxWidth:860,margin:'0 auto'}}>

        {/* Header */}
        <motion.div {...fadeUp()} style={{textAlign:'center',marginBottom:56}}>
          <span style={{display:'inline-block',background:'rgba(0,212,255,0.1)',border:'1px solid rgba(0,212,255,0.25)',borderRadius:50,padding:'6px 20px',fontSize:'0.78rem',letterSpacing:'0.12em',textTransform:'uppercase',color:'var(--accent-cyan)',marginBottom:20,fontWeight:600}}>
            📖 Input Reference Guide
          </span>
          <h1 style={{fontFamily:'var(--font-display)',fontSize:'clamp(2rem,5vw,3rem)',fontWeight:800,letterSpacing:'-0.03em',marginBottom:14}}>
            What Does Each <span className="gradient-text">Field Mean?</span>
          </h1>
          <p style={{color:'var(--text-secondary)',fontSize:'1rem',maxWidth:540,margin:'0 auto',lineHeight:1.7}}>
            Not sure what a field means? Click on any item below for a simple explanation, an example, and reference values.
          </p>
        </motion.div>

        {/* Quick tip banner */}
        <motion.div {...fadeUp(0.1)} style={{background:'rgba(0,212,255,0.06)',border:'1px solid rgba(0,212,255,0.18)',borderRadius:'var(--radius)',padding:'16px 24px',marginBottom:36,display:'flex',alignItems:'center',gap:14}}>
          <span style={{fontSize:'1.2rem'}}>ℹ️</span>
          <p style={{fontSize:'0.88rem',color:'var(--text-secondary)',lineHeight:1.6}}>
            <strong style={{color:'var(--accent-cyan)'}}>Tip:</strong> You do not need any medical knowledge to use CorAI. Use your last blood test report for cholesterol, glucose, and blood pressure values. Everything else can be filled using the slider guides.
          </p>
        </motion.div>

        {/* Accordion list */}
        <motion.div {...fadeUp(0.15)}>
          {guides.map((item) => (
            <AccordionItem
              key={item.id}
              item={item}
              isOpen={openId === item.id}
              onClick={() => toggle(item.id)}
            />
          ))}
        </motion.div>

        {/* Bottom note */}
        <motion.div {...fadeUp(0.1)} style={{textAlign:'center',marginTop:48,padding:'32px',background:'rgba(255,51,102,0.04)',border:'1px solid rgba(255,51,102,0.15)',borderRadius:'var(--radius)'}}>
          <p style={{fontSize:'0.88rem',color:'var(--text-secondary)',lineHeight:1.7}}>
            ⚠️ <strong style={{color:'var(--text-primary)'}}>Medical Disclaimer:</strong> CorAI is an educational tool built on the Framingham Heart Study dataset. It is not a medical device and should not replace professional medical advice. Always consult a licensed doctor for health decisions.
          </p>
        </motion.div>

      </div>
    </div>
  )
}