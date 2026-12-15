document.addEventListener('click', e => {
  if (playing || !p) return
  const b = e.target.closest('button[data-action]')
  const anchor = menu.hidden ? null : menuAnchor
  menu.hidden = true
  if (b && b !== anchor && !b.disabled) command(b, anchor).catch(problem)
})
window.addEventListener('resize', () => {
  menu.hidden = true
  $$('#lines textarea').forEach(autoHeight)
})
document.addEventListener('focusin', e => {
  const row = e.target.closest('[data-line]')
  if (row && p) chooseLine(Number(row.dataset.line))
})
$('#search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); renderScenes() })
$('#lines').addEventListener('input', e => {
  const key = e.target.dataset.field
  if (!key) return
  const i = Number(e.target.closest('[data-line]').dataset.line)
  chooseLine(i)
  before('line-' + index + '-' + i + key)
  line()[key] = e.target.value
  if (key === 'text') autoHeight(e.target)
  preview(false)
  summary()
  mark()
})
$('#lines').addEventListener('change', refreshSpeakers)
$('#inspector').addEventListener('input', e => {
  const input = e.target, key = input.dataset.field
  const value = input.value, f = scene().flow
  const option = f.options?.[input.dataset.option]
  if (!key || input.tagName === 'SELECT' || key === 'dim') return
  before('panel-' + index + '-' + lineIndex + key + input.dataset.option)
  if (key === 'scale') {
    line()[S.stageFields[slot] + 'Scale'] = Number(value)
    $('.scale output').value = value + '%'
    preview(false)
  }
  if (key === 'delta') (option || scene().change).delta = Number(value) || 0
  if (key === 'optionText') option.text = value
  if (key === 'value') { f.value = Number(value) || 0; renderScenes() }
  summary()
  mark()
})
$('#inspector').addEventListener('change', e => {
  const input = e.target, key = input.dataset.field, value = input.value
  if (input.type === 'number' && !value) input.value = 0
  if (!key || input.tagName !== 'SELECT' && key !== 'dim') return
  const f = scene().flow, option = f.options?.[input.dataset.option]
  stopSample()
  change(() => {
    if (key === 'media') assign(input.dataset.type,value)
    if (key === 'effect') line().effect = value
    if (key === 'dim') line()[S.stageFields[slot] + 'Opacity'] = input.checked ? .5 : 1
    if (key === 'type') scene().flow = flowType(value)
    if (key === 'changeVar') (option || scene().change).variable = value
    if (key === 'optionTarget') option.target = value
    if (['op','variable','yes','no','target'].includes(key)) f[key] = value
  })
})
document.addEventListener('keydown', e => {
  if (playing || modal.open || e.isComposing || !p) return
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase()
  if (k === 'escape') { menu.hidden = true; stopSample() }
  if (k === 'f5' || mod && ['s','enter','y','z'].includes(k)) {
    e.preventDefault()
    try {
      if (k === 'f5') return play(e.shiftKey ? S.start(p, scene(), lineIndex) : undefined)
      if (k === 's') return save('project').catch(problem)
      if (k === 'enter') return insertLine(false)
      undo(k === 'y' || e.shiftKey)
    } catch (error) { problem(error) }
  }
})
// Original three-way drop zones from gal-studio.dragPosition.
function dragPosition(event) {
  const r = $('#preview').getBoundingClientRect()
  const fraction = Math.max(0, Math.min(.999,(event.clientX - r.left) / Math.max(1,r.width)))
  return S.positions[Math.floor(fraction * 3)]
}
let dragged
document.addEventListener('dragstart', e => {
  const row = e.target.closest('[data-scene]'), media = e.target.closest('.tile-inner')
  if (row) dragged = { scene: Number(row.dataset.scene) }
  else if (media) dragged = { id: media.dataset.id }
  else return
  e.dataTransfer.setData('text/plain', media?.dataset.id || 'scene')
})
function clearDrop() { $$('.drag-over').forEach(x => x.classList.remove('drag-over')) }
document.addEventListener('dragover', e => {
  if (playing || modal.open) return
  e.preventDefault()
  const zone = e.target.closest('[data-drop],#preview,[data-scene]')
  clearDrop()
  zone?.classList.add('drag-over')
})
document.addEventListener('dragend', () => { dragged = undefined; clearDrop() })
document.addEventListener('drop', e => {
  e.preventDefault()
  clearDrop()
  const from = dragged
  dragged = undefined
  if (playing || modal.open) return
  const zone = e.target.closest('[data-drop],#preview,[data-scene]')
  if (!zone) return
  if (zone.dataset.scene !== undefined) {
    if (from?.scene !== undefined) moveScene(from.scene,Number(zone.dataset.scene))
    return
  }
  if (zone.id === 'preview') slot = dragPosition(e)
  else if (zone.dataset.pos) slot = zone.dataset.pos
  if (from?.id) return applyMedia(assets.get(from.id),true)
  if (e.dataTransfer.files.length) {
    const type = zone.dataset.drop || (e.dataTransfer.files[0].type.startsWith('audio') ? 'music' : 'background')
    upload(type,zone.classList.contains('library'),[...e.dataTransfer.files]).catch(problem)
  }
})
document.addEventListener('visibilitychange', () => {
  if (!p) return
  audio.visibility()
  if (document.hidden) { stopSample(); if (markNumber) storeDraft() }
})
async function init() {
  $$('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon) })
  Visual.mount($('#preview'))
  try {
    const restored = await Files.draft()
    loadProject(restored || demo())
  } catch (error) {
    draftFailed = true
    loadProject(demo())
    status('本地草稿不可用', 'TriangleAlert')
    problem(error)
  }
}
init()
