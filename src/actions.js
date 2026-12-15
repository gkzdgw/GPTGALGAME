function play(start) {
  S.validate(p, true)
  listen = false
  audio.close()
  stopSample()
  listenIcon()
  playing = true
  $('#studio').inert = true
  launchGame(p, { start, onClose() { playing = false; $('#studio').inert = false } })
}
function testOptions() {
  dialog('指定起点试玩', `<label>选择剧情<select name="scene">${options(destinations().slice(0,-1), scene().id)}</select></label>
    <p>试玩初值只对本次生效。</p>${p.variables.map(v => `<label>${h(v.name)}<input name="v-${v.id}" type="number" step="any" value="${v.initial}" required></label>`).join('')}`, '开始试玩', data => {
    const values = Object.fromEntries(p.variables.map(v => [v.id, Number(data.get('v-' + v.id))]))
    play(S.start(p, p.scenes.find(s => s.id === data.get('scene')), 0, values))
  })
}
async function save(kind) {
  if (saving) return
  const game = kind === 'project' ? p : S.publish(p)
  saving = true
  closeDialog()
  if (kind === 'win') {
    $('[data-action=export]').disabled = true
    $('[data-action=export]').innerHTML = icon('Loader') + '正在打包…'
  }
  try {
    const path = await Files.save(game, kind)
    if (path) notify((kind === 'project' ? '工程已保存　' : '打包完成　') + path)
  } finally {
    saving = false
    $('[data-action=export]').disabled = false
    $('[data-action=export]').innerHTML = icon('Package') + '打包发布'
  }
}
function showExport() {
  const game = S.publish(p)
  const bytes = game.assets.reduce((n,a) => n + a.data.length * .75, 0)
  dialog('打包发布', `<p>「${h(game.name)}」含 ${p.scenes.length} 段剧情，使用 ${game.assets.length} 份素材（${(bytes / 1048576).toFixed(1)} MB）。不会导出未使用的素材。</p>
    <button class="export-row" data-action="web">${icon('Globe',25)}<span><b>离线游戏　.HTML</b><small>一个文件包含画面、音乐和剧情。用现代浏览器打开即可游玩。</small></span>${icon('Download')}</button>
    ${window.nativeStudio ? `<button class="export-row" data-action="win">${icon('Monitor',25)}<span><b>Windows 免安装包　.ZIP</b><small>自带 64 位运行环境。完整解压后，双击 Play.exe 即可游玩。</small></span>${icon('Download')}</button>` :
    '<p>若需要自带 Play.exe 的 Windows ZIP，请使用晴帆桌面版打开保存的工程。</p>'}
    <p>发布前请另存可编辑的工程文件，并确认有权分发所选素材。</p>`)
}
function importText() {
  dialog('导入对白文本', `<p>每行一句，支持「【姓名】台词」或「姓名：台词」。无署名的文字作为旁白。</p>
    <textarea name="script" rows="8" placeholder="【夏澄】听见风铃了吗？&#10;我抬头望向站台。"></textarea>
    <div class="inline"><button type="button" id="openTxt" class="btn border">${icon('FileText')}选择 TXT</button>
    <select name="where"><option value="after">插到当前句后</option><option value="append">追加至本段末尾</option><option value="replace">替换本段对白</option></select></div>`,
    '导入', data => {
      const lines = scene().lines, where = data.get('where')
      const at = where === 'replace' ? 0 : where === 'append' ? lines.length : lineIndex + 1
      const basis = S.resolve(lines, Math.max(0, at - 1))
      const parsed = S.parse(data.get('script'), allSpeakers()).map(row => ({ ...S.makeLine(basis), ...row }))
      if (!at) Object.assign(parsed[0], { bgm:basis.bgm, backgroundAsset:basis.backgroundAsset })
      change(() => {
        if (where === 'replace') scene().lines = parsed
        else lines.splice(at,0,...parsed)
        lineIndex = at
      }, true)
    })
  $('#openTxt').onclick = async () => {
    const [file] = await Files.picker('.txt')
    if (file) modal.querySelector('textarea').value = await file.text()
  }
}
function moveScene(from, to) {
  if (from === to || !p.scenes[to]) return
  change(() => {
    p.scenes.splice(to, 0, p.scenes.splice(from, 1)[0])
    index = to
    lineIndex = 0
  }, true)
}
function deleteScene(i) {
  const del = p.scenes[i]
  if (p.scenes.length === 1) return notify('请保留至少一段剧情。')
  const refs = p.scenes.filter(s => s !== del && s.flow.type !== 'next' && S.targets(p, s).includes(del.id))
  if (refs.length) return notify('「' + refs[0].name + '」仍跳转到本段，请先修改目标。')
  confirmAction('删除剧情', '删除「' + del.name + '」及其全部对白？可撤销。', '删除', () =>
    change(() => {
      p.scenes.splice(i,1)
      index = Math.max(0, Math.min(index - (i < index ? 1 : 0), p.scenes.length - 1))
      lineIndex = 0
    }, true))
}
function insertLine(copy) {
  change(() => {
    const next = copy ? structuredClone(line()) : S.makeLine(line())
    scene().lines.splice(++lineIndex, 0, next)
  },true)
  $('.script-row.selected textarea').focus()
}
function moveLine(i,direction) {
  const rows = scene().lines, j = i + direction
  if (j < 0 || j >= rows.length) return
  change(() => {
    const first = rows[0]
    ;[rows[i],rows[j]] = [rows[j],rows[i]]
    if (i === 0 || j === 0) restoreOpening(first)
    lineIndex = j
  },true)
}
function restoreOpening(old) {
  const first = scene().lines[0]
  for (const key of ['bgm','backgroundAsset']) if (first[key] === 'inherit') first[key] = old[key]
}
function help() {
  dialog('开始创作', `<div class="guide">
    <h3>01　写剧情</h3><p>左上角工程名可新建、打开或重命名工程。左下角添加剧情，拖动左侧剧情调整顺序。首段是游戏的起点。</p>
    <h3>02　编排舞台</h3><p>直接编辑台词及说话人，留空为旁白。【关键词】会高亮。点右侧上传图标导入素材，或把本地图片拖入立绘框。背景和音乐沿用到下次更换，新增对白沿用上一句的立绘。</p>
    <h3>03　设置分支</h3><p>右侧「分支」里给选项指定目标和好感度增减。在后续剧情选择「条件判断」，分别设置成立和不成立时的去向。可在路线图检查各段连接。</p>
    <h3>04　试玩和发布</h3><p>F5 从头试玩，Shift + F5 从当前句开始。点击试玩旁的箭头可指定变量初值。Ctrl + S 导出含素材的 .qfan 工程，打包发布导出玩家版。切换工程会替换当前本地草稿。</p>
    </div>`)
}
async function command(b, anchor) {
  const { action: cmd, type, id, pos } = b.dataset
  const i = Number(b.dataset.index ?? anchor?.dataset.index ?? index)
  const ai = id ?? anchor?.dataset.id
  switch (cmd) {
    case 'help': return help()
    case 'cancel': return closeDialog()
    case 'project': return openMenu(b,
      item('new', 'FilePlus2','新建工程') + item('open','FolderOpen','打开工程…') +
      item('save','Save','另存工程…') + '<hr>' + item('rename','Pencil','修改作品名') +
      item('demo','BookOpen','载入示例工程') + item('help','CircleHelp','使用帮助'))
    case 'rename': return nameDialog('修改作品名',p.name, name => change(() => { p.name = name }))
    case 'new': return nameDialog('新建工程','', name => loadProject(S.blank(name),true),'新工程将替换本地草稿。请先保存当前工程文件。')
    case 'open': {
      const [file] = await Files.picker('.qfan,.json')
      if (!file) return
      const loaded = S.validate(JSON.parse((await file.text()).replace(/^\uFEFF/,'')))
      return confirmAction('打开「' + loaded.name + '」','这会替换本地草稿。请确认现有修改已另存。','打开', () => loadProject(loaded,true))
    }
    case 'demo': return confirmAction('载入示例工程','恢复《夏末的单程票》，替换当前本地草稿？','载入', () => loadProject(demo(),true))
    case 'undo': case 'redo': return undo(cmd === 'redo')
    case 'save': return save('project')
    case 'export': return showExport()
    case 'web': case 'win': return save(cmd)
    case 'play': return play()
    case 'playHere': return play(S.start(p,scene(),lineIndex))
    case 'testMenu': return openMenu(b,item('play','Play','从头试玩') + item('playHere','FastForward','从当前句试玩') + item('testValues','SlidersHorizontal','指定剧情与变量…'))
    case 'testValues': return testOptions()
    case 'selectScene': return chooseScene(i)
    case 'sceneMenu': return openMenu(b,item('editName','Pencil','重命名') + item('copyScene','Copy','复制剧情') +
      item('upScene','ArrowUp','上移',!i ? 'disabled' : '') + item('downScene','ArrowDown','下移',i === p.scenes.length - 1 ? 'disabled' : '') +
      '<hr>' + item('deleteScene','Trash2','删除剧情'))
    case 'renameScene': case 'editName': return nameDialog('剧情名称',p.scenes[i].name,name => change(() => { p.scenes[i].name = name }))
    case 'copyScene': return change(() => {
      const copy = structuredClone(p.scenes[i])
      copy.id = S.id()
      copy.name += ' · 副本'
      p.scenes.splice(i + 1,0,copy)
      index = i + 1
      lineIndex = 0
    }, true)
    case 'upScene': return moveScene(i,i - 1)
    case 'downScene': return moveScene(i,i + 1)
    case 'deleteScene': return deleteScene(i)
    case 'addScene': return nameDialog('添加剧情','', name => {
      change(() => {
        query = $('#search').value = ''
        p.scenes.push(S.makeScene(name,resolved()))
        index = p.scenes.length - 1
        lineIndex = 0
        tab = 'stage'
      },true)
      $('.script-row.selected textarea').focus()
    }, '添加到列表末尾，沿用当前画面与音乐。')
    case 'overview': return overview()
    case 'route': closeDialog(); chooseScene(i); return changeTab('flow')
    case 'prev': return chooseLine(lineIndex-1,true)
    case 'nextLine': return chooseLine(lineIndex+1,true)
    case 'listen':
      stopSample()
      listen = !listen
      if (!listen) audio.close()
      return preview()
    case 'text': return importText()
    case 'addLine': case 'copyLine': return insertLine(cmd === 'copyLine')
    case 'selectLine': return chooseLine(Number(b.closest('[data-line]').dataset.line))
    case 'lineMenu':
      chooseLine(Number(b.closest('[data-line]').dataset.line))
      return openMenu(b,item('copyLine','Copy','复制此句') + item('upLine','ArrowUp','上移',!lineIndex ? 'disabled' : '') +
        item('downLine','ArrowDown','下移',lineIndex === scene().lines.length - 1 ? 'disabled' : '') +
        '<hr>' + item('deleteLine','Trash2','删除此句'))
    case 'upLine': case 'downLine': return moveLine(lineIndex,cmd === 'upLine' ? -1 : 1)
    case 'deleteLine': return change(() => {
      const removed = scene().lines.splice(lineIndex,1)[0]
      if (!scene().lines.length) scene().lines.push({ ...removed, text:'' })
      if (!lineIndex) restoreOpening(removed)
      lineIndex = Math.min(lineIndex,scene().lines.length-1)
    }, true)
    case 'stage': case 'flow': case 'assets': return changeTab(cmd)
    case 'variables': return editVariables()
    case 'addOption': return change(() => scene().flow.options.push(S.makeOption('end','新选项')))
    case 'removeOption': return change(() => scene().flow.options.splice(Number(b.dataset.option),1))
    case 'slot': {
      const open = slot === pos || line()[S.stageFields[pos]] === 'none'
      slot = pos
      inspector()
      if (open) pickMedia('portrait')
      return
    }
    case 'clearSlot': return change(() => { slot = pos; assign('portrait','none') })
    case 'filter': filter = type; return changeTab('assets')
    case 'pick': return pickMedia(type)
    case 'upload': return upload(type,!!b.dataset.library)
    case 'sample': return playSample(b)
    case 'apply': return applyMedia(assets.get(id),true)
    case 'propagate': {
      if (lineIndex + 1 === scene().lines.length) return notify('当前已是最后一句。')
      return confirmAction('同步舞台','将当前背景、音乐与立绘应用到本段所有后续对白，覆盖这些设置？','同步', () => change(() => {
        const template = S.makeLine(line())
        for (const l of scene().lines.slice(lineIndex+1)) {
          const { text, speaker, sfx, effect, cgAsset } = l
          Object.assign(l,template,{ text, speaker, sfx, effect, cgAsset })
        }
      }))
    }
    case 'assetMenu': return openMenu(b,item('assetRename','Pencil','重命名') + item('assetRemove','Trash2','删除素材'))
    case 'assetRename': return nameDialog('素材名称',assets.get(ai).name,name => change(() => {
      p.assets = p.assets.map(a => a.id === ai ? { ...a, name } : a)
      resetAudio()
    }))
    case 'assetRemove':
      if (S.referenced(p).has(ai)) return notify('有对白正在使用该素材，请先更换。')
      return change(() => { p.assets = p.assets.filter(a => a.id !== ai); resetAudio() })
  }
}
