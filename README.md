# 晴帆 GalGame Studio

**简体中文** · [English](README.en.md) · [版本记录](CHANGELOG.md) · [贡献指南](CONTRIBUTING.md) · [反馈 Bug](https://github.com/gkzdgw/GPTGALGAME/issues/new?template=bug_report.yml)

晴帆是一款中文视觉小说编辑器。在同一页写角色对白、布置舞台、设置选择支和好感度条件，按 F5 就能试玩。制作完成后，可以把游戏导出成一个离线 HTML 文件，或在 Windows 桌面版中打包成免安装 ZIP。

**[下载 Windows 编辑器](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan-Windows-x64.zip)　·　[下载单文件编辑器](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan.html)　·　[全部发行文件](https://github.com/gkzdgw/GPTGALGAME/releases/latest)**

## 项目截图

[![晴帆编辑器，左侧是剧情列表，中间是舞台预览和对白，右侧设置背景、立绘、音乐及音效](docs/editor.jpg)](docs/editor.jpg)

| 编辑器中设置好感度条件 | 游戏里选择下一步 |
| --- | --- |
| [![条件判断，设置好感度大于等于 10 和两个目标剧情](docs/condition.jpg)](docs/condition.jpg) | [![玩家面对两个选项，选择后进入不同路线](docs/choice.jpg)](docs/choice.jpg) |

以上为示例《夏末的单程票》的实际画面。点击图片查看大图，或查看[独立游戏标题画面](docs/title.jpg)。

## 打开编辑器

| 想做什么 | 下载 | 使用方法 |
| --- | --- | --- |
| 制作游戏并导出 Windows 包 | [Qingfan-Windows-x64.zip](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan-Windows-x64.zip) | Windows 10/11 x64。完整解压到一个新文件夹，双击 `Qingfan.exe`。支持 HTML 和 Windows ZIP 两种导出。 |
| 在浏览器里编辑 | [Qingfan.html](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan.html) | 下载后用桌面版 Chrome 或 Edge 打开。可离线编辑、试玩、保存工程及导出 HTML。 |
| 直接玩独立示例 | [SummerTicket-Windows-x64.zip](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket-Windows-x64.zip) | 完整解压后双击 `Play.exe`。 |
| 在浏览器里玩示例 | [SummerTicket.html](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket.html) | 下载后用浏览器打开，点击「开始游戏」。 |
| 拆解示例的分支 | [SummerTicket.qfan](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket.qfan) | 点击编辑器左上角作品名 →「打开工程…」。首次启动也会载入这份示例。 |

Windows 包内置 Electron，无需安装 Node.js 或启动服务器。请保留整个解压目录。桌面键鼠操作建议使用 1280 × 720 或更大的窗口。GitHub 的 `Source code` 是开发用源码，直接使用请下载上表中的文件。

**核对下载。** 首发 Windows 包未做开发者代码签名。可在下载目录打开 PowerShell，将下列输出与同一发行版的 [SHA256SUMS.txt](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SHA256SUMS.txt) 中对应文件的值对照。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\Qingfan-Windows-x64.zip
```

## 写第一段剧情

1. **新建工程。** 点击左上角作品名 →「新建工程」。第一段是游戏起点。左下角「添加剧情」会在列表末尾插入新段落，可拖动左侧列表调整顺序。
2. **编写对白。** 在「对白脚本」逐行输入说话人和正文，说话人留空即旁白。点「添加对白」在当前句后插入下一句，行尾的 `…` 可复制、移动或删除。`【关键词】` 会在正文中高亮。
3. **布置舞台。** 选中一句对白，在右侧「舞台」点上传图标，导入背景、透明立绘、音乐或音效。可以给左、中、右三个位置分别选择立绘，调整缩放和半透明。点击「素材库」里的图片或拖到舞台上也可以应用。
4. **连接剧情。** 在「分支」设置本段结束后的动作。可顺序播放、直接跳转、显示选择支、执行条件判断或进入结局。左侧列表上方的路线图可以检查各段去向和未接入主线的剧情。
5. **试玩。** 先填完各段的对白和选项文字。按 **F5** 从头开始，**Shift + F5** 从当前句开始。点「试玩」旁的下拉箭头可指定剧情和初始变量，便于单独测试条件的两种结果。
6. **保存并发布。** 按 **Ctrl + S** 另存 `.qfan` 工程，再点击右上角「打包发布」。先在新目录打开导出的 HTML 或解压后的 `Play.exe`，确认两条路线、图片和声音符合预期。

### 批量导入

点击「导入文本」粘贴正文或选择 UTF-8 编码的 TXT 文件。支持「【姓名】台词」「姓名：台词」以及已用过的姓名单独占一行。可插到当前句后、追加到本段末尾或替换本段。

```text
【夏澄】你还留着去年的票？
风铃响了一声。
我：这张一直放在钱包里。
```

### 图片、音乐和演出

- 图片支持 PNG、JPG、WebP、GIF、AVIF。音频支持导入 MP3、WAV、OGG、M4A、FLAC，实际播放取决于设备的解码支持。
- 背景和音乐可沿用本段上一句。新增对白会复制当前立绘。用「同步舞台到后续对白」批量覆盖本段后续的背景、音乐和立绘。
- CG 在当前句替代背景和立绘，音效播放一次。可选淡入、柔光、花瓣、细雨、飘雪或轻震。建议在目标设备上测试实际效果。
- 工程和 HTML 会内嵌媒体。长篇项目建议先压缩大图和音乐，降低打开、编辑与导出时的内存占用。

## 示例中的选择支和 IF

打开《夏末的单程票》，在第 01 段切到「分支」查看两个选项。第 02、03 段会在第 04 段汇合。

| 第 01 段的选择 | 好感度变化 | 途经剧情 | 第 04 段判断 `好感度 >= 10` |
| --- | --- | --- | --- |
| 把我的那张也拿出来 | +10 | 02 两张旧车票 | 成立，进入 05「下一站，与你」 |
| 先去看看末班车的时间 | 0 | 03 末班车时刻表 | 否则，进入 06「迟到的回信」 |

要复现这项判断，选择第 04 段 →「分支」→「条件判断」，变量选「好感度」，比较方式选 `>=`，阈值填 `10`，分别指定成立和否则的目标。用「指定剧情与变量…」从第 04 段以 `9` 和 `10` 各试玩一次，检查边界。直接从中途试玩不会自动补算之前的选择。

- 在「全局变量 → 管理」中添加、改名或设置数值初始值。输入负数可扣减。比较方式支持 `>=`、`>`、`==`、`!=`、`<`、`<=`。
- 离开剧情时先结算「本段数值变化」，再判断条件或应用所选选项的增减。显式跳转按剧情 ID 记录，重排不改变目标。「顺序播放」接列表下一段，排到末尾时自然结束。

## 工程、发布和存档

| 内容 | 保存位置和用途 |
| --- | --- |
| 本地草稿 | 编辑器只保留当前自动草稿。新建、切换工程、恢复示例或清理浏览器数据前，请先另存文件。 |
| `.qfan` | 可编辑工程，含全部剧情和整个素材库。换电脑继续制作时，带上这个文件。 |
| HTML 或 Windows ZIP | 给玩家的版本，保留全部剧情及其引用的素材。未接入主线的剧情也会保留，发布前移除私人内容并[检查素材授权](ASSETS.md)。 |
| 玩家进度 | 保存在当前设备。试玩和正式游戏的存档分开，含自动档和六个手动档。移动 HTML、换浏览器或换设备后可能无法沿用。 |

**常见问题**

- **试玩或打包被阻止。** 按提示检查空白台词、空选项和跳转目标。即使从当前句试玩，也会检查整个工程。
- **浏览器里找不到 Windows 打包。** 先用 Ctrl + S 保存工程，再用 Windows 编辑器打开同一份 `.qfan`。
- **图片或音频导入失败。** 确认文件能在目标设备上打开，尝试转换为 PNG 或 WAV 后重新导入。

## 给玩家

[![独立游戏《夏末的单程票》标题画面，含开始游戏、读取存档和游戏设置](docs/title.jpg)](docs/title.jpg)

| 场景 | 操作 |
| --- | --- |
| 编辑 | Ctrl + Enter 添加对白，Ctrl + Z 撤销，Ctrl + Y 重做，Ctrl + S 保存工程 |
| 试玩 | F5 从头开始，Shift + F5 从当前句开始，点击「退出试玩」回到编辑器 |
| 阅读 | 点击画面、空格、回车或 → 继续，← 回退，H 隐藏或恢复界面 |
| 选择与设置 | 点击选项或按数字键 1–9。底部可切换自动播放、存读档，在设置中调音量和文字速度。 |

## 从源码构建

使用 Node.js 22.12+ 或 Node.js 24 和 npm。先在本地克隆项目，安装锁定依赖，再运行测试并构建。

```sh
git clone https://github.com/gkzdgw/GPTGALGAME.git
cd GPTGALGAME
npm ci
npm test
npm run build
```

- 打开 `dist/Qingfan.html` 即可验证单文件版。`npm run build` 还会生成示例 HTML、可编辑工程和 `dist/app/` 桌面应用目录。
- `npm start` 启动桌面开发版，首次启动可能下载 Electron。`npm run test:ui` 使用 Chrome 或 Edge 测试已构建的 HTML，必要时通过 `CHROME_BIN` 指定浏览器路径。
- Windows x64 上退出开发版后运行 `npm run dist`，生成两份 ZIP 和校验清单。可将 `QINGFAN_RUNTIME` 指向已校验的同版本 Electron Windows x64 解压目录。`node tests/windows.cjs` 使用独立目录和隐藏窗口验证成品，需能调用 `tar`。
- [剧情引擎](src/core.js)负责工程校验和跳转。[舞台](src/stage.js)和[播放器](src/player.js)由编辑器与玩家版共用。[打包脚本](desktop/pack.cjs)按清单封装运行环境和游戏内容。

晴帆从原综合工作台拆出 GAL 演示、逐句编辑、文本导入和舞台效果，使用独立的 `.qfan` 格式，不直接读取原主游戏的配置及存档。

## 反馈与授权

请先[搜索现有 Issues](https://github.com/gkzdgw/GPTGALGAME/issues)，再[提交 Bug](https://github.com/gkzdgw/GPTGALGAME/issues/new?template=bug_report.yml)。提交前请移除私人台词、本机路径和个人资料。参与开发请阅读[贡献指南](CONTRIBUTING.md)。

自有代码与技术文档采用 [MIT](LICENSE)。示例图片由 imagegen 生成，保留[完整提示词](demo/prompts.md)。音乐与音效由[合成脚本](tools/score.cjs)生成。示例素材与剧情的使用范围见[素材说明](ASSETS.md)，图标、运行环境和依赖见[第三方许可](THIRD_PARTY_NOTICES.md)。
