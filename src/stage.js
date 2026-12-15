// Reusable scene layers from the GAL studio, with no external game configuration.
const Visual = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c])
  function icon(name, size = 17) {
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`
  }
  function mount(node) {
    node.innerHTML = `<img class="scene-bg" alt="" hidden>${Story.positions.map(position =>
      `<img class="actor" alt="" data-slot="${position}" hidden>`).join('')}
      <div class="atmosphere"></div>
      <div class="speech"><div class="who"></div><div class="words"></div><div class="continue">${icon('ChevronsDown', 21)}</div></div>`
  }
  // Preserve the original 【keyword】 convention without rendering user HTML.
  function paintText(node, text) {
    node.replaceChildren()
    for (const part of text.split(/(【[^】\n]+】)/g)) {
      if (/^【[^】\n]+】$/.test(part)) {
        const mark = document.createElement('strong')
        mark.textContent = part
        node.append(mark)
      } else node.append(document.createTextNode(part))
    }
  }
  function setImage(node, a) {
    node.hidden = !a
    if (!a) node.removeAttribute('src')
    else if (node.getAttribute('src') !== a.data) node.src = a.data
  }
  function draw(stage, assets, line) {
    const cg = assets.get(line.cgAsset)
    setImage(stage.querySelector('.scene-bg'), cg || assets.get(line.backgroundAsset))
    stage.classList.toggle('cg', !!cg)
    for (const img of stage.querySelectorAll('.actor')) {
      const key = Story.stageFields[img.dataset.slot]
      setImage(img, !cg && assets.get(line[key]))
      img.style.opacity = line[key + 'Opacity']
      img.style.height = line[key + 'Scale'] + '%'
    }
    const layer = stage.querySelector('.atmosphere')
    layer.dataset.effect = line.effect
    layer.replaceChildren()
    if (['rain', 'snow', 'petals'].includes(line.effect)) {
      for (let i = 0; i < 38; i++) {
        const particle = document.createElement('i')
        particle.style.left = Math.random() * 110 + '%'
        particle.style.animationDuration = (Math.random() + .75) * (line.effect === 'rain' ? .76 : 5) + 's'
        particle.style.animationDelay = -Math.random() * 9 + 's'
        layer.append(particle)
      }
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (line.effect === 'shake') stage.animate([{ translate: '-3px' }, { translate: '3px' }, { translate: '0px' }], { duration: 95, iterations: 4 })
      if (line.effect === 'fade') layer.animate([{ background: '#081426' }, { background: 'transparent' }], 580)
    }
    stage.querySelector('.who').textContent = line.speaker
    paintText(stage.querySelector('.words'), line.text)
  }

  // Adapted from gal-presentation.media: one persistent BGM and one one-shot
  // channel. Visibility changes must never restart an old sound effect.
  function media(assets, onError, initialVolume = .7) {
    let music, sound, musicId, volume = initialVolume
    const retired = new WeakSet()
    function release(a) {
      if (!a || retired.has(a)) return
      retired.add(a)
      a.onended = a.onerror = null
      a.pause()
      a.removeAttribute('src')
      a.load()
    }
    function adjust() {
      if (music) music.volume = volume * .65
      if (sound) sound.volume = volume
    }
    function start(audio, asset) {
      const fail = () => {
        if (retired.has(audio)) return
        release(audio)
        if (music === audio) musicId = music = null
        if (sound === audio) sound = null
        onError('无法播放「' + asset?.name + '」，请检查音频格式。')
      }
      audio.onerror = fail
      audio.play().catch(fail)
    }
    function play(id, loop) {
      const asset = assets.get(id)
      if (!asset) return null
      const a = new Audio(asset.data)
      a.loop = loop
      a.volume = loop ? volume * .65 : volume
      if (!document.hidden) start(a, asset)
      return a
    }
    function apply(line) {
      if (line.bgm !== musicId) {
        release(music)
        musicId = line.bgm
        music = play(musicId, true)
      }
      release(sound)
      sound = play(line.sfx, false)
      if (sound) {
        const current = sound
        current.onended = () => { release(current); if (sound === current) sound = null }
      }
    }
    function visibility() {
      if (document.hidden) {
        music?.pause()
        release(sound)
        sound = null
      } else if (music) start(music, assets.get(musicId))
    }
    function close() {
      release(music)
      release(sound)
      musicId = music = sound = null
    }
    return { apply, close, visibility, setVolume(v) { volume = v; adjust() } }
  }
  return { esc, icon, mount, paintText, draw, media }
})()
