import React, {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {LayoutDashboard,ScanLine,ChartColumn,Database,ChevronDown} from 'lucide-react'
import '@fontsource-variable/inter'
import './style.css'
import {recorded} from './model.js'
import {apiEnabled,connect} from './api.js'
import {DataDialog,Notice} from './ui.jsx'
import Overview from './Overview.jsx'
import Predict from './Predict.jsx'
import Performance from './Performance.jsx'

const pages = {
  overview:['Overview',LayoutDashboard],
  predict:['Churn predictor',ScanLine],
  performance:['Model performance',ChartColumn]
}
const route=()=>Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'overview'
function App(){
  const [page,navigate]=useState(route)
  const [show,dialog]=useState(false)
  const [state,set]=useState(apiEnabled?{...recorded,mode:'connecting'}:recorded)
  async function retry(){
    set({...recorded,mode:'connecting'})
    try{set(await connect())}
    catch(err){set({...recorded,error:'FastAPI unavailable. '+err.message})}
  }
  useEffect(()=>{
    function change(){navigate(route());window.scrollTo(0,0)}
    addEventListener('hashchange',change)
    if(apiEnabled)retry()
    return ()=>removeEventListener('hashchange',change)
  },[])
  useEffect(()=>{document.title=pages[page][0]+' · RetainIQ'},[page])
  const live=state.mode==='connected'
  return <>
    <header><div className="container navbar">
      <a className="brand" href="#overview" aria-label="RetainIQ overview"><img src="/mark.svg" width="36" height="36" alt=""/><span>Retain<em>IQ</em></span></a>
      <nav>{Object.entries(pages).map(([key,[title,Icon]])=>
        <a key={key} href={'#'+key} aria-current={page===key?'page':undefined}><Icon size={18}/>{title}</a>)}</nav>
      <button className="plain data" onClick={()=>dialog(true)} aria-haspopup="dialog"><Database size={16}/>{live?'FastAPI connected':state.mode==='connecting'?'Connecting…':state.error?'Built-in model':'Telco dataset'}<ChevronDown size={15}/></button>
    </div></header>
    <main className="container">
      {state.error && <Notice>FastAPI is offline. Using the built-in model. <button className="plain link" onClick={retry}>Reconnect</button></Notice>}
      {page==='overview' && <Overview state={state}/>}
      {page==='predict' && (state.mode==='connecting'?<Notice>Connecting to FastAPI…</Notice>:<Predict key={state.mode} live={live}/>)}
      {page==='performance' && <Performance data={state.performance}/>}
    </main>
    <footer className="container"><span>RetainIQ &nbsp; / &nbsp; IBM Telco Customer Churn</span><button className="plain" onClick={()=>dialog(true)}>Data &amp; model</button></footer>
    {show && <DataDialog state={state} close={()=>dialog(false)} retry={retry} offline={set} enabled={apiEnabled}/>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
