import test from 'node:test'
import assert from 'node:assert/strict'
import { groups, profiles, example, compatible, analytics, prepareCustomer, score, recorded } from '../src/model.js'
import { connect, predict } from '../src/api.js'

test('all customer segments total 7043, including 1869 churned accounts',()=>{
  for (const list of Object.values(groups)) {
    assert.equal(list.reduce((s,row)=>s+row.count,0),7043)
    assert.equal(list.reduce((s,row)=>s+row.churned,0),1869)
  }
  assert.equal(compatible({...analytics,total_customers:42}),false)
})
test('19 input fields reproduce the recorded result and 10 feature impacts',()=>{
  assert.equal(Object.keys(example).length,19)
  const result=score(prepareCustomer(example))
  assert.equal(result.churn_probability,71.17)
  assert.equal(result.prediction,'Yes')
  assert.deepEqual(result.top_factors.map(f=>f.impact),[-1.786,1.5284,.6519,-.5478,.4013,.301,.3007,.2274,-.1638,.1556])
})
test('dependent services, numeric validation and different profiles',()=>{
  for(const type of Object.keys(profiles)) {
    const customer=prepareCustomer(profiles[type])
    assert.equal(score(customer).churn_probability,{'New subscriber':71.17,'Long-term subscriber':1.35,'Phone only':8.4}[type])
  }
  assert.equal(prepareCustomer(profiles['Phone only']).DeviceProtection,'No internet service')
  assert.equal(prepareCustomer({...example,PhoneService:'No'}).MultipleLines,'No phone service')
  assert.throws(()=>prepareCustomer({...example,MonthlyCharges:''}))
})
test('API adapter calls the five expected URL paths and sends numeric JSON',async t=>{
  const calls=[]
  const mock=score(example)
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    calls.push(url)
    if (url.includes('predict')||url.includes('explain')) {
      assert.equal(opts.method,'POST')
      assert.deepEqual(JSON.parse(opts.body),example)
    }
    const data={'/api/':{project:'RetainIQ'},'/api/analytics':analytics,'/api/performance':recorded.performance,
      '/api/predict':{prediction:mock.prediction,churn_probability:mock.churn_probability},
      '/api/explain':{top_factors:mock.top_factors,churn_probability:mock.churn_probability,impact_unit:'log-odds'}}
    return Response.json(data[url])
  })
  const live=await connect()
  assert.equal(live.mode,'connected')
  assert.equal(live.matches,true)
  assert.deepEqual(await predict(example,true),mock)
  assert.deepEqual(calls,['/api/','/api/analytics','/api/performance','/api/predict','/api/explain'])
})
test('prediction stays visible if the explanation endpoint fails',async t=>{
  t.mock.method(globalThis,'fetch',async url=>url==='/api/predict'?Response.json({prediction:'Yes',churn_probability:71.17}):new Response(null,{status:500}))
  const live=await predict(example,true)
  assert.equal(live.explanationError,true)
  assert.equal(live.churn_probability,71.17)
})
test('offline scoring never sends customer fields',async t=>{
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('network disabled')})
  assert.equal((await predict(example,false)).churn_probability,71.17)
  assert.equal(network.mock.callCount(),0)
})
