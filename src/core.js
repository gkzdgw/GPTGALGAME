/* Project model, script import and deterministic playback. Shared by the editor and exported games. */
(function (root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  else root.Story = api
})(globalThis, function () {
  'use strict'
  const id = () => 'i' + crypto.randomUUID().replaceAll('-', '')
  const positions = ['left', 'center', 'right']
  const stageFields = { left: 'portraitLeft', center: 'portraitCenter', right: 'portraitRight' }
  const effects = { none: '无效果', fade: '淡入', 'soft-glow': '柔光', petals: '花瓣', rain: '细雨', snow: '飘雪', shake: '轻震' }
  const operators = {
    '>=': (a, b) => a >= b, '>': (a, b) => a > b, '==': (a, b) => a === b,
    '!=': (a, b) => a !== b, '<': (a, b) => a < b, '<=': (a, b) => a <= b
  }
  const tags = { next: '顺序播放', jump: '跳转剧情', choice: '选择支', if: '条件判断', end: '结局' }
  const kinds = { background: '背景', portrait: '立绘', cg: 'CG', music: '音乐', sound: '音效' }
  const emptyChange = () => ({ variable: '', delta: 0 })
  const makeOption = (target, text = '') => ({ text, target, ...emptyChange() })

  // The ensemble line editor copies the local cast at insertion time. Scene music
  // and backgrounds are inherited. A one-shot sound, CG or effect stays local.
  function makeLine(previous = {}) {
    const line = {
      speaker: previous.speaker || '', text: '', backgroundAsset: 'inherit',
      bgm: 'inherit', sfx: 'none', cgAsset: 'none', effect: 'none'
    }
    for (const key of Object.values(stageFields)) {
      line[key] = previous[key] || 'none'
      line[key + 'Opacity'] = previous[key + 'Opacity'] ?? 1
      line[key + 'Scale'] = previous[key + 'Scale'] ?? 110
    }
    return line
  }
  function makeScene(name, previous) {
    const l = makeLine(previous)
    l.speaker = ''
    l.backgroundAsset = previous?.backgroundAsset || 'none'
    l.bgm = previous?.bgm || 'stop'
    return { id: id(), name, lines: [l], flow: { type: 'next' }, change: emptyChange() }
  }
  function blank(name) {
    return {
      version: 1, id: id(), name, assets: [],
      variables: [{ id: id(), name: '好感度', initial: 0 }],
      scenes: [makeScene('开场')]
    }
  }
  // Adapted from gal-presentation.resolve. Reconstruct inherited state on
  // seek, rewind and load, so a later line cannot leak into an earlier one.
  function resolve(lines, index) {
    const state = { backgroundAsset: 'none', bgm: 'stop' }
    for (let i = 0; i <= index && i < lines.length; i++) {
      const line = lines[i]
      for (const key of ['backgroundAsset', 'bgm']) {
        if (line[key] && line[key] !== 'inherit') state[key] = line[key]
      }
    }
    return { ...lines[index], ...state }
  }
  // Plain text import from gal-import, with free-form speaker names and no NPC table.
  function parse(text, speakers = []) {
    const result = [], names = new Set(speakers.filter(Boolean))
    let pending = ''
    for (const raw of text.replace(/^\uFEFF/, '').split(/\r\n?|\n/)) {
      let body = raw.trim()
      if (!body) continue
      const label = /^【([^【】\r\n]+)】/.exec(body) || /^([^：:\n]{1,24})[：:](?![\d/])/.exec(body)
      if (label) {
        pending = label[1].trim()
        body = body.slice(label[0].length).trim()
        if (!body) continue
      } else if (!pending && names.has(body)) {
        pending = body
        continue
      }
      result.push({ speaker: pending === '旁白' ? '' : pending, text: body })
      pending = ''
    }
    if (pending) throw Error('最后一位说话人还没有台词。')
    if (!result.length) throw Error('没有读到台词。')
    return result
  }
  function referenced(project) {
    const ids = new Set()
    for (const s of project.scenes) for (const l of s.lines)
      for (const key of [...Object.values(stageFields), 'backgroundAsset', 'cgAsset', 'bgm', 'sfx']) ids.add(l[key])
    return ids
  }
  function publish(project) {
    validate(project, true)
    const used = referenced(project)
    return { ...project, assets: project.assets.filter(a => used.has(a.id)) }
  }
  function targets(p, s) {
    const f = s.flow
    switch (f.type) {
      case 'next': return [p.scenes[p.scenes.indexOf(s) + 1]?.id || 'end']
      case 'jump': return [f.target]
      case 'choice': return f.options.map(o => o.target)
      case 'if': return [f.yes, f.no]
      case 'end': return ['end']
    }
  }
  function validate(p, release = false) {
    const check = (yes, error = '工程数据损坏或版本不兼容。') => { if (!yes) throw Error(error) }
    const str = v => typeof v === 'string'
    const notEmpty = v => str(v) && !!v.trim()
    const safe = key => str(key) && /^[a-zA-Z][\w-]{0,79}$/.test(key) &&
      !['none', 'inherit', 'stop', 'end'].includes(key) && !(key in Object.prototype)
    function group(rows) {
      check(Array.isArray(rows))
      const m = new Map()
      for (const item of rows) {
        check(safe(item?.id) && !m.has(item.id) && str(item.name), '编号重复或名称格式错误。')
        m.set(item.id, item)
      }
      return m
    }
    check(p?.version === 1 && safe(p.id) && notEmpty(p.name), '请选择晴帆 1.x 工程文件。')
    const scenes = group(p.scenes), vars = group(p.variables), assets = group(p.assets)
    check(scenes.size > 0 && vars.size > 0)
    const varNames = new Set()
    for (const v of p.variables) {
      check(Number.isFinite(v.initial) && notEmpty(v.name) && !varNames.has(v.name.trim()), '变量名不能为空或重复，初始值必须是数字。')
      varNames.add(v.name.trim())
    }
    for (const a of p.assets) {
      const isAudio = ['music', 'sound'].includes(a.type)
      const pattern = isAudio ? /^data:audio\/(?:mpeg|mp3|ogg|wav|x-wav|mp4|aac|flac);base64,/i : /^data:image\/(?:png|jpeg|webp|gif|avif);base64,/i
      check(Object.hasOwn(kinds, a.type) && str(a.data) && pattern.test(a.data) &&
        !/[^a-zA-Z0-9+/=]/.test(a.data.slice(a.data.indexOf(',') + 1)), '无法读取素材「' + a.name + '」。只接受内嵌的图片和音频。')
    }
    const validChange = c => (c?.variable === '' || vars.has(c?.variable)) && Number.isFinite(c.delta)
    for (const [i, s] of p.scenes.entries()) {
      const label = '剧情 ' + (i + 1) + '「' + s.name + '」'
      check(!release || notEmpty(s.name), label + '需要名称。')
      check(Array.isArray(s.lines) && s.lines.length && validChange(s.change), label + '缺少对白或变量设置错误。')
      for (const [j, l] of s.lines.entries()) {
        check(str(l?.text) && str(l?.speaker) && Object.hasOwn(effects, l.effect) && str(l.effect))
        if (release) check(notEmpty(l.text), label + '第 ' + (j + 1) + ' 句为空，请补充或删除。')
        const ref = (key, type, specials) => check(specials.includes(l[key]) || assets.get(l[key])?.type === type,
          label + '第 ' + (j + 1) + ' 句缺少' + kinds[type] + '。')
        for (const key of Object.values(stageFields)) {
          ref(key, 'portrait', ['none'])
          const scale = l[key + 'Scale']
          check([0.5, 1].includes(l[key + 'Opacity']) && Number.isFinite(scale) && scale >= 40 && scale <= 220)
        }
        ref('backgroundAsset', 'background', ['none', 'inherit'])
        ref('cgAsset', 'cg', ['none'])
        ref('bgm', 'music', ['stop', 'inherit'])
        ref('sfx', 'sound', ['none'])
      }
      const f = s.flow
      check(str(f?.type) && Object.hasOwn(tags, f.type))
      if (f.type === 'choice') {
        check(Array.isArray(f.options) && f.options.length >= 2, label + '请保留至少两个选项。')
        for (const o of f.options) check(validChange(o) && str(o.text) && (!release || notEmpty(o.text)), label + '的选项文字或数值有误。')
      }
      if (f.type === 'if') check(vars.has(f.variable) && str(f.op) && Object.hasOwn(operators, f.op) &&
        Number.isFinite(f.value), label + '的 IF 条件无效。')
      check(targets(p, s).every(key => key === 'end' || scenes.has(key)), label + '的跳转目标不存在。')
    }
    return p
  }
  function start(p, scene = p.scenes[0], line = 0, values = {}) {
    return {
      scene: scene.id, line, phase: 'line',
      values: Object.fromEntries(p.variables.map(v => [v.id, values[v.id] ?? v.initial]))
    }
  }
  function validState(p, state) {
    const scene = p.scenes.find(s => s.id === state?.scene)
    return !!(scene && Number.isInteger(state.line) && scene.lines[state.line] &&
      ['line', 'choice', 'end'].includes(state.phase) &&
      (state.phase !== 'choice' || scene.flow.type === 'choice' && state.line === scene.lines.length - 1) &&
      p.variables.every(v => Number.isFinite(state.values?.[v.id])))
  }
  // No code evaluation and no automatic loops. Every transition is one input
  // step. Changes are committed exactly once on exit, including after a load.
  function advance(p, state, choice) {
    if (state.phase === 'end') return state
    const scene = p.scenes.find(s => s.id === state.scene)
    if (state.line + 1 < scene.lines.length) return { ...state, line: state.line + 1 }
    const f = scene.flow
    if (f.type === 'choice' && state.phase !== 'choice') return { ...state, phase: 'choice' }
    const values = { ...state.values }
    const add = change => {
      if (change.variable) {
        const n = values[change.variable] + change.delta
        values[change.variable] = Math.min(Number.MAX_SAFE_INTEGER, Math.max(-Number.MAX_SAFE_INTEGER, n))
      }
    }
    add(scene.change)
    let branch = 0
    if (f.type === 'choice') {
      if (!Number.isInteger(choice) || !f.options[choice]) return state
      add(f.options[choice])
      branch = choice
    }
    if (f.type === 'if') branch = operators[f.op](values[f.variable], f.value) ? 0 : 1
    const target = targets(p, scene)[branch]
    if (target === 'end') return { ...state, phase: 'end', values }
    return { scene: target, line: 0, phase: 'line', values }
  }
  return { id, positions, stageFields, effects, operators, tags, kinds, blank, makeLine, makeScene, makeOption,
    resolve, parse, referenced, publish, validate, targets, start, validState, advance }
})
