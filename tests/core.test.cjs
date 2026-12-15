const test = require('node:test')
const assert = require('node:assert/strict')
const S = require('../src/core.js')
const demo = require('../demo/sample.cjs')()

function run(project, pick) {
  let state = S.start(project)
  const seen = new Set()
  for (let i = 0; i < 100; i++) {
    seen.add(state.scene)
    if (state.phase === 'end') return { state, seen:[...seen] }
    assert(S.validState(project, state))
    state = S.advance(project, state, pick)
  }
  throw Error('Did not reach an ending')
}
test('first option meets the exact threshold', () => {
  const {state,seen} = run(demo,0)
  assert.deepEqual(seen, ['platform','walk','tower','together'])
  assert.equal(state.values.heart,10)
})
test('second option takes else branch', () => {
  const {state,seen} = run(demo,1)
  assert.deepEqual(seen, ['platform','wait','tower','alone'])
  assert.equal(state.values.heart,0)
})
test('choice checkpoint is stable across duplicate advance, save and back', () => {
  const s = S.advance(demo, S.start(demo,demo.scenes[0],3))
  assert.equal(s.phase,'choice')
  assert.strictEqual(S.advance(demo,s),s)
  assert.strictEqual(S.advance(demo,s,9),s)
  assert.equal(S.advance(demo,JSON.parse(JSON.stringify(s)),0).values.heart,10)
  assert.equal(S.advance(demo,s,1).values.heart,0)
  assert.equal(s.values.heart,0)
  assert(!S.validState(demo,{...s,line:0}))
  assert(!S.validState(demo,{...s,values:{heart:'10'}}))
})
test('scene delta is applied before IF. All six comparisons support negative values', () => {
  const p = structuredClone(demo), s = p.scenes[3]
  s.change = {variable:'heart',delta:-4}
  s.flow.value = -2
  for (const op of ['>=','<=','==','!=','>','<']) {
    s.flow.op = op
    for (const heart of [1,2,3]) {
      const actual = S.advance(p,S.start(p,s,2,{heart}))
      const expected = ({'>=':heart>=2,'<=':heart<=2,'==':heart===2,'!=':heart!==2,'>':heart>2,'<':heart<2})[op]
      assert.equal(actual.scene,expected ? 'together' : 'alone')
      assert.equal(actual.values.heart,heart-4)
    }
  }
})
test('assets, variables, text and explicit targets are validated before publishing', () => {
  for (const mutate of [
    p => p.scenes[0].flow.options[1].target = 'absent',
    p => p.scenes[3].flow.variable = 'missing',
    p => p.scenes[1].lines[0].text = ' ',
    p => p.assets[0].data = 'file:///secret.txt',
    p => p.assets[0].type = 'music',
    p => p.scenes[1].id = '__proto__',
    p => p.scenes[3].flow.op = 'other'
  ]) {
    const p = structuredClone(demo)
    mutate(p)
    assert.throws(() => S.publish(p))
  }
  const p = structuredClone(demo)
  p.assets.push({...p.assets[0],id:'unused'})
  assert.equal(S.publish(p).assets.length,demo.assets.length)
  assert.equal(p.assets.length,demo.assets.length+1)
})
test('music and background seek correctly in either direction', () => {
  const lines = [{bgm:'song',backgroundAsset:'pic'},S.makeLine(),{bgm:'stop'},S.makeLine()]
  assert.equal(S.resolve(lines,3).bgm,'stop')
  assert.equal(S.resolve(lines,1).bgm,'song')
  assert.equal(S.resolve(lines,3).backgroundAsset,'pic')
})
test('imported scripts retain names, narration, newlines and highlighted text', () => {
  const text = '\uFEFF【春】你好\r\n夏：谢谢\n【春】\n晚安\n没有署名\n夏\n【夏】看【海】'
  assert.deepEqual(S.parse(text,['夏']),[
    {speaker:'春',text:'你好'},{speaker:'夏',text:'谢谢'},{speaker:'春',text:'晚安'},
    {speaker:'',text:'没有署名'},{speaker:'夏',text:'看【海】'}
  ])
})
test('a single blank scene can be drafted and a single completed line ends', () => {
  const p = S.blank('new')
  S.validate(p)
  assert.throws(() => S.publish(p))
  p.scenes[0].lines[0].text = 'fin'
  assert.equal(run(S.publish(p)).state.phase, 'end')
})
