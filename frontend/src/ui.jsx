import React, { useEffect, useRef } from 'react'
import { ChevronDown, X, Download, Info, Wifi, Database, Cpu } from 'lucide-react'
import { analytics, recorded, fmt } from './model.js'

export function Select({label, value, options, onChange, ...props}) {
  return <span className="select">
    <select aria-label={label} value={value} onChange={e=>onChange(e.target.value)} {...props}>
      {Object.entries(options).map(([key,val])=><option key={key} value={key}>{val}</option>)}
    </select>
    <ChevronDown size={15} aria-hidden/>
  </span>
}

export function Export({name,rows}) {
  function download(){
    const escape = val => '"'+String(val).replaceAll('"','""')+'"'
    const csv = rows.map(row=>row.map(escape).join(',')).join('\r\n')
    const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'}))
    const link=document.createElement('a')
    link.href=url; link.download='retainiq-'+name+'.csv'; link.click()
    setTimeout(()=> URL.revokeObjectURL(url),5000)
  }
  return <button className="btn" onClick={download}><Download size={17}/>Export CSV</button>
}

export function Heading({title,description,children}) {
  return <section className="pagehead">
    <div><h1>{title}</h1><p>{description}</p></div>
    <div className="actions">{children}</div>
  </section>
}
export function Notice({children}) {
  return <p className="notice"><Info size={17}/><span>{children}</span></p>
}
export function DataDialog({state,close,retry,offline,enabled}) {
  const ref=useRef(null)
  useEffect(()=>{ref.current.showModal()},[])
  const live=state.mode==='connected'
  return <dialog ref={ref} onClose={close} onClick={e=>{if(e.target===ref.current)ref.current.close()}} aria-labelledby="dataTitle">
    <div className="dialog-body">
      <div className="panelhead"><h2 id="dataTitle">Data & model</h2>
        <button className="plain iconbtn" aria-label="Close" onClick={()=>ref.current.close()}><X size={20}/></button>
      </div>
      <h3><Database size={18}/>IBM Telco Customer Churn</h3>
      <p>RetainIQ groups {fmt(analytics.total_customers)} telecom accounts by their contract, services and tenure. Churn means a customer left the service. The charts show groups of customers, not a calendar timeline.</p>
      <h3><Cpu size={18}/>{state.performance.selected_model}</h3>
      <p>{live ? 'FastAPI calculates each prediction and its explanation. The model metrics are recorded experiment results. The charts use grouped counts from the cleaned CSV.' : 'The model runs in this browser. It was trained on 5,634 records with the project’s tuned settings. The dashboard contains model weights and group totals, with no customer records.'}</p>
      <p>Churn probability estimates the risk for one profile. Test accuracy measures how often the model classified 1,409 held-out customers correctly.</p>
      {enabled && <><h3><Wifi size={18}/>{live?'FastAPI connected':state.mode==='connecting'?'Connecting to FastAPI':'Using built-in model'}</h3>
        <p>{state.error || 'The local dashboard sends requests to the existing FastAPI app through /api.'}</p>
        <div className="actions"><button className="btn primary" disabled={state.mode==='connecting'} onClick={retry}>{live?'Refresh data':'Reconnect'}</button>
          {live && <button className="btn" onClick={()=>offline(recorded)}>Use built-in model</button>}</div></>}
      <button className="btn dialogdone" onClick={()=>ref.current.close()}>Done</button>
    </div>
  </dialog>
}
