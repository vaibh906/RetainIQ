import model from './model.json' with { type: 'json' }
import snapshot from './summary.json' with { type: 'json' }
import evaluation from './performance.json' with { type: 'json' }

export const { groups, analytics } = snapshot
export const recorded = { analytics, performance: evaluation, mode: 'built-in' }
export const rate = row => row.churned * 100 / row.count
export const fmt = x => Number(x).toLocaleString('en-US')
export const pct = x => Number(x).toFixed(2) + '%'
export const categoryLabels = {
  Contract:'Contract', InternetService:'Internet service', PaymentMethod:'Payment method',
  TechSupport:'Tech support', OnlineSecurity:'Online security', PaperlessBilling:'Paperless billing'
}
export const groupName = (field, value) =>
  field === 'InternetService' && value === 'No' ? 'No internet' : value

export const internetOptions = ['OnlineSecurity','OnlineBackup','DeviceProtection','TechSupport','StreamingTV','StreamingMovies']
export const example = {
  gender:'Female', SeniorCitizen:0, Partner:'No', Dependents:'No', tenure:2,
  PhoneService:'Yes', MultipleLines:'No', InternetService:'Fiber optic',
  OnlineSecurity:'No', OnlineBackup:'No', DeviceProtection:'No', TechSupport:'No',
  StreamingTV:'Yes', StreamingMovies:'Yes', Contract:'Month-to-month',
  PaperlessBilling:'Yes', PaymentMethod:'Electronic check', MonthlyCharges:95.5, TotalCharges:191
}
export const profiles = {
  'New subscriber': example,
  'Long-term subscriber': {...example, tenure:60, Partner:'Yes', Contract:'Two year', TechSupport:'Yes',
    OnlineSecurity:'Yes', InternetService:'DSL', PaymentMethod:'Bank transfer (automatic)',
    MonthlyCharges:80, TotalCharges:4800},
  'Phone only': {...example, tenure:14, Contract:'One year', InternetService:'No', StreamingTV:'No',
    StreamingMovies:'No', PaymentMethod:'Mailed check', MonthlyCharges:20, TotalCharges:280}
}
export function prepareCustomer(form) {
  const customer = {...form}
  if (customer.InternetService === 'No') for (const k of internetOptions) customer[k]='No internet service'
  if (customer.PhoneService === 'No') customer.MultipleLines='No phone service'
  for (const k of ['tenure','MonthlyCharges','TotalCharges','SeniorCitizen']) {
    if (customer[k] === '' || !Number.isFinite(+customer[k]) || +customer[k] < 0) throw Error('Check all numeric fields.')
    customer[k] = Number(customer[k])
  }
  return customer
}

// Evaluate the same 45 scaled / one-hot features as the Python pipeline.
export function score(customer) {
  let logit = model.intercept
  const impacts = model.features.map(({field, category, mean, scale, weight, reference}) => {
    const value = category == null ? (customer[field]-mean)/scale : Number(customer[field]===category)
    logit += value * weight
    const feature = category == null ? 'num__'+field : 'cat__'+field+'_'+category
    return {feature, impact:weight*(value-reference)}
  })
  if (!Number.isFinite(logit)) throw Error('Check all customer fields before predicting.')
  return {
    prediction: logit > 0 ? 'Yes' : 'No',
    churn_probability: Number((100/(1+Math.exp(-logit))).toFixed(2)),
    top_factors: impacts.sort((a,b)=>Math.abs(b.impact)-Math.abs(a.impact)).slice(0,10)
      .map(f=>({...f,impact:Number(f.impact.toFixed(4))})),
    impact_unit:'log-odds'
  }
}

export function describe(feature, customer) {
  const [field, value] = feature.replace(/^(num|cat)__/, '').split('_')
  const name = ({tenure:'Tenure',gender:'Gender',StreamingTV:'Streaming TV',SeniorCitizen:'Senior citizen'})[field]
    || field.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/^./,s=>s.toUpperCase())
  if(value == null) return name
  return name + ' · ' + (value === customer[field] ? value : 'not '+value)
}

export function compatible(a) {
  return ['total_customers','churned_customers','retained_customers','churn_rate'].every(k => a?.[k]===analytics[k]) &&
    Object.keys(analytics.contract_churn).every(k => a.contract_churn?.[k]===analytics.contract_churn[k])
}
