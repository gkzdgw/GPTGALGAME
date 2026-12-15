const Files = (() => {
  let db
  async function draft(project) {
    if (!db) db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('qingfan-studio', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('project')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    return new Promise((resolve, reject) => {
      const tx = db.transaction('project', project ? 'readwrite' : 'readonly')
      const table = tx.objectStore('project')
      const req = project ? table.put(project, 'draft') : table.get('draft')
      tx.oncomplete = () => resolve(req.result)
      tx.onabort = () => reject(tx.error)
    })
  }
  const clean = name => name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim().slice(0, 72) || 'GalGame'
  const jsonForHTML = p => JSON.stringify(p).replaceAll('<', '\\u003c')
  function playerHTML(p) {
    const content = document.getElementById('sharedCode').textContent
    return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; media-src data:; base-uri 'none'; form-action 'none'">
      <title>${Visual.esc(p.name)}</title><style>${document.getElementById('sharedStyle').textContent}</style></head>
      <body><script type="application/json" id="story">${jsonForHTML(p)}</script>
      <script>${content}\nlaunchGame(Story.validate(JSON.parse(document.getElementById("story").textContent), true))</script></body></html>`
  }
  async function save(p, kind) {
    const name = clean(p.name)
    if (kind === 'win') return window.nativeStudio.pack(JSON.stringify(p))
    const file = name + (kind === 'project' ? '.qfan' : '.html')
    const text = kind === 'project' ? JSON.stringify(p) : playerHTML(p)
    if (window.nativeStudio) return window.nativeStudio.save(file, text)
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([text], { type: kind === 'project' ? 'application/json' : 'text/html;charset=utf-8' }))
    link.download = file
    link.href = url
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
    return file
  }
  function picker(accept, multiple = false) {
    return new Promise(resolve => {
      const input = document.getElementById('file')
      input.value = ''
      input.multiple = multiple
      input.accept = accept
      input.onchange = () => resolve([...input.files])
      input.oncancel = () => resolve([])
      input.click()
    })
  }
  const mediaTypes = {
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif',
    wav: 'audio/wav', mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4', flac: 'audio/flac'
  }
  const audio = type => type === 'music' || type === 'sound'
  const extensions = type => Object.keys(mediaTypes).filter(k => audio(type) === mediaTypes[k].startsWith('audio')).map(k => '.' + k).join(',')
  async function importAsset(file, type) {
    const ext = file.name.split('.').pop().toLowerCase()
    if (!extensions(type).split(',').includes('.' + ext)) throw Error('文件类型不支持，请选择 ' + extensions(type))
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(Error('无法读取文件。'))
      reader.readAsDataURL(file.slice(0, file.size, mediaTypes[ext]))
    })
    const element = audio(type) ? new Audio() : new Image()
    await new Promise((resolve, reject) => {
      const fail = () => reject(Error('当前设备不能播放或显示「' + file.name + '」。请检查文件或转换格式。'))
      const timeout = setTimeout(fail, 15000)
      element.onerror = () => { clearTimeout(timeout); fail() }
      element.onload = element.onloadeddata = () => { clearTimeout(timeout); resolve() }
      element.src = data
    })
    element.removeAttribute('src')
    return { id: Story.id(), name: file.name.replace(/\.[^.]+$/, ''), type, data }
  }
  return { draft, playerHTML, save, picker, importAsset, audio, extensions }
})()
