/* The same player runs inside the studio, a standalone HTML file and the portable Windows package. */
function launchGame(project, opts = {}) {
  const { esc, icon } = Visual
  const testing = typeof opts.onClose === 'function'
  const host = document.createElement('div')
  host.className = 'game'
  host.tabIndex = -1
  document.body.append(host)
  host.innerHTML = `<div class="play-area">
      <div class="stage"></div>
      <div class="game-bar"></div><section class="game-choices" hidden></section>
      <div class="game-actions"></div>
    </div><section class="game-overlay" hidden></section><div class="game-toast" hidden></div>`
  host.focus()
  const $ = selector => host.querySelector(selector)
  const stage = $('.stage'), overlay = $('.game-overlay'), choices = $('.game-choices')
  const assets = new Map(project.assets.map(a => [a.id, a]))
  Visual.mount(stage)
  const saves = 'qingfan.game.' + (testing ? 'test.' : 'release.') + project.id + '.'
  let stored = true, tipTimer
  function hint(text) {
    const t = $('.game-toast')
    t.textContent = text
    t.hidden = false
    clearTimeout(tipTimer)
    tipTimer = setTimeout(() => t.hidden = true, 2600)
  }
  const audio = Visual.media(assets, hint)
  const history = []
  let state, scene, line, timer, speedTimer, auto = false, typing = false, mode = '', hide = false, volume = .7, speed = 32
  const btn = (action, glyph, text = '', title = text, cls = '') =>
    `<button class="${cls}" data-game="${action}" title="${esc(title)}" aria-label="${esc(title)}">${glyph ? icon(glyph) : ''}${esc(text)}</button>`
  const quit = () => testing ? btn('exit', 'X', '退出试玩') : ''
  function record(slot) {
    try {
      localStorage.setItem(saves + slot, JSON.stringify({ state, time: Date.now() }))
      if (slot !== 'auto') hint('已存入位置 ' + slot)
    } catch {
      if (stored || slot !== 'auto') hint('无法写入存档，请检查本地存储权限。')
      stored = false
    }
  }
  function read(slot) {
    try {
      const data = JSON.parse(localStorage.getItem(saves + slot))
      if (Story.validState(project, data?.state)) return data
    } catch {}
    return null
  }
  function clearTiming() {
    clearTimeout(timer)
    clearInterval(speedTimer)
    typing = false
  }
  function schedule() {
    clearTimeout(timer)
    if (auto && !typing && !mode && state.phase === 'line' && !document.hidden && !hide)
      timer = setTimeout(advance, Math.min(8000, Math.max(1400, line.text.length * 88)))
  }
  function finishText() {
    clearTiming()
    Visual.paintText($('.words'), line.text)
    schedule()
  }
  function showOverlay(name, html) {
    mode = name
    $('.play-area').inert = true
    clearTiming()
    auto = false
    overlay.hidden = false
    overlay.dataset.view = name
    overlay.innerHTML = html
    if (line) Visual.paintText($('.words'), line.text)
    bar()
  }
  function closeOverlay() {
    overlay.hidden = true
    $('.play-area').inert = false
    overlay.replaceChildren()
    mode = ''
    host.focus()
  }
  function title() {
    history.length = 0
    audio.close()
    state = scene = line = null
    Visual.draw(stage, assets, Story.resolve(project.scenes[0].lines, 0))
    choices.hidden = true
    const continued = read('auto')
    showOverlay('title', `<div class="game-title"><div class="title-mark">${icon('Waves', 36)}</div>
      <h1>${esc(project.name)}</h1><div class="menu-actions">
      ${btn('begin', 'Play', '开始游戏', '开始游戏', 'highlight')}
      ${continued ? btn('continue', 'Bookmark', '继续游戏') : ''}
      ${btn('load', 'FolderOpen', '读取存档')}${btn('settings', 'Settings2', '游戏设置')}${quit()}</div></div>`)
  }
  function bar() {
    if (mode) {
      $('.game-bar').replaceChildren()
      $('.game-actions').replaceChildren()
      return
    }
    $('.game-bar').innerHTML = !state ? '' : `<span class="scene-chip">${testing ? '试玩中　' : ''}${esc(scene.name)}</span>
      <span class="game-spacer"></span>${testing ? `<span class="scene-chip vars">${project.variables.map(v => esc(v.name) + ' ' + state.values[v.id]).join('　')}</span>` : ''}
      ${btn('screen', 'Maximize', '', '切换全屏')}${quit()}`
    $('.game-actions').innerHTML = !state ? '' : `${history.length ? btn('back', 'Undo2', '回退') : ''}
      ${btn('auto', auto ? 'Pause' : 'Play', auto ? '停止' : '自动')}
      ${btn('save', 'Save', '存档')}${btn('load', 'FolderOpen', '读档')}
      ${btn('settings', 'Settings2', '设置')}${btn('hide', 'EyeOff', '', '隐藏界面 (H)')}${btn('title', 'House', '', '返回标题')}`
  }
  function render(instant = false) {
    clearTiming()
    closeOverlay()
    scene = project.scenes.find(s => s.id === state.scene)
    line = Story.resolve(scene.lines, state.line)
    Visual.draw(stage, assets, line)
    choices.hidden = state.phase !== 'choice'
    if (state.phase === 'end') {
      showOverlay('end', `<div class="game-end"><small>◆　 E N D 　◆</small><h2>${esc(scene.name)}</h2>
        <div class="menu-actions">${btn('begin', 'RotateCcw', '重新开始')}${btn('title', 'House', '返回标题')}${quit()}</div></div>`)
      return
    }
    if (state.phase === 'choice') {
      auto = false
      choices.innerHTML = scene.flow.options.map((o, i) => btn('pick-' + i, '', o.text)).join('')
    } else {
      audio.apply(line)
      if (speed > 0 && !instant && line.text.length && line.text.length < 600) {
        const chars = Array.from(line.text)
        let n = 0
        typing = true
        const node = $('.words')
        node.textContent = ''
        speedTimer = setInterval(() => {
          node.textContent += chars[n++]
          if (n >= chars.length) finishText()
        }, speed)
      }
    }
    bar()
    record('auto')
    schedule()
  }
  function begin(start) {
    history.length = 0
    auto = false
    state = start
    render()
    if (state.phase === 'choice') audio.apply({ ...line, sfx: 'none' })
  }
  function advance(index) {
    if (mode || hide || !state) return
    if (typing) return finishText()
    const next = Story.advance(project, state, index)
    if (next === state) return
    history.push(state)
    if (history.length > 250) history.shift()
    state = next
    render()
  }
  function back() {
    if (!history.length) return
    auto = false
    state = history.pop()
    render(true)
    if (state.phase === 'choice') audio.apply({ ...line, sfx: 'none' })
  }
  function panel(name, heading, html) {
    showOverlay(name, `<div class="game-panel"><header><b>${heading}</b>${btn('dismiss', 'X', '', '关闭')}</header>${html}</div>`)
  }
  function slots(save) {
    const rows = (save ? [1, 2, 3, 4, 5, 6] : ['auto', 1, 2, 3, 4, 5, 6]).map(i => {
      const data = read(i)
      const s = data && project.scenes.find(s => s.id === data.state.scene)
      return `<button data-game="${save ? 'write' : 'read'}-${i}" ${!save && !s ? 'disabled' : ''}>
        <span>${i === 'auto' ? '自动' : '0' + i}</span><strong>${s ? esc(s.name) + ' · 第 ' + (data.state.line + 1) + ' 句' : '空存档'}</strong>
        <small>${s ? new Date(data.time).toLocaleString('zh-CN') : ''}</small></button>`
    }).join('')
    panel(save ? 'save' : 'load', save ? '保存进度' : '读取进度', `<div class="save-slots">${rows}</div>`)
  }
  function dismiss() {
    if (!state) return title()
    closeOverlay()
    bar()
  }
  function toggleHide() {
    hide = !hide
    host.classList.toggle('clean', hide)
    schedule()
  }
  function exit() {
    if (!testing) return
    clearTiming()
    clearTimeout(tipTimer)
    audio.close()
    if (document.fullscreenElement === host) document.exitFullscreen().catch(() => {})
    document.removeEventListener('visibilitychange', visibility)
    document.removeEventListener('keydown', key, true)
    host.remove()
    opts.onClose()
  }
  function action(k) {
    if (k === 'exit') return exit()
    if (k === 'begin') return begin(Story.start(project))
    if (k === 'continue') k = 'read-auto'
    if (k === 'title') return title()
    if (k === 'back') return back()
    if (k === 'hide') return toggleHide()
    if (k === 'auto') {
      auto = !auto
      bar()
      return schedule()
    }
    if (k === 'screen') {
      const result = document.fullscreenElement ? document.exitFullscreen() : host.requestFullscreen?.()
      return result?.catch(() => hint('当前窗口无法全屏。'))
    }
    if (k === 'dismiss') return dismiss()
    if (k === 'settings') {
      return panel('settings', '游戏设置', `<label>音量<input aria-label="音量" type="range" min="0" max="1" step=".01" value="${volume}" id="gameVolume"></label>
        <label>文字显示<select aria-label="文字显示" id="gameSpeed">${[[0,'立即显示'],[16,'快速'],[32,'标准'],[60,'缓慢']].map(([n,t]) => `<option value="${n}" ${speed === n ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <p>单击画面或按空格继续，← 回退，H 隐藏界面。选项出现时，也可以按数字键选择。</p>`)
    }
    if (k === 'save' || k === 'load') return slots(k === 'save')
    const [op, index] = k.split('-')
    if (op === 'pick') return advance(Number(index))
    if (op === 'read') {
      const data = read(index)
      if (data) return begin(data.state)
      return hint('存档已失效。')
    }
    if (op === 'write' && read(index)) return panel('confirm', '覆盖存档 ' + index + '？',
      `<div class="menu-actions">${btn('save', 'ArrowLeft', '取消')}${btn('overwrite-' + index, 'Save', '确认覆盖')}</div>`)
    if (op === 'write' || op === 'overwrite') { record(index); dismiss() }
  }
  function key(e) {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Escape') {
      if (document.fullscreenElement) return
      if (hide) return toggleHide()
      if (mode && !['title', 'end'].includes(mode)) return dismiss()
      if (testing) return exit()
      if (!mode) action('settings')
      return
    }
    if (mode || /INPUT|SELECT/.test(e.target.tagName)) return
    if ([' ', 'Enter'].includes(e.key) && e.target.closest('button')) return
    if (hide) return toggleHide()
    if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); advance() }
    if (e.key === 'ArrowLeft') back()
    if (e.key.toLowerCase() === 'h') toggleHide()
    if (state.phase === 'choice' && /^[1-9]$/.test(e.key)) advance(Number(e.key) - 1)
  }
  function visibility() { audio.visibility(); schedule() }
  document.addEventListener('visibilitychange', visibility)
  document.addEventListener('keydown', key, true)
  host.addEventListener('click', e => {
    if (hide) return toggleHide()
    const command = e.target.closest('[data-game]')
    if (command) action(command.dataset.game)
    else if (!mode && e.target.closest('.stage')) advance()
  })
  host.addEventListener('input', e => {
    if (e.target.id === 'gameVolume') { volume = Number(e.target.value); audio.setVolume(volume) }
    if (e.target.id === 'gameSpeed') speed = Number(e.target.value)
  })
  if (testing) begin(opts.start || Story.start(project))
  else title()
}
