import { compatible, recorded, score } from './model.js'

// Only the local development copy opts in to FastAPI. The launcher and Vite both route /api to Python.
export const apiEnabled = true
export async function request(path, body) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(),body ? 25000 : 4500)
  try {
    const response = await fetch('/api'+path,{
      signal:controller.signal, cache:'no-store',
      ...(body && {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    })
    if (!response.ok) {
      if (response.status===422) throw Error('FastAPI rejected a field. Check the customer values and try again.')
      throw Error(path+' returned HTTP '+response.status+'.')
    }
    return await response.json()
  } catch (err) {
    if (err.name==='AbortError') throw Error('The FastAPI request timed out.')
    throw err
  } finally {clearTimeout(timer)}
}
export async function connect() {
  await request('/')
  const [analytics,performance] = await Promise.all([request('/analytics'),request('/performance')])
  if (!analytics || !['total_customers','churned_customers','retained_customers','churn_rate'].every(k => Number.isFinite(analytics[k])) || !analytics.total_customers)
    throw Error('Unexpected /analytics format.')
  if (!Array.isArray(performance?.models) || !performance.models.length || !performance.confusion_matrix || !performance.hyperparameters)
    throw Error('Unexpected /performance format.')
  // Avoid silently mixing newly uploaded datasets with differently grouped figures.
  const matches = compatible(analytics)
  return {...recorded,analytics,performance,mode:'connected',matches}
}
export async function predict(customer, live) {
  if (!live) return score(customer)
  const result = await request('/predict', customer)
  if(!['Yes','No'].includes(result?.prediction) || !Number.isFinite(result?.churn_probability))
    throw Error('Unexpected /predict format.')
  try {
    const features = await request('/explain', customer)
    if (!Array.isArray(features?.top_factors) || !features.top_factors.length ||
        !features.top_factors.every(f=>typeof f.feature==='string' && Number.isFinite(f.impact)) ||
        Math.abs(features.churn_probability-result.churn_probability) > .01) throw Error('Explanation mismatch')
    return {...result, top_factors:features.top_factors, impact_unit:features.impact_unit}
  } catch {
    return {...result, explanationError:true}
  }
}
