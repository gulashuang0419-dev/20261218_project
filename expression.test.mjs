import test from 'node:test'
import assert from 'node:assert/strict'
import {classify,Expression} from './public/expression.mjs'
const pair=(key,score)=>['Left','Right'].map(side=>({categoryName:key+side,score}))
const smile=pair('mouthSmile',.7)
test('recognize smile, frown and tense brow',()=>{
  assert.equal(classify(smile),'happy')
  assert.equal(classify(pair('mouthFrown',.6)),'sad')
  assert.equal(classify([...pair('browDown',.6),...pair('eyeSquint',.3)]),'angry')
})
test('distinguish unclear expression and no face',()=>{
  assert.equal(classify(pair('browDown',.2)),'neutral')
  assert.equal(classify(pair('mouthSmile',.1)),'neutral')
  assert.equal(classify(undefined),'missing')
})
test('brow lowering and downturned mouth work independently',()=>{
  assert.equal(classify(pair('browDown',.7)),'angry')
  assert.equal(classify(pair('mouthFrown',.3)),'sad')
})
const eyes=score=>pair('eyeBlink',score)
test('blink shows joy for one second then restores the underlying expression',()=>{
  const e=new Expression()
  for(const t of [0,200]) e.update(eyes(.1),t)
  assert.equal(e.update(eyes(.8),300),'neutral')
  assert.equal(e.update(eyes(.1),400),'joy')
  for(const t of [600,900,1200]) assert.equal(e.update(smile,t),'joy')
  assert.equal(e.update(smile,1400),'happy')
})
test('one eye, prolonged closure and lost face do not trigger joy',()=>{
  const e=new Expression()
  e.update(eyes(.1),0)
  e.update([eyes(.9)[0],eyes(.1)[1]],100)
  assert.equal(e.update(eyes(.1),200),'neutral')
  for(const t of [300,600,900]) e.update(eyes(.9),t)
  assert.equal(e.update(eyes(.1),1000),'neutral')
  e.update(eyes(.8),1100)
  e.update(undefined,1200)
  assert.notEqual(e.update(eyes(.1),1300),'joy')
})
test('ignore transient changes and clear after face leaves',()=>{
  const e=new Expression()
  e.update(smile,0)
  assert.equal(e.update(smile,210),'happy')
  assert.equal(e.update(pair('mouthFrown',.7),270),'happy')
  assert.equal(e.update(undefined,320),'missing')
})
