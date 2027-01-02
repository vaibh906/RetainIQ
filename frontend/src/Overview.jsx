import React, {useState} from 'react'
import {Users,UserCheck,UserMinus,Percent,ScanLine,ArrowUpDown,ChevronDown} from 'lucide-react'
import {groups,categoryLabels,rate,fmt,pct,groupName} from './model.js'
import {Heading,Export,Select,Notice} from './ui.jsx'

const palette=['#069674','#8871e5','#ffac61','#4299d8']
function Wave() {
  return <svg className="wave" viewBox="0 0 200 136" preserveAspectRatio="none" aria-hidden>
    {Array.from({length:27},(_,i)=><path key={i} d={'M-10 '+(155+i*2)+' C 59 '+(170-i*2.6)+' 83 '+(19+i*4.45)+' 140 '+(59+i*2.2)+' S 177 '+(70-i*.78)+' 220 '+(-14+i*4.2)} fill="none" stroke="#69efba" strokeWidth=".85" opacity={.35+i/95}/>)}
  </svg>
}
function Stats({data:a}) {
  const total=a.total_customers
  const items=[
    [Users,'Total customers',fmt(total),'All accounts','dark'],
    [UserCheck,'Retained',fmt(a.retained_customers),pct(a.retained_customers*100/total)+' of customers','green'],
    [UserMinus,'Churned',fmt(a.churned_customers),pct(a.churn_rate)+' of customers','coral'],
    [Percent,'Churn rate',pct(a.churn_rate),'Across all contracts','purple']
  ]
  return <div className="stats">{items.map(([Icon,title,val,detail,color])=>
    <section className={'panel stat '+color} key={title}>
      {color==='dark' && <Wave/>}
      <div className="stathead"><span>{title}</span><span className="ico"><Icon size={19}/></span></div>
      <strong>{val}</strong><p>{detail}</p>
    </section>)}</div>
}

function Tenure({step,setStep,avg}){
  const [focus,setFocus] = useState(null)
  const rows=groups[step], n=rows.length
  const pts=rows.map((r,i)=>[i*600/(n-1),200-rate(r)*200/60])
  // Interpolate between measured buckets while keeping the curve within their bounds.
  const path=pts.reduce((s,[x,y],i)=>{
    if(i===0) return 'M'+x+','+y
    const [a,b]=pts[i-1], dx=(x-a)/3
    const slope=j=>{
      if(j<=0 || j>=n-1) return 0
      const l=pts[j][1]-pts[j-1][1], r=pts[j+1][1]-pts[j][1]
      return l*r<=0 ? 0 : 2*l*r/(l+r)
    }
    return s+' C'+(a+dx)+','+(b+slope(i-1)/3)+' '+(x-dx)+','+(y-slope(i)/3)+' '+x+','+y
  },'')
  const current=rows[focus], pos=i=>i*100/(n-1)+'%'
  return <section className="panel tenure">
    <div className="panelhead">
      <h2>Churn by tenure</h2>
      <Select label="Tenure interval" value={step} options={{3:'3-month groups',6:'6-month groups',12:'12-month groups'}} onChange={val=>{setFocus(null);setStep(val)}}/>
    </div>
    <div className="chartkey"><span><i/>Churn rate</span><span><i/>Overall {pct(avg)}</span></div>
    <div className="chart" onMouseLeave={()=>setFocus(null)}>
      {[60,45,30,15,0].map(t=><div key={t} className="gridline" style={{top:(100-t*100/60)+'%'}}><span>{t}%</span></div>)}
      <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden>
        <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#1ab689" stopOpacity=".28"/><stop offset="1" stopColor="#1ab689" stopOpacity=".015"/></linearGradient></defs>
        <path d={path+' L600,200 L0,200 Z'} fill="url(#fill)"/>
        <path d={path} fill="none" stroke="#059674" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round"/>
      </svg>
      <div className="average" style={{bottom:avg*100/60+'%'}}/>
      {rows.map((r,i)=>{
        const m=(i+1)*Number(step),tick=m%12===0 || i===0
        return <React.Fragment key={i}>
          {tick && <span className={'tick '+(i===0 && m!==12?'firsttick':'')} style={{left:pos(i)}}>{m}m</span>}
          <button type="button" aria-label={r.label+' months, churn '+pct(rate(r))} className={'hit '+(focus===i?'selected':'')}
            onFocus={()=>setFocus(i)} onBlur={()=>setFocus(null)} onMouseEnter={()=>setFocus(i)} onClick={()=>setFocus(i)}
            style={{left:pos(i),width:100/(n-1)+'%'}}>
            {(tick || focus===i || n<13) && <i style={{top:pts[i][1]/2+'%'}}/>}
          </button>
        </React.Fragment>
      })}
      {current && <div className={'charttip '+(focus>n/2?'flip':'')} style={{left:pos(focus),top:Math.max(-6,Math.min(pts[focus][1]/2-17,69))+'%'}}>
        <b>{current.label} months</b><span>{pct(rate(current))} churn</span>
        <small>{fmt(current.churned)} of {fmt(current.count)} left</small>
      </div>}
    </div>
    <div className="axis">Tenure in months</div>
  </section>
}

function Mix({field,setField,total}){
  const [active,pick]=useState(null)
  const rows=groups[field]
  const chosen=rows[active]
  return <section className="panel mix">
    <div className="panelhead">
      <h2>Customer mix</h2>
      <Select label="Customer mix grouping" value={field} options={{Contract:'Contract',InternetService:'Internet',PaymentMethod:'Payment'}} onChange={v=>{setField(v);pick(null)}}/>
    </div>
    <div className="donutbox">
      <svg viewBox="0 0 210 210" aria-label={'Customers by '+categoryLabels[field]} role="img">
        {rows.map((r,i)=>{
          const start=rows.slice(0,i).reduce((x,a)=>x+a.count,0)*100/total
          return <circle key={r.label} cx="105" cy="105" r="86" fill="none" stroke={palette[i]} strokeWidth={i===active?31:26}
            opacity={chosen && i!==active ? .48 : 1} pathLength="100" strokeDasharray={(100*r.count/total-.48)+' 100'} strokeDashoffset={-start-.24}
            transform="rotate(-90 105 105)" onMouseEnter={()=>pick(i)} onMouseLeave={()=>pick(null)}/>
        })}
      </svg>
      <div><strong>{fmt(chosen ? chosen.count : total)}</strong><span>{chosen ? pct(chosen.count*100/total) : 'Customers'}</span></div>
    </div>
    <div className="legend">
    {rows.map((r,i)=><button key={r.label} className="plain legendrow" onFocus={()=>pick(i)} onBlur={()=>pick(null)} onMouseEnter={()=>pick(i)} onMouseLeave={()=>pick(null)} onClick={()=>pick(i)}>
      <i style={{background:palette[i]}}/><span>{groupName(field,r.label).replace(' (automatic)','')}</span><b>{fmt(r.count)}</b><span>{(r.count*100/total).toFixed(1)}%</span>
    </button>)}
    </div>
  </section>
}
function SegmentTable({field,setField,data}){
  const [sort,order]=useState(['rate',-1])
  const isContract=field==='Contract'
  const rows=groups[field].map(row=>({...row,retained:row.count-row.churned,rate:isContract?data.contract_churn[row.label]:rate(row)}))
  const [key,dir]=sort
  rows.sort((a,b)=>dir*(key==='label'?a.label.localeCompare(b.label):a[key]-b[key]))
  return <section className="panel wide">
    <div className="panelhead"><h2>Segment breakdown</h2>
      <Select label="Break down by" value={field} options={categoryLabels} onChange={setField}/></div>
    <div className="tablewrap"><table><thead><tr>
      {Object.entries({label:categoryLabels[field],count:'Customers',retained:'Retained',churned:'Churned',rate:'Churn rate'}).map(([k,v])=>
        <th key={k} aria-sort={k===key?(dir===1?'ascending':'descending'):'none'}><button className="plain sort" onClick={()=>order([k,k===key?-dir:k==='label'?1:-1])}>{v}
          {k===key?<ChevronDown size={15} style={{transform:dir===1?'rotate(180deg)':undefined}}/>:<ArrowUpDown size={13}/>}</button></th>)}
    </tr></thead><tbody>{rows.map(r=><tr key={r.label}>
      <td>{groupName(field,r.label)}</td><td>{fmt(r.count)}</td><td>{fmt(r.retained)}</td><td>{fmt(r.churned)}</td>
      <td><div className="barcell"><span className="rail"><i style={{width:r.rate+'%',background:r.rate>data.churn_rate?'var(--coral)':'var(--mint)'}}/></span>{pct(r.rate)}</div></td>
    </tr>)}</tbody></table></div>
  </section>
}
export default function Overview({state}){
  const [step,setStep]=useState('3'), [mix,setMix]=useState('Contract'),[field,setField]=useState('Contract')
  const a=state.analytics
  const mismatch=state.matches===false
  const csv=[['Group','Segment','Customers','Retained','Churned','Churn rate (%)'],['All','All',a.total_customers,a.retained_customers,a.churned_customers,a.churn_rate]]
  if(!mismatch) for(const key of new Set([field,mix,step])) {
    for (const g of groups[key]) csv.push([categoryLabels[key]||'Tenure (months)',g.label,g.count,g.count-g.churned,g.churned,rate(g).toFixed(2)])
  }
  return <>
    <Heading title="Retention overview" description="Customer retention and churn across your telecom accounts.">
      <Export rows={csv} name="overview"/>
      <a href="#predict" className="btn primary"><ScanLine size={18}/>Predict churn</a>
    </Heading>
    <Stats data={a}/>
    {mismatch?<Notice>FastAPI returned different data. These totals are live. Refresh the grouped CSV snapshot to show the charts.</Notice>:<>
      <div className="charts"><Tenure step={step} setStep={setStep} avg={a.churn_rate}/><Mix total={a.total_customers} field={mix} setField={setMix}/></div>
      <SegmentTable field={field} setField={setField} data={a}/>
    </>}
  </>
}
