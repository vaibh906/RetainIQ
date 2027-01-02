import React, {useState} from 'react'
import {ScanLine,RotateCcw,UserRound,CreditCard,Monitor,ChartNoAxesColumn,Info} from 'lucide-react'
import {profiles,prepareCustomer,internetOptions,describe,pct} from './model.js'
import {predict} from './api.js'
import {Select,Heading,Export} from './ui.jsx'

const yesNo=['Yes','No']
const sections=[
  [CreditCard,'Plan & billing',[
    ['tenure','Tenure (months)','number'],['Contract','Contract',['Month-to-month','One year','Two year']],
    ['MonthlyCharges','Monthly charges ($)','number'],['TotalCharges','Total charges ($)','number'],
    ['PaymentMethod','Payment method',['Electronic check','Mailed check','Bank transfer (automatic)','Credit card (automatic)']],
    ['PaperlessBilling','Paperless billing',yesNo]
  ]],
  [Monitor,'Services',[
    ['InternetService','Internet service',['Fiber optic','DSL','No']],['PhoneService','Phone service',yesNo],
    ['MultipleLines','Multiple lines',yesNo],['TechSupport','Tech support',yesNo],['OnlineSecurity','Online security',yesNo],
    ['OnlineBackup','Online backup',yesNo],['DeviceProtection','Device protection',yesNo],
    ['StreamingTV','Streaming TV',yesNo],['StreamingMovies','Streaming movies',yesNo]
  ]],
  [UserRound,'Customer details',[
    ['gender','Gender',['Female','Male']],['SeniorCitizen','Senior citizen',{'0':'No','1':'Yes'}],
    ['Partner','Partner',yesNo],['Dependents','Dependents',yesNo]
  ]]
]
const options = arr => Array.isArray(arr) ? Object.fromEntries(arr.map(val=>[val,val])):arr
function CustomerField({item,form,edit}){
  const [key,title,choices]=item
  const off=key==='MultipleLines' && form.PhoneService==='No' || internetOptions.includes(key) && form.InternetService==='No'
  return <label className="field">{title}
    {choices==='number'?
      <input required value={form[key]} type="number" min="0" step={key==='tenure'?1:.01} max={key==='tenure'?72:9999999}
        onChange={e=>edit(key,e.target.value)}/>:
      <Select label={title} value={off?'none':form[key]} disabled={off}
        options={off?{none:'Not applicable'}:options(choices)} onChange={v=>edit(key,v)}/>}
  </label>
}
function Explanation({result,customer}){
  const [more,expand]=useState(false)
  const list=result.top_factors, high=result.prediction==='Yes'
  const width=list?Math.max(.001,...list.map(f=>Math.abs(f.impact))):1
  const rows=[['Prediction','Probability (%)'],[result.prediction,result.churn_probability],[],['Feature','Impact (log-odds)'],...(list||[]).map(f=>[f.feature,f.impact])]
  return <>
    <div className={'risk '+(high?'high':'low')}><div className="panelhead"><h2>Churn probability</h2><span className="tag">{high?'Likely to leave':'Likely to stay'}</span></div>
      <strong>{pct(result.churn_probability)}</strong>
      <div className="meter"><i style={{width:result.churn_probability+'%'}}/><b/></div>
      <div className="scale"><span>0%</span><span>50% threshold</span><span>100%</span></div>
    </div>
    {list ? <div className="explanation"><h2>What influenced this score?</h2>
      <div className="chartkey factorskey"><span><i/>Lowers risk</span><span><i/>Raises risk</span></div>
      {list.slice(0,more?10:5).map(f=>
        <div key={f.feature} className="factor">
          <div><span>{describe(f.feature,customer)}</span><b>{f.impact>0?'+':''}{f.impact.toFixed(3)}</b></div>
          <div className="diverge"><i style={{[f.impact<0?'right':'left']:'50%',width:Math.abs(f.impact)*49/width+'%',background:f.impact<0?'var(--mint)':'var(--coral)'}}/></div>
        </div>)}
      {list.length>5 && <button className="plain link" onClick={()=>expand(!more)}>{more?'Show fewer factors':'Show all '+list.length+' factors'}</button>}
      <p className="caption">SHAP values show changes in log-odds relative to a reference group. They explain the model’s score, not the cause of churn.</p>
    </div>:<p className="explanation">The prediction succeeded, but FastAPI could not explain it. Check /explain and run the prediction again.</p>}
    <div className="resultfoot"><Export name="prediction" rows={rows}/></div>
  </>
}
export default function Predict({live}){
  const [preset,choose]=useState('New subscriber')
  const [form,fill]=useState(profiles[preset])
  const [result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
  function change(next){fill(next);setResult(null);setError('')}
  function load(key){choose(key);change(profiles[key])}
  async function submit(e){
    e.preventDefault()
    setBusy(true);setError('');setResult(null)
    try {
      const customer=prepareCustomer(form)
      const data=await predict(customer,live)
      setResult({data,customer})
    } catch(err) {
      setError(err.message+(live?' Check the FastAPI server or select the built-in model in Data & model.':''))
    } finally {
      setBusy(false)
      requestAnimationFrame(()=>{
        const box=document.getElementById('result')
        if(box && (matchMedia('(max-width:920px)').matches || box.getBoundingClientRect().top<0))
          box.scrollIntoView({block:'start',behavior:'auto'})
      })
    }
  }
  return <>
    <Heading title="Churn predictor" description="Choose an example or enter a customer’s details to estimate churn risk.">
      <Select label="Sample customer profile" value={preset} options={options(Object.keys(profiles))} disabled={busy} onChange={load}/>
      <button className="btn" disabled={busy} onClick={()=>load(preset)}><RotateCcw size={16}/>Reset</button>
    </Heading>
    <div className="predict-layout">
      <form onSubmit={submit} className="panel form">
        <div className="panelhead"><h2>Customer profile</h2><button disabled={busy} className="btn primary"><ScanLine size={17}/>{busy?'Calculating…':'Predict churn'}</button></div>
        {sections.map(([Icon,title,fields])=><fieldset key={title} disabled={busy}>
          <legend><Icon size={17}/>{title}</legend>
          <div className="fields">{fields.map(item=><CustomerField key={item[0]} item={item} form={form} edit={(k,v)=>change({...form,[k]:v})}/>)}</div>
        </fieldset>)}
        <button disabled={busy} className="btn primary full"><ScanLine size={18}/>{busy?'Calculating…':'Predict churn'}</button>
      </form>
      <aside id="result" className="panel result" aria-live="polite">
        {result ? <Explanation result={result.data} customer={result.customer}/>:
          <div className="empty"><span className="ico"><ChartNoAxesColumn size={27}/></span><h2>{busy?'Calculating risk…':error?'Prediction unavailable':'Prediction results'}</h2>
            <p>{error || (busy?'Getting a prediction and its strongest factors.':'Select Predict churn to see this customer’s estimated risk and the factors that influence it.')}</p>
            <span className="caption"><Info size={15}/>{live?'FastAPI model':'Built-in model'} · Tuned logistic regression</span>
          </div>}
      </aside>
    </div>
  </>
}
