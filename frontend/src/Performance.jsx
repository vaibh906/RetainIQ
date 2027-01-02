import React, {useState} from 'react'
import {CheckCircle2} from 'lucide-react'
import {fmt,pct} from './model.js'
import {Heading,Export,Select} from './ui.jsx'
const metrics={accuracy:'Accuracy',precision:'Precision',recall:'Recall',f1_score:'F1 score',macro_f1:'Macro F1',roc_auc:'ROC-AUC'}
const metricInfo={accuracy:'Share of all predictions that were correct.',precision:'Of customers flagged for churn, the share who actually left.',recall:'Of customers who left, the share the model identified.',f1_score:'The harmonic mean of churn precision and recall.',macro_f1:'The average F1 score across both classes, weighted equally.',roc_auc:'How well the model ranks churners above retained customers across thresholds.'}
export default function Performance({data}){
  const [metric,setMetric]=useState('macro_f1')
  const m=data.confusion_matrix
  const cells=[['Correctly retained',m.true_negative],['False alarms',m.false_positive],['Missed churn',m.false_negative],['Churn detected',m.true_positive]]
  const n=cells.reduce((total,x)=>total+x[1],0)
  const list=[...data.models].sort((a,b)=>b[metric]-a[metric])
  const rows=[['Model',...Object.values(metrics)],...list.map(r=>[r.name,...Object.keys(metrics).map(k=>pct(r[k]))]),[],['Test accuracy',pct(data.test_accuracy)],...cells]
  return <>
    <Heading title="Model performance" description="Compare five classifiers and inspect the selected model’s test results.">
      <Export rows={rows} name="performance"/>
    </Heading>
    <div className="perf-panels">
      <section className="panel best">
        <span className="selectedmodel"><CheckCircle2 size={17}/>Selected model</span>
        <h2>{data.selected_model}</h2>
        <p>{pct(data.test_accuracy)}</p><span>Test accuracy on {fmt(n)} customers</span>
        <div className="params">C = {data.hyperparameters.C} &nbsp; · &nbsp; Class weight = {data.hyperparameters.class_weight??'None'} &nbsp; · &nbsp; Max iterations = {fmt(data.hyperparameters.max_iter)}</div>
      </section>
      <section className="panel matrix">
        <h2>Test confusion matrix</h2>
        <div className="cells">{cells.map(([label,value],i)=><div className={i===0||i===3?'right':'wrong'} key={label}><b>{fmt(value)}</b><span>{label}</span></div>)}</div>
        <p>The model caught {m.true_positive} of {m.true_positive+m.false_negative} customers who left, giving {pct(m.true_positive*100/(m.true_positive+m.false_negative))} recall.</p>
      </section>
    </div>
    <section className="panel wide">
      <div className="panelhead"><h2>Model comparison</h2>
        <Select label="Rank models by" value={metric} options={metrics} onChange={setMetric}/></div>
      <p className="comparetext">{data.evaluation_method} · Ranked by {metrics[metric]}</p>
      <div className="tablewrap"><table className="compare"><thead><tr><th>Model</th>{Object.entries(metrics).map(([k,name])=>
        <th key={k} className={k===metric?'rank':''}><button className="plain" onClick={()=>setMetric(k)}>{name}</button></th>)}</tr></thead>
      <tbody>{list.map(row=><tr key={row.name}><td>{row.name}{row.name===data.selected_model && <CheckCircle2 size={16} aria-label="Selected model"/>}</td>
        {Object.keys(metrics).map(k=><td className={metric===k?'rank':''} key={k}>{pct(row[k])}</td>)}</tr>)}</tbody></table></div>
      <p className="comparetext info"><b>{metrics[metric]}.</b> {metricInfo[metric]} These recorded scores average five validation folds and can differ from the test score.</p>
    </section>
  </>
}
