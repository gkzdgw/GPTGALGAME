const sectionTitle = (glyph, text, right = '') => `<h3>${icon(glyph,16)}${text}<span class="stretch"></span>${right}</h3>`
const mediaField = type => ({ background: 'backgroundAsset', music: 'bgm', cg: 'cgAsset', sound: 'sfx', portrait: S.stageFields[slot] })[type]
const mediaNone = type => type === 'music' ? 'stop' : 'none'
const mediaRows = type => p.assets.filter(a => a.type === type)
const uploadButton = type => act('upload','Upload','导入' + S.kinds[type], '', 'square', `data-type="${type}"`)
const listenButton = a => act('sample','Play','试听 ' + a.name,'','square listen', `data-id="${a.id}"`)
function assetSelect(type, none) {
  const key = mediaField(type)
  const inherited = ['bgm', 'backgroundAsset'].includes(key) && lineIndex > 0
  const list = [[mediaNone(type), none], ...mediaRows(type).map(a => [a.id, a.name])]
  if (inherited || line()[key] === 'inherit') list.unshift(['inherit', lineIndex ? '沿用上一句' : none])
  return select('media', list, line()[key], S.kinds[type], `data-type="${type}"`)
}
function stagePanel() {
  const l = resolved(), bg = assets.get(l.backgroundAsset), k = S.stageFields[slot]
  const sprite = assets.get(l[k]), music = assets.get(l.bgm), sound = assets.get(l.sfx)
  return `<section>
    ${sectionTitle('Image', '场景背景', uploadButton('background'))}
    <div class="media-row" data-drop="background">
      <button class="bg-thumb" data-action="pick" data-type="background" title="选择背景">${bg ? `<img alt="" data-image="${bg.id}">` : icon('Plus')}</button>
      ${assetSelect('background','无背景')}</div>
    </section>
    <section>
    ${sectionTitle('UsersRound', '角色立绘', uploadButton('portrait'))}
    <div class="slots">${S.positions.map(pos => {
      const actor = assets.get(l[S.stageFields[pos]])
      return `<div class="slot ${pos === slot ? 'active' : ''}" data-drop="portrait" data-pos="${pos}">
        <button class="portrait" data-action="slot" data-pos="${pos}" title="${h(actor ? actor.name : '选择' + slotNames[pos] + '立绘')}">
          ${actor ? `<img data-image="${actor.id}" alt="">` : icon('Plus', 20)}
          <small>${slotNames[pos]}</small>
        </button>${actor ? act('clearSlot','X','清除' + slotNames[pos] + '立绘','','slot-x',`data-pos="${pos}"`) : ''}</div>`
    }).join('')}</div>
    <div class="media-row">${assetSelect('portrait','无立绘')}${act('pick','Images','选择立绘','','square', 'data-type="portrait"')}</div>
    ${sprite ? `<div class="scale">缩放 <input type="range" min="40" max="220" data-field="scale" aria-label="立绘缩放" value="${l[k+'Scale']}"><output>${l[k+'Scale']}%</output>
      <label><input type="checkbox" data-field="dim" ${l[k+'Opacity'] === .5 ? 'checked' : ''}>半透明</label></div>` : ''}
    </section>
    <section>
      ${sectionTitle('Music2', '背景音乐', uploadButton('music'))}
      <div class="media-row" data-drop="music">${music ? listenButton(music) : icon('Music',18)}${assetSelect('music','停止音乐')}</div>
      ${sectionTitle('AudioLines','音效', uploadButton('sound'))}
      <div class="media-row" data-drop="sound">${sound ? listenButton(sound) : icon('AudioLines',18)}${assetSelect('sound','无音效')}</div>
    </section>
    <section>
      ${sectionTitle('Sparkles','画面效果')}
      ${select('effect',Object.entries(S.effects),l.effect,'画面效果')}
      ${sectionTitle('Images', 'CG 插画', uploadButton('cg'))}
      <div class="media-row" data-drop="cg">${assetSelect('cg','不显示 CG')}</div>
      ${l.cgAsset !== 'none' ? '<small>本句 CG 会覆盖场景背景与立绘。</small>' : ''}
    </section>
    <section><button class="btn border full" data-action="propagate" title="覆盖本段后续对白的背景、立绘与音乐">${icon('CopyCheck')}同步舞台到后续对白</button></section>`
}
function tiles(type, pick = false) {
  return mediaRows(type).map(a => `<div class="tile">
    <button class="tile-inner" draggable="true" data-action="apply" data-id="${a.id}" title="应用「${h(a.name)}」到当前句">
      <span class="tile-cover ${type}">${Files.audio(type) ? icon('AudioLines',28) : `<img data-image="${a.id}" draggable="false" alt="">`}</span>
      <span class="tile-name">${h(a.name)}</span></button>
    ${Files.audio(type) ? listenButton(a) : ''}
    ${pick ? '' : act('assetMenu','Ellipsis','素材操作','','square tile-menu',`data-id="${a.id}"`)}</div>`).join('')
}
function libraryPanel() {
  return `<section class="library" data-drop="${filter}">
    <div class="filters">${Object.entries(S.kinds).map(([kind, label]) =>
      act('filter', null, label, label, filter === kind ? 'active' : '', `data-type="${kind}"`)).join('')}</div>
    <button class="btn border full" data-action="upload" data-type="${filter}" data-library="1">${icon('Upload',16)}导入${S.kinds[filter]}</button>
    <p class="muted">${filter === 'portrait' ? '点击应用到' + slotNames[slot] + '，或拖到舞台左、中、右。' : '点击应用到当前句。也可以拖放本地文件导入。'}</p>
    <div class="tiles">${tiles(filter)}</div></section>`
}
let picking = ''
function pickMedia(type) {
  picking = type
  const pos = type === 'portrait' ? slotNames[slot] : ''
  dialog('选择' + pos + S.kinds[type],
    `<div class="tiles">${tiles(type, true)}<button type="button" class="asset-add" data-action="upload" data-type="${type}">${icon('Plus')}导入${S.kinds[type]}</button></div>`,
    null, null, false, () => { picking = '' })
  fillImages(modal)
}
function assign(type, value, target = line()) {
  const key = mediaField(type)
  target[key] = value
  if (type === 'portrait') target[key + 'Opacity'] = 1
  if (type === 'background') target.cgAsset = 'none'
}
function applyMedia(a, name) {
  stopSample()
  if (modal.open) closeDialog()
  change(() => assign(a.type, a.id))
  if (name) notify('已将「' + a.name + '」应用到第 ' + (lineIndex + 1) + ' 句')
}
async function upload(type, onlyLibrary, files = null) {
  const project = p, target = line(), position = slot
  const selected = files || await Files.picker(Files.extensions(type), true)
  if (!selected.length) return
  const imported = []
  for (const file of selected) imported.push(await Files.importAsset(file, type))
  if (project !== p || (!onlyLibrary && target !== line())) throw Error('编辑位置已更改，请重新导入。')
  closeDialog()
  change(() => {
    slot = position
    p.assets.push(...imported)
    imported.forEach(a => assets.set(a.id, a))
    if (!onlyLibrary) assign(type, imported[0].id)
  })
  notify('已导入 ' + imported.length + ' 份素材' + (onlyLibrary ? '' : '，第一份已应用到当前句'))
}
function flowPanel() {
  const { flow: f, change: c } = scene()
  const titles = { next: '顺序播放下一段，最后一段自动结束。', end: '播放完最后一句后，进入结局画面。' }
  const target = (key, value, tag, extra = '') => select(key, destinations(), value, tag, extra)
  function effectFields(c, i) {
    const attrs = i === undefined ? '' : `data-option="${i}"`
    return `<div class="pair">${select('changeVar', [['', '不改变数值'], ...variableList()], c.variable, '改变的变量', attrs)}
      ${field('delta', c.delta, '增减值', `type="number" step="any" ${attrs} ${!c.variable ? 'disabled' : ''}`)}</div>`
  }
  let controls = ''
  if (f.type === 'jump') controls = `<label>跳转到${target('target', f.target, '跳转到')}</label>`
  if (f.type === 'choice') {
    controls = f.options.map((o, i) => `<div class="option">
      <div class="option-title">选项 ${i + 1}<span class="stretch"></span>
      ${f.options.length > 2 ? act('removeOption','Trash2','删除选项','','square',`data-option="${i}"`) : ''}</div>
      ${field('optionText',o.text,'选项文字',`data-option="${i}"`)}
      <label>选择后跳转到${target('optionTarget',o.target,'选项目标',`data-option="${i}"`)}</label>
      <label>变量增减${effectFields(o,i)}</label></div>`).join('') +
      act('addOption','Plus','添加选项','添加选项','btn full border')
  }
  if (f.type === 'if') {
    controls = `<div class="condition">
      <label><b>IF</b>　如果满足${select('variable',variableList(),f.variable,'条件变量')}</label>
      <div class="pair">${select('op',Object.keys(S.operators).map(k => [k,k]),f.op,'比较方式')}${field('value',f.value,'条件数值','type="number" step="any"')}</div>
      <label class="yes">成立时跳转到${target('yes',f.yes,'成立时跳转到')}</label>
      <label class="no">否则跳转到${target('no',f.no,'否则跳转到')}</label></div>`
  }
  return `<section class="flow-panel">
    ${sectionTitle('GitFork','剧情结束后', act('overview','Workflow','剧情路线图'))}
    ${select('type',Object.entries(S.tags),f.type,'分支类型')}
    ${controls || `<p class="muted">${titles[f.type]}</p>`}
    </section><section>
    ${sectionTitle('Variable','本段数值变化')}
    ${effectFields(c)}
    <p class="muted">离开本段时先结算，再判断条件。填负数可扣减。</p>
    </section><section>
    ${sectionTitle('SlidersHorizontal','全局变量',act('variables','Pencil','管理变量','管理','subtle blue'))}
    ${p.variables.map(v => `<div class="var-row"><span>${h(v.name)}</span><small>初始值　${v.initial}</small></div>`).join('')}</section>`
}
function flowType(type) {
  const next = p.scenes[index + 1]?.id || 'end', other = p.scenes[index + 2]?.id || 'end'
  if (type === 'if') return { type, variable: p.variables[0].id, op: '>=', value: 10, yes: next, no: other }
  if (type === 'choice') return { type, options: [S.makeOption(next, '选项一'), S.makeOption(other, '选项二')] }
  if (type === 'jump') return { type, target: next }
  return { type }
}
function editVariables() {
  let vars = structuredClone(p.variables)
  function rows() {
    $('#varTable').innerHTML = vars.map((v,i) => `<div class="var-edit">
      <input name="n${i}" value="${h(v.name)}" placeholder="变量名" aria-label="变量名" maxlength="48" required>
      <input name="v${i}" value="${v.initial}" type="number" step="any" aria-label="初始值" required>
      <button type="button" class="square" data-remove="${i}" aria-label="删除变量">${icon('Trash2',15)}</button></div>`).join('')
  }
  function sync() {
    const data = new FormData(modal.querySelector('form'))
    vars.forEach((v,i) => { v.name = data.get('n' + i).trim(); v.initial = Number(data.get('v' + i)) })
  }
  dialog('管理变量', `<p>填写变量名和游戏开始时的数值。</p><div id="varTable"></div><button type="button" class="btn border" id="newVar">${icon('Plus')}添加变量</button>`, '应用', () => {
    sync()
    S.validate({ ...p, variables: vars })
    change(() => { p.variables = vars })
  })
  rows()
  $('#newVar').onclick = () => { sync(); vars.push({ id:S.id(), name:'', initial:0 }); rows(); $('#varTable .var-edit:last-child input').focus() }
  $('#varTable').onclick = e => {
    const b = e.target.closest('[data-remove]')
    if (!b) return
    sync()
    const i = Number(b.dataset.remove)
    if (vars.length <= 1) return problem('请保留至少一个变量。')
    if (p.scenes.some(s => [s.flow, s.change, ...(s.flow.options || [])].some(c => c.variable === vars[i].id))) return problem('此变量正在剧情中使用，请先解除引用。')
    vars.splice(i, 1)
    rows()
  }
}
function overview() {
  const seen = new Set(), stack = [p.scenes[0]]
  while (stack.length) {
    const s = stack.pop()
    if (!s || seen.has(s.id)) continue
    seen.add(s.id)
    for (const id of S.targets(p,s)) stack.push(p.scenes.find(s => s.id === id))
  }
  const rows = p.scenes.map((s, i) => {
    const f = s.flow
    const links = S.targets(p, s).map((id, j) => {
      const o = f.options?.[j]
      const label = o ? o.text + (o.variable ? ' · ' + variableName(o.variable) + ' ' + signed(o.delta) : '') :
        f.type === 'if' ? (j ? '否则' : direction(f)) : S.tags[f.type]
      return `<div><span>${h(label)}</span>${icon('ArrowRight',15)}<b>${h(destination(id))}</b></div>`
    }).join('')
    return `<button class="route" data-action="route" data-index="${i}"><span>${pad(i)}　${h(s.name)}
      ${!seen.has(s.id) ? '<small>未接入主线</small>' : ''}</span><div>${links}</div></button>`
  }).join('')
  dialog('剧情路线图', `<p>游戏从第一段开始。点击任意一行编辑它的分支。</p>${rows}`, null, null, true)
}
