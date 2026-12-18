import test from 'node:test'
import assert from 'node:assert/strict'
import {Gesture} from './public/gesture.mjs'
test('finger heart brightens without navigation and clears on release or tracking loss',()=>{
  const g=new Gesture()
  const heart=hand(.5,'1000')
  heart[9].y=.55
  heart[8].y=.42
  heart[7].y=.46
  heart[4]={x:.52,y:.47}
  for(let t=0;t<=800;t+=100){
    assert.equal(g.update(heart,t,4/3),undefined)
    assert.equal(g.isHeart,true)
    assert.equal(g.isFist,false)
  }
  g.update(hand(.5),900)
  assert.equal(g.isHeart,false)
  g.update(heart,1000)
  g.update(null,1100)
  assert.equal(g.isHeart,false)
})
test('a curled fist with touching fingers stays a fist',()=>{
  const g=new Gesture()
  const fist=hand(.5,'0000')
  fist[9].y=.55
  fist[4]={...fist[8]}
  g.update(fist,0)
  assert.equal(g.isFist,true)
  assert.equal(g.isHeart,false)
})
test('YA mirrors once per hold and works independently of OK',()=>{
  const g=new Gesture()
  const ya=hand(.5,'1100')
  ya[9].y=.55
  ya[8].x=.4
  const ok=hand(.5,'0111')
  ok[9].y=.55
  ok[4]={...ok[8]}
  const actions=[]
  for(const [i,p] of [ya,ok,ya,null,ya].entries()){
    for(let t=0;t<1400;t+=100){
      const action=g.update(t===700 ? null : p,i*1400+t,4/3)
      if(action) actions.push(action)
    }
  }
  assert.deepEqual(actions,['mirror','flip','mirror','mirror'])
})
test('OK flips once, tolerates brief loss and rearms after release',()=>{
  const g=new Gesture()
  const ok=hand(.5,'0111')
  ok[9].y=.55
  ok[4]={x:.52,y:.6}
  const actions=[]
  for(let t=0;t<=2500;t+=100){
    const points=t===600 ? null : t>=1500 && t<2000 ? hand(.5) : ok
    const action=g.update(points,t,4/3)
    if(action) actions.push([t,action])
  }
  assert.deepEqual(actions,[[500,'flip'],[2500,'flip']])
})
test('three fingers without touching thumb and index do not flip',()=>{
  const g=new Gesture()
  const points=hand(.5,'0111')
  points[9].y=.55
  for(let t=0;t<=700;t+=100) assert.equal(g.update(points,t),undefined)
})
test('fist changes opacity without navigating, even during swipe cooldown',()=>{
  const g=new Gesture()
  g.update(hand(.2),0)
  g.update(hand(.3),100)
  assert.equal(g.update(hand(.5),200),'prev')
  for (let t=300;t<=1600;t+=100) {
    assert.equal(g.update(hand(.3,'0000'),t),undefined)
    assert.equal(g.isFist,true)
  }
  g.update(hand(.3),1700)
  assert.equal(g.isFist,false)
  g.update(hand(.3,'0000'),1800)
  g.update(null,1900)
  assert.equal(g.isFist,false)
})
function hand(x, fingers='1111'){
  const points=Array.from({length:21},()=>({x,y:0.8}))
  ;[8,12,16,20].forEach((t,i)=>{
    points[t-2].y=.5
    points[t].y=fingers[i]==='1'?.25:.6
  })
  return points
}
for (const [dir,action] of [[1,'prev'],[-1,'next']]) test(action,()=>{
  const g=new Gesture()
  assert.deepEqual([0,1,2,1,0].map(i=>g.update(hand(.5+dir*i*.1),100*i)),[undefined,undefined,action,undefined,undefined])
})
for (const [mask,action] of [['1000','first'],['0001','last'],['1100',undefined]]) test(mask,()=>{
  const g=new Gesture()
  assert.deepEqual([0,200,400,500,700].map(t=>g.update(hand(.5,mask),t)),[undefined,undefined,undefined,action,undefined])
})
test('lost hand resets movement',()=>{
  const g=new Gesture()
  g.update(hand(.2),0)
  g.update(hand(.3),100)
  g.update(null,150)
  assert.equal(g.update(hand(.6),200),undefined)
})
