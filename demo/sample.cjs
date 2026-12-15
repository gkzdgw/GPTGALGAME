const fs = require('node:fs')
const path = require('node:path')
const S = require('../src/core.js')

module.exports = () => {
  const project = S.blank('夏末的单程票')
  project.id = 'summer-ticket-1'
  project.variables = [{ id: 'heart', name: '好感度', initial: 0 }]
  project.assets = [
    ['station', '晴空车站', 'background', 'image/webp'],
    ['dusk', '灯塔落日', 'background', 'image/webp'],
    ['sora', '夏澄 · 微笑', 'portrait', 'image/webp'],
    ['tide', '潮汐来信', 'music', 'audio/wav'],
    ['glass', '玻璃风铃', 'sound', 'audio/wav']
  ].map(([id, name, type, mime]) => {
    const bytes = fs.readFileSync(path.join(__dirname, id + '.' + mime.split('/')[1]))
    return { id, name, type, data: 'data:' + mime + ';base64,' + bytes.toString('base64') }
  })
  function scene(id, name, background, script, flow) {
    const lines = script.map(([speaker, text, extra], i) => ({
      ...S.makeLine(), speaker, text, portraitCenter: 'sora', portraitCenterScale: 122,
      ...(!i ? { backgroundAsset: background, bgm: 'tide' } : {}), ...extra
    }))
    return { ...S.makeScene(name), id, lines, flow }
  }
  project.scenes = [
    scene('platform', '海风里的重逢', 'station', [
      ['夏澄', '你终于来啦。还记得我们约好，要一起去看灯塔吗？', { sfx: 'glass' }],
      ['', '风铃响了一声。她把两张晒得发白的车票摊在手心。'],
      ['我', '八月三十一日。你还留着去年的票？'],
      ['夏澄', '准确地说，是去年的两张单程票。今年要不要把回程补上？']
    ], { type: 'choice', options: [
      { ...S.makeOption('walk', '把我的那张也拿出来'), variable: 'heart', delta: 10 },
      S.makeOption('wait', '先去看看末班车的时间')
    ] }),
    scene('walk', '两张旧车票', 'station', [
      ['我', '巧了，我这张也一直放在钱包里。'],
      ['夏澄', '那你收好。今年的回程，我请客。'],
      ['', '她牵起我的手，拉着我跑下了站台。', { portraitCenter: 'none' }]
    ], { type: 'jump', target: 'tower' }),
    scene('wait', '末班车时刻表', 'station', [
      ['我', '六点四十开车。我们剩下四十分钟。'],
      ['夏澄', '嗯，够走到灯塔了。'],
      ['', '她把车票叠好，悄悄收回了口袋。', { portraitCenter: 'none' }]
    ], { type: 'next' }),
    scene('tower', '灯塔下的约定', 'dusk', [
      ['', '天色一点点暗下来，灯塔的第一束光越过海面。', { effect: 'fade', portraitCenter: 'none' }],
      ['夏澄', '其实，我明天就要搬走了。'],
      ['我', '那……明年呢？']
    ], { type: 'if', variable: 'heart', op: '>=', value: 10, yes: 'together', no: 'alone' }),
    scene('together', '下一站，与你', 'dusk', [
      ['夏澄', '明年？明年换你来我的城市接我吧。', { effect: 'soft-glow' }],
      ['', '她在旧票背后写下一串地址，又添了两个小字。'],
      ['夏澄', '【往返】。这次可别买错了。', { sfx: 'glass' }]
    ], { type: 'end' }),
    scene('alone', '迟到的回信', 'station', [
      ['', '她说再见的时候，末班车刚好进站。', { portraitCenter: 'none', effect: 'fade' }],
      ['', '一年后，我收到一张没有署名的明信片。', { portraitCenter: 'none' }],
      ['', '背面贴着两张回程票。日期是昨天。', { portraitCenter: 'none', bgm: 'stop', sfx: 'glass' }]
    ], { type: 'end' })
  ]
  return S.publish(project)
}
