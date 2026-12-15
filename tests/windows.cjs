const { _electron: electron } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const assert = require('node:assert/strict')
const S = require('../src/core.js')
const root = fs.mkdtempSync(path.resolve('dist','windows-'))
const errors = []
function extract(file, name) {
  const out = path.join(root,name)
  fs.mkdirSync(out)
  execFileSync('tar',['-xf',file,'-C',out],{windowsHide:true})
  return out
}
async function launch(executablePath, work) {
  const profile = fs.mkdtempSync(path.join(root,'profile-'))
  const app = await electron.launch({executablePath, args:['--headless','--user-data-dir=' + profile],timeout:25000})
  try {
    const page = await app.firstWindow({timeout:15000})
    page.setDefaultTimeout(9000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()) })
    assert.equal(await app.evaluate(({BrowserWindow}) => BrowserWindow.getAllWindows()[0].isVisible()),false)
    await work(page,app)
  } finally { await app.close() }
}
async function runGame(folder, high) {
  assert.deepEqual(fs.readdirSync(path.join(folder,'resources/app')).sort(),['index.html','main.cjs','package.json'])
  await launch(path.join(folder,'Play.exe'),async page => {
    const click = name => page.click('[data-game=' + name + ']')
    const go = async n => { for(let i = 0; i < n; i++) await page.keyboard.press('ArrowRight') }
    assert.equal(await page.evaluate(() => typeof window.nativeStudio),'undefined')
    await click('settings')
    await page.selectOption('#gameSpeed','0')
    await click('dismiss')
    await click('begin')
    await page.waitForFunction(() => [...document.images].every(img => img.hidden || img.naturalWidth))
    await go(4)
    await click(high ? 'pick-0' : 'pick-1')
    await go(9)
    assert.equal(await page.innerText('.game-end h2'), high ? '下一站，与你' : '迟到的回信')
    console.log('PASS Play.exe in',path.basename(folder),await page.innerText('.game-end h2'))
  })
}
async function main() {
  const studio = extract('dist/Qingfan-Windows-x64.zip','创作 工具')
  const target = path.join(root,'测试作品')
  await launch(path.join(studio,'Qingfan.exe'),async (page,app) => {
    const click = name => page.click('[data-action=' + name + ']')
    await page.waitForSelector('.scene-card')
    assert.equal(await page.locator('.scene-card').count(),6)
    // Select the temporary output path without touching system dialogs or the user's desktop.
    await app.evaluate(({dialog}, output) => {
      dialog.showSaveDialog = async (_win,options) => ({ canceled:false, filePath:output + '.' + options.filters[0].extensions[0] })
    },target)
    await page.fill('.selected [data-field=speaker]', '夏澄（测试）')
    await click('save')
    await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('.qfan'))
    assert.equal(S.publish(JSON.parse(fs.readFileSync(target + '.qfan'))).scenes[0].lines[0].speaker,'夏澄（测试）')
    await click('play')
    await page.waitForSelector('.game .stage')
    assert.equal(await page.innerText('.game .who'),'夏澄（测试）')
    await page.click('[data-game=exit]')
    await click('export')
    await click('web')
    await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('.html'))
    assert(fs.readFileSync(target + '.html','utf8').includes('夏澄（测试）'))
    await click('export')
    await click('win')
    await page.waitForFunction(() => !document.querySelector('[data-action=export]').disabled, null,{timeout:120000})
    console.log(await page.innerText('#toast'))
    assert(fs.existsSync(target + '.zip'))
    console.log('PASS native save, preview, HTML and ZIP export')
  })
  await runGame(extract(target + '.zip','导出的游戏'),true)
  await runGame(extract('dist/SummerTicket-Windows-x64.zip','发行示例'),false)
  assert.deepEqual(errors,[])
}
main().catch(e=>{ console.error(e);process.exitCode=1 })
