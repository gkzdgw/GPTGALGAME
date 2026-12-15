// Editor controller. All story data lives in a single ordered list, independent of the speakers.
const S = Story, { esc: h, icon } = Visual
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const modal = $('#modal'), menu = $('#menu')
const pad = i => String(i + 1).padStart(2, '0')
const act = (name, glyph, title, label = '', cls = 'square', extra = '') =>
  `<button class="${cls}" data-action="${name}" title="${h(title)}" aria-label="${h(title)}" ${extra}>${glyph ? icon(glyph, 16) : ''}${h(label)}</button>`
const item = (name, glyph, text, extra = '') => act(name, glyph, text, text, 'menu-item', extra)
const field = (name, value, placeholder, attrs = '') => `<input data-field="${name}" value="${h(value)}" placeholder="${h(placeholder)}" aria-label="${h(placeholder)}" ${attrs}>`
const options = (rows, current) => rows.map(([value, text]) => `<option value="${h(value)}" ${value === current ? 'selected' : ''}>${h(text)}</option>`).join('')
const select = (name, rows, value, label, extra = '') => `<select data-field="${name}" aria-label="${h(label)}" ${extra}>${options(rows, value)}</select>`
const flowIcons = { next: 'ArrowDown', jump: 'CornerDownRight', choice: 'GitFork', if: 'Split', end: 'Flag' }
const slotNames = { left: '左侧', center: '中间', right: '右侧' }
const demo = () => S.validate(JSON.parse($('#demo').textContent))
let p, index = 0, lineIndex = 0, tab = 'stage', slot = 'center', filter = 'portrait', query = ''
let assets, audio, sample, listen = false, playing = false, saving = false, markNumber = 0
let autosave, toastTimer, lastEdit, lastTime, onModal, onClosed, menuAnchor, draftFailed = false
const undos = [], redos = []
const scene = () => p.scenes[index]
const line = () => scene().lines[lineIndex]
const resolved = () => S.resolve(scene().lines, lineIndex)
const allSpeakers = () => [...new Set(p.scenes.flatMap(s => s.lines.map(l => l.speaker)).filter(Boolean))]
const destinations = () => [...p.scenes.map((s, i) => [s.id, pad(i) + '  ' + s.name]), ['end', '结束游戏']]
const destination = key => destinations().find(([id]) => key === id)?.[1] || '未选择'
const variableList = () => p.variables.map(v => [v.id, v.name])
const variableName = id => p.variables.find(v => v.id === id)?.name || ''
const signed = n => n > 0 ? '+' + n : String(n)
const direction = f => variableName(f.variable) + ' ' + f.op + ' ' + f.value
function notify(msg) {
  const t = $('#toast')
  t.textContent = msg
  t.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.hidden = true, 3400)
}
function problem(error) {
  const message = error?.message || String(error)
  if (modal.open) $('.modal-error').textContent = message
  else notify(message)
}
function dialog(title, body, submit, callback, wide = false, closed) {
  menu.hidden = true
  onModal = callback
  onClosed = closed
  modal.className = wide ? 'wide' : ''
  modal.innerHTML = `<form><header><h2>${h(title)}</h2><button type="button" data-action="cancel" class="square" aria-label="关闭">${icon('X')}</button></header>
    <div class="dialog-content">${body}</div><div class="modal-error" role="alert"></div>
    ${submit ? `<footer><button type="button" class="btn border" data-action="cancel">取消</button><button class="btn primary" type="submit">${h(submit)}</button></footer>` : ''}</form>`
  modal.querySelectorAll('[data-action]').forEach(b => b.type = 'button')
  if (!modal.open) modal.showModal()
  const focus = modal.querySelector('input:not([type=hidden]),textarea')
  focus?.focus()
  if (focus?.type === 'text') focus.select()
}
function closeDialog() { if (modal.open) modal.close() }
modal.addEventListener('close', () => { if (!modal.open) { stopSample(); onClosed?.(); onClosed = undefined } })
modal.addEventListener('submit', e => {
  e.preventDefault()
  try { if (onModal && onModal(new FormData(e.target)) !== false) closeDialog() } catch (e) { problem(e) }
})
function confirmAction(title, message, submit, fn) {
  dialog(title, `<p>${h(message)}</p>`, submit, fn)
}
function nameDialog(title, value, fn, hint = '') {
  dialog(title, `<input type="text" required maxlength="80" name="name" value="${h(value)}" placeholder="输入名称" aria-label="名称"><p>${h(hint)}</p>`, '确定', data => {
    const name = data.get('name').trim()
    if (!name) throw Error('请填写名称。')
    fn(name)
  })
}
function openMenu(anchor, contents) {
  menuAnchor = anchor
  const r = anchor.getBoundingClientRect()
  menu.innerHTML = contents
  menu.hidden = false
  menu.style.left = Math.max(8, Math.min(window.innerWidth - menu.offsetWidth - 8, r.left)) + 'px'
  menu.style.top = (r.bottom + menu.offsetHeight + 8 > window.innerHeight ? Math.max(8, r.top - menu.offsetHeight - 4) : r.bottom + 5) + 'px'
}
function snapshot() {
  return { project: { ...structuredClone({ ...p, assets: [] }), assets: p.assets.slice() }, index, lineIndex }
}
function before(group) {
  const now = Date.now()
  if (!group || group !== lastEdit || now - lastTime > 850) {
    undos.push(snapshot())
    if (undos.length > 60) undos.shift()
  }
  lastEdit = group
  lastTime = now
  redos.length = 0
}
function status(text, glyph = 'CloudCheck') {
  $('#saveStatus').innerHTML = icon(glyph, 15) + '<span>' + text + '</span>'
}
async function storeDraft() {
  const version = markNumber
  try {
    await Files.draft(p)
    if (version === markNumber) { draftFailed = false; status('已自动保存') }
  } catch {
    draftFailed = true
    status('草稿保存失败，请保存文件', 'TriangleAlert')
  }
}
function mark() {
  markNumber++
  clearTimeout(autosave)
  status('保存中…', 'Loader')
  autosave = setTimeout(storeDraft, 380)
  updateHistory()
}
function updateHistory() {
  $('[data-action=undo]').disabled = !undos.length
  $('[data-action=redo]').disabled = !redos.length
}
function change(fn, reveal = false) {
  before()
  fn()
  mark()
  render(reveal)
}
function undo(redo) {
  const from = redo ? redos : undos
  if (!from.length) return
  ;(redo ? undos : redos).push(snapshot())
  const saved = from.pop()
  p = saved.project
  index = saved.index
  lineIndex = saved.lineIndex
  lastEdit = null
  resetAudio()
  mark()
  render(true)
}
function loadProject(project, draft = false) {
  p = S.validate(project)
  index = lineIndex = 0
  query = $('#search').value = ''
  tab = 'stage'
  undos.length = redos.length = 0
  lastEdit = null
  resetAudio()
  if (draft) mark()
  else if (!draftFailed) status('本地草稿', 'HardDrive')
  render(true)
}
function resetAudio() {
  audio?.close()
  stopSample()
  listen = false
  assets = new Map(p.assets.map(a => [a.id, a]))
  audio = Visual.media(assets, notify)
}
function stopSample() {
  if (sample) {
    sample.pause()
    sample.removeAttribute('src')
    sample = null
  }
  $$('[data-action=sample].active').forEach(b => { b.classList.remove('active'); b.innerHTML = icon('Play', 16) })
}
function playSample(button) {
  const a = assets.get(button.dataset.id)
  const same = button.classList.contains('active')
  stopSample()
  if (same || !a) return
  listen = false
  audio.close()
  listenIcon()
  sample = new Audio(a.data)
  sample.volume = .55
  sample.onended = stopSample
  sample.play().catch(() => { if (sample) notify('无法播放音频。') })
  button.classList.add('active')
  button.innerHTML = icon('Square', 15)
}
function listenIcon() {
  const b = $('[data-action=listen]')
  b.innerHTML = icon(listen ? 'Volume2' : 'VolumeX')
  b.classList.toggle('active', listen)
}
function chooseScene(i) {
  if (!p.scenes[i]) return
  index = i
  lineIndex = 0
  lastEdit = null
  stopSample()
  render(true)
  $('#inspector').scrollTop = 0
}
function chooseLine(i, reveal = false) {
  if (!scene().lines[i] || i === lineIndex) return
  lineIndex = i
  lastEdit = null
  stopSample()
  $$('.script-row').forEach((r, j) => r.classList.toggle('selected', j === i))
  preview()
  inspector()
  if (reveal) $('.script-row.selected')?.scrollIntoView({ block: 'nearest' })
}
function render(reveal = false) {
  document.title = p.name + ' · 晴帆 GalGame 编辑器'
  $('#projectName').textContent = p.name
  $('#sceneNo').textContent = 'SCENE ' + pad(index)
  $('#sceneName').textContent = scene().name
  renderScenes()
  scriptRows()
  preview()
  inspector()
  summary()
  updateHistory()
  if (reveal) {
    $('.scene-card.selected')?.scrollIntoView({ block: 'nearest' })
    $('.script-row.selected')?.scrollIntoView({ block: 'nearest' })
  }
}
function brief(s) {
  const f = s.flow
  if (f.type === 'choice') return f.options.length + ' 个选项'
  if (f.type === 'if') return direction(f)
  if (f.type === 'jump') return '跳至 ' + destination(f.target)
  if (f.type === 'end' || S.targets(p, s)[0] === 'end') return '结局'
  return '顺序播放'
}
function renderScenes() {
  $('#count').textContent = p.scenes.length
  const rows = p.scenes.map((s, i) => {
    if (query && ![s.name, ...s.lines.flatMap(l => [l.text, l.speaker])].some(t => t.toLowerCase().includes(query))) return ''
    const cover = assets.get(s.lines[0].cgAsset) || assets.get(s.lines[0].backgroundAsset)
    return `<div class="scene-card ${index === i ? 'selected' : ''}" data-scene="${i}" draggable="true">
      <button data-action="selectScene" data-index="${i}" class="scene-button">
      <span class="thumb">${cover ? `<img alt="" data-image="${cover.id}" draggable="false">` : icon('Image', 22)}</span>
      <span class="scene-copy"><b><em>${pad(i)}</em> ${h(s.name)}</b>
      <small class="${s.flow.type}">${icon(flowIcons[s.flow.type],13)}<span>${h(brief(s))}</span></small></span></button>
      ${act('sceneMenu', 'Ellipsis', '剧情操作', '', 'square dots', `data-index="${i}"`)}</div>`
  }).join('')
  $('#scenes').innerHTML = rows || '<p class="muted center">没有匹配的剧情</p>'
  fillImages($('#scenes'))
}
function fillImages(root) {
  for (const img of root.querySelectorAll('[data-image]')) img.src = assets.get(img.dataset.image).data
}
function autoHeight(t) {
  t.style.height = 'auto'
  t.style.height = Math.min(144, t.scrollHeight + 2) + 'px'
}
function refreshSpeakers() {
  $('#speakers').innerHTML = allSpeakers().map(name => `<option value="${h(name)}"></option>`).join('')
}
function scriptRows() {
  refreshSpeakers()
  $('#lineCount').textContent = scene().lines.length + ' 句'
  $('#lines').innerHTML = scene().lines.map((l, i) =>
    `<div data-line="${i}" class="script-row ${i === lineIndex ? 'selected' : ''}">
      <button class="row-no" data-action="selectLine" title="选择此句">${pad(i)}</button>
      ${field('speaker', l.speaker, '旁白', 'list="speakers" maxlength="64" autocomplete="off"')}
      <textarea data-field="text" aria-label="对白 ${i + 1}" rows="1" placeholder="在这里输入台词…">${h(l.text)}</textarea>
      ${act('lineMenu', 'Ellipsis', '对白操作')}</div>`).join('')
  $$('#lines textarea').forEach(autoHeight)
}
function preview(sound = true) {
  const l = resolved()
  Visual.draw($('#preview'), assets, l)
  $('#counter').textContent = (lineIndex + 1) + ' / ' + scene().lines.length
  $('[data-action=prev]').disabled = !lineIndex
  $('[data-action=nextLine]').disabled = lineIndex === scene().lines.length - 1
  listenIcon()
  if (listen && sound) audio.apply(l)
}
function summary() {
  const f = scene().flow
  const desc = f.type === 'choice' ? f.options.map(o => o.text).join('　/　') :
    f.type === 'if' ? direction(f) + '  →  ' + destination(f.yes) + '　否则  →  ' + destination(f.no) :
    destination(S.targets(p, scene())[0])
  $('#flowSummary').innerHTML = `${icon(flowIcons[f.type],16)}<b>${S.tags[f.type]}</b><span>${h(desc)}</span>${icon('ChevronRight',16)}`
  const lines = p.scenes.flatMap(s => s.lines)
  $('#stats').innerHTML = icon('BookOpen',14) + `${p.scenes.length} 段剧情　·　${lines.length} 句对白　·　${lines.reduce((n, l) => n + l.text.length, 0)} 字`
}
function changeTab(name) {
  tab = name
  stopSample()
  inspector()
  $('#inspector').scrollTop = 0
}
function inspector() {
  const panel = $('#inspector')
  $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.action === tab))
  panel.innerHTML = tab === 'stage' ? stagePanel() : tab === 'flow' ? flowPanel() : libraryPanel()
  fillImages(panel)
}
