# 代码和素材的授权范围 · Code and asset licensing

[中文使用说明](README.md) · [English guide](README.en.md) · [MIT License](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)

## 使用晴帆制作自己的游戏

晴帆的自有软件代码和配套技术文档采用 [MIT 许可证](LICENSE)。例如，可以修改播放器、将它随游戏发布，或用晴帆制作商业游戏。再分发软件副本或其中的实质部分时，请保留版权声明和完整许可文本。你为游戏创作的剧情、图片和音频由你自行决定如何授权。

**示例素材另计。** 《夏末的单程票》随项目提供，供查看、学习和本地测试。这里没有授予将示例美术、音轨、剧情或截图作为素材包再发布，或移植到其他发行作品的额外许可。对外发布自己的游戏时，请替换这些示例内容，或事先取得相应许可。此说明不限制法律或其他有效许可已经赋予你的权利。

| 文件或内容 | 来源和适用范围 |
| --- | --- |
| `src/`、`desktop/`、`tests/`、`tools/` 和 `demo/sample.cjs` 中的程序逻辑 | 晴帆自有代码采用 MIT。实现沿用了作者早期工作台的文本导入、舞台和逐句编辑逻辑。本许可仅适用于本仓库中的自有代码与技术文档，未对原工作台或原游戏整体重新授权。 |
| `demo/station.webp`、`demo/dusk.webp`、`demo/sora.webp` | 使用内置 imagegen 根据[文字提示](demo/prompts.md)生成的两张背景和一张透明立绘，随后转为 WebP。未作为 MIT 素材发布。 |
| `demo/tide.wav`、`demo/glass.wav` | [合成脚本](tools/score.cjs)生成的配乐和风铃音效，未引用外部采样。脚本的程序实现采用 MIT，示例曲谱和录音另计。 |
| [示例数据](demo/sample.cjs)、`SummerTicket.qfan` 和游戏内嵌的示例内容 | 角色、对白、剧情及媒体按示例内容处理。改变文件格式不会改变授权范围。 |
| `docs/*.jpg` | 实际编辑器和示例游戏的截图，包含上述素材和界面图标，用于说明项目。 |
| 图标、运行环境和 npm 依赖 | 各自沿用[第三方许可](THIRD_PARTY_NOTICES.md)。 |

生成记录说明了美术的来源，不代表对其独占性或在所有地区的权利状态作出保证。有关生成结果的约定可参阅适用于相应账号的 [OpenAI 使用条款](https://openai.com/policies/terms-of-use/)或[服务协议](https://openai.com/policies/services-agreement/)。

### 发布前检查

1. 工程文件 `.qfan` 会保存整个素材库。玩家版会保留所有剧情及其引用的媒体，包括没有接入主线的剧情。发布前删除私人草稿、无权分发的台词和引用。
2. 从当前源码构建时，晴帆的 MIT 声明会写进 HTML 内的脚本和桌面应用代码。保留内嵌声明和随包提供的第三方许可文件。Windows 压缩包根目录的 `LICENSE` 属于 Electron。
3. `v1.0.0` 的附件发布早于这次仓库整理，未重新打包。如果再分发其中的晴帆软件或导出播放器，请一并提供本仓库的 [LICENSE](LICENSE)，例如另存为 `LICENSE-Qingfan.txt`，保留原有许可文件。

## Using Qingfan in your own game

The project’s own software and technical documentation are available under the [MIT License](LICENSE). You may adapt the player, ship it with a game, and use it commercially. Keep the copyright and permission notice with copies or substantial portions of the software. You choose how to license the original story and media you create.

**The sample content is separate.** *Summer Ticket* is included for inspection, learning and local testing. This repository grants no additional license to redistribute its art, audio, story or screenshots as an asset pack or reuse them in another published work. Replace them or obtain permission before releasing your own game. This statement does not limit rights available under applicable law or a separate license.

| Material | Source and scope |
| --- | --- |
| Program logic in `src/`, `desktop/`, `tests/`, `tools/` and `demo/sample.cjs` | MIT for Qingfan’s own code. The script importer, stage and line editor adapt earlier work by the same author. This grant does not relicense the original game or its full toolset. |
| `demo/station.webp`, `demo/dusk.webp` and `demo/sora.webp` | Two backgrounds and one transparent sprite generated with imagegen from the [recorded prompts](demo/prompts.md), then converted to WebP. Outside the software license. |
| `demo/tide.wav` and `demo/glass.wav` | Music and a wind chime synthesized by [tools/score.cjs](tools/score.cjs) without external samples. MIT covers the implementation. The sample composition and recordings are separate. |
| [Sample data](demo/sample.cjs), `SummerTicket.qfan` and bundled copies | The characters, dialogue, story and media remain sample content wherever embedded. |
| `docs/*.jpg` | Screenshots of the actual editor and game showing sample artwork and interface icons. |
| Icons, runtime and npm dependencies | See [third-party notices](THIRD_PARTY_NOTICES.md). |

Generation records document provenance without guaranteeing exclusivity or copyright status in every jurisdiction. See the applicable [OpenAI Terms of Use](https://openai.com/policies/terms-of-use/) or [Services Agreement](https://openai.com/policies/services-agreement/).

### Before distribution

1. A `.qfan` project includes its entire library. A player export keeps every scene and the media those scenes reference, even on unreachable routes. Remove private drafts and any content you lack permission to distribute.
2. Current source builds embed the Qingfan MIT notice in HTML scripts and desktop code. Preserve the notices and third-party files. The root `LICENSE` inside a Windows ZIP belongs to Electron.
3. The original `v1.0.0` downloads predate this documentation update. When redistributing Qingfan software or players exported with those builds, include the repository [LICENSE](LICENSE) alongside existing notices, for example as `LICENSE-Qingfan.txt`.
