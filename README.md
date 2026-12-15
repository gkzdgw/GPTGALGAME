# 晴帆 GalGame Studio

中文视觉小说编辑器。把角色、对白、舞台和选择支写进同一份剧情，在本地试玩，最后导出其他人能直接打开的游戏。

**[下载 Windows 编辑器](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan-Windows-x64.zip)　·　[下载单文件编辑器](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan.html)　·　[全部发行文件](https://github.com/gkzdgw/GPTGALGAME/releases/latest)**

![晴帆编辑器，左侧为剧情列表，中间是舞台预览和对白，右侧可设置背景、立绘、音乐及音效](docs/editor.jpg)

## 打开编辑器

| 文件 | 使用方法 |
| --- | --- |
| [Qingfan-Windows-x64.zip](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan-Windows-x64.zip) | Windows 10/11 x64。完整解压后双击 `Qingfan.exe`。可以导出 HTML 游戏和自带运行环境的 Windows ZIP。 |
| [Qingfan.html](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan.html) | 用桌面版 Chrome 或 Edge 打开，离线编辑、试玩和导出 HTML 游戏。 |
| [SummerTicket-Windows-x64.zip](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket-Windows-x64.zip) | 独立示例游戏。完整解压后双击 `Play.exe`。 |
| [SummerTicket.html](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket.html) | 下载后在浏览器里玩《夏末的单程票》。 |
| [SummerTicket.qfan](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket.qfan) | 可编辑的示例工程，包含全部测试素材。编辑器首次打开也会载入这份示例。 |

Windows 包内置 Electron，无需安装 Node.js 或启动服务器。请保留完整目录。发行包未做开发者代码签名，可通过同一发布页的 `SHA256SUMS.txt` 核对文件。编辑器为桌面键鼠设计，建议使用 1280 × 720 或更大的窗口。

## 写第一段剧情

1. 点击左上角作品名，选择「新建工程」。左下角「添加剧情」会在列表末尾插入新段落。第一段是游戏起点，拖动左侧列表可调整顺序。
2. 在「对白脚本」中直接输入说话人和正文。说话人留空即旁白。点「添加对白」在当前句后插入下一句，行尾的 `…` 可复制、移动或删除。`【关键词】` 会在正文中高亮。
3. 在「舞台」右侧点击上传图标，导入背景、透明立绘、音乐和音效。可以给左、中、右三个位置分别选择立绘，调整缩放和半透明。点击「素材库」里的图片或将其拖到舞台上也可以应用。
4. 在「分支」中设置段落结束后的动作。可顺序播放、跳转到指定剧情、显示选项、判断条件或结束游戏。左侧列表上方的路线图可查看目标与未接入主线的段落。
5. 按 **F5** 从头试玩，**Shift + F5** 从当前句开始。试玩按钮旁的下拉菜单可指定剧情和初始变量，便于单独测试 IF 的两种结果。
6. 按 **Ctrl + S** 将对白和全部素材另存为 `.qfan`。右上角「打包发布」生成玩家版，只包含剧情引用的素材。

本地自动保存只保留当前草稿。打开其他工程、新建、恢复示例或清理浏览器数据之前，请先另存工程文件。撤销用 Ctrl + Z，重做用 Ctrl + Y。Ctrl + Enter 可以快速添加对白。

### 批量导入

点击「导入文本」，可粘贴正文或选择 UTF-8 编码 TXT。支持「【姓名】台词」「姓名：台词」以及已用过的姓名单独占一行。可插到当前句之后、追加至本段末尾或替换本段。

```text
【夏澄】你还留着去年的票？
风铃响了一声。
我：这张一直放在钱包里。
```

背景和音乐可沿用本段上一句。新增对白会复制当前的立绘设置。需要批量覆盖后面的画面时，使用「同步舞台到后续对白」。CG 会在本句替代背景和立绘，音效只播放一次。

图片支持 PNG、JPG、WebP、GIF、AVIF。音频可导入 MP3、WAV、OGG、M4A、FLAC，取决于当前设备的解码支持。跨设备分发建议先测试目标环境。工程与单文件游戏把素材内嵌在内存中，长篇项目建议使用压缩后的图片和音乐，避免超大文件。

## 示例中的选择支和 IF

![《夏末的单程票》的两个选项](docs/choice.jpg)

第 01 段结束时显示两个选项。「把我的那张也拿出来」增加 10 点好感度，进入第 02 段。另一项保持原值，进入第 03 段。两个分支都在第 04 段汇合。

![在右侧分支面板配置好感度大于等于 10 时的两个目标](docs/condition.jpg)

第 04 段设置「条件判断」，变量为「好感度」，比较方式为 `>=`，阈值为 `10`。达标跳转到「下一站，与你」，否则进入「迟到的回信」。

- 在「全局变量 → 管理」可添加、改名或设置数值初始值。选项和剧情都可以改变变量，输入负数可以扣减。
- 一段剧情结束时先结算本段增减，再执行 IF 或选项增减。每次离开仅结算一次。支持 `>=`、`>`、`==`、`!=`、`<`、`<=`。
- 显式跳转按剧情 ID 记录，重排不改变目标。「顺序播放」始终接列表里的下一段，排到末尾时自然结束。
- 可以回到选择前更改决定。试玩和正式游戏使用独立的本机存档。播放器有自动档和六个手动档，移动 HTML 文件或更换设备后浏览器存档可能无法沿用。

## 给玩家

![独立示例标题画面](docs/title.jpg)

单击画面、空格、回车或 → 继续，← 回退，H 隐藏或恢复界面。出现选择支时可以直接点击或用数字键 1–9。底部可切换自动播放、存档、读档和文字速度。玩家版不需要编辑器。

## 从源码构建

使用 Node.js 22.12+ 或 Node.js 24。制作 Windows ZIP 需在 Windows x64 上运行。

```sh
npm ci
npm test
npm run build
npm run test:ui
npm start
npm run dist
node tests/windows.cjs
```

- `npm run build` 在 `dist` 生成单文件编辑器、示例游戏、可编辑工程和桌面应用目录。`npm start` 启动开发版，首次启动可能下载 Electron。先退出开发版再打包。
- `npm run dist` 生成两个 ZIP 和校验清单。也可将 `QINGFAN_RUNTIME` 指向已校验的同版本 Electron Windows x64 解压目录。
- UI 测试使用本机 Chrome 或 Edge，可用 `CHROME_BIN` 指定路径。Windows 测试将成品解压到独立目录，用隐藏窗口实际驱动保存、打包与通关。
- `src/core.js` 负责剧情、素材引用检查和跳转。`src/stage.js` 与 `src/player.js` 在编辑器与玩家版共用。`desktop/pack.cjs` 按清单封装运行环境和玩家内容。
- 本项目将原综合工作台中的 GAL 演示、逐句编辑、文本导入和舞台效果拆出，去掉了固定 NPC、主游戏状态和后台配置依赖。使用独立的 `.qfan` 工程格式，不直接读取原主游戏的配置及存档。

示例背景和立绘使用内置 imagegen 生成，[完整提示词](demo/prompts.md)保存在工程内。原创配乐和音效由 [tools/score.cjs](tools/score.cjs) 合成。图标来自 Lucide，图标许可随生成文件内嵌。桌面包内随附 Electron、Chromium 与打包依赖的许可文本。请仅发布有权分发的素材。
