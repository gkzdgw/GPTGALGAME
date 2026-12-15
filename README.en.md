# Qingfan GalGame Studio

[简体中文](README.md) · **English** · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Report a bug](https://github.com/gkzdgw/GPTGALGAME/issues/new?template=bug_report.yml)

Qingfan is an offline visual novel editor. Write dialogue, place character sprites, add music, and connect scenes with choices and numeric conditions. Press F5 to play your story. Ship it as a single HTML file or build a portable Windows game from the desktop editor.

**[Download the Windows editor](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan-Windows-x64.zip) · [Download the HTML editor](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan.html) · [All downloads](https://github.com/gkzdgw/GPTGALGAME/releases/latest)**

The editor, player menus and bundled story are in Simplified Chinese. This guide pairs the on-screen labels with their English meanings.

## Screenshots

[![Scene list on the left, stage preview and dialogue in the middle, and visual and audio controls on the right](docs/editor.jpg)](docs/editor.jpg)

| Editing an affection check | Making a choice in the player |
| --- | --- |
| [![The condition panel compares affection with 10 and specifies two destinations](docs/condition.jpg)](docs/condition.jpg) | [![Two choices over the seaside station scene](docs/choice.jpg)](docs/choice.jpg) |

These screens show the included project *Summer Ticket* (《夏末的单程票》). Click an image to enlarge it or [see the standalone title screen](docs/title.jpg).

## Choose a download

| Goal | File | How to run it |
| --- | --- | --- |
| Create games and build Windows packages | [Qingfan-Windows-x64.zip](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan-Windows-x64.zip) | On Windows 10/11 x64, extract the entire archive to a new folder and run `Qingfan.exe`. Exports both HTML and portable Windows ZIPs. |
| Edit in a desktop browser | [Qingfan.html](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/Qingfan.html) | Download and open in desktop Chrome or Edge. Edit, playtest, save projects and export HTML offline. |
| Play the Windows sample | [SummerTicket-Windows-x64.zip](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket-Windows-x64.zip) | Extract the entire archive and run `Play.exe`. |
| Play the browser sample | [SummerTicket.html](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket.html) | Open the downloaded file in a browser and choose **开始游戏** (Start). |
| Inspect the sample project | [SummerTicket.qfan](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SummerTicket.qfan) | Click the project title at the top left and choose **打开工程…** (Open project). The same sample loads on first launch. |

The Windows distributions include Electron. Keep the extracted folder together. No separate Node.js installation or local server is needed to run the downloads. A desktop window of 1280 × 720 or larger is recommended. The GitHub *Source code* archives are intended for developers.

**Check your download.** The initial Windows packages are unsigned. In the download folder, run the following PowerShell command and compare the result with the matching entry in the same release’s [SHA256SUMS.txt](https://github.com/gkzdgw/GPTGALGAME/releases/latest/download/SHA256SUMS.txt).

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\Qingfan-Windows-x64.zip
```

## Make your first scene

1. **Create a project.** Click the project title at the top left and choose **新建工程** (New project). The first scene is the starting point. Use **添加剧情** (Add scene) at the bottom left to append scenes. Drag scene cards to reorder them.
2. **Write dialogue.** Under **对白脚本** (Script), type a speaker and a line. Leave the speaker blank for narration. **添加对白** (Add line) inserts a line after the selected one. Use the row’s `…` menu to copy, move or delete it. Surround words with `【brackets】` to highlight them.
3. **Set the stage.** Select a line and use the upload buttons in **舞台** (Stage) for backgrounds, transparent sprites, music or sound effects. Set a sprite in each of the left, center and right slots. Adjust its scale or toggle half opacity. You can also click an item in **素材库** (Library) or drag a sprite onto the stage.
4. **Connect scenes.** Open **分支** (Branches) and choose what happens after the last line. Continue in order, jump to another scene, offer a choice, evaluate a condition, or end the story. The route diagram above the scene list shows destinations and flags scenes unreachable from the start.
5. **Playtest.** Fill in every scene’s lines and choice text. Press **F5** to play from the beginning or **Shift + F5** to start at the selected line. The arrow beside **试玩** (Playtest) lets you choose a starting scene and numeric values.
6. **Save and export.** Press **Ctrl + S** to save an editable `.qfan` file. Choose **打包发布** (Export) at the top right. Try the HTML file or extract the Windows ZIP into a fresh folder and run `Play.exe`. Check the routes, images and audio before sharing.

### Import a script

Use **导入文本** (Import text) to paste text or select a UTF-8 TXT file. Use `【Name】Line` or `Name: Line`. A previously used speaker name can occupy its own line above the dialogue. You can insert after the current line, append to the scene or replace its script.

```text
【Xiacheng】You still have last year's ticket?
A wind chime rang above the platform.
Me: It's been in my wallet all this time.
```

### Images, audio and effects

- Supported image extensions include PNG, JPG, WebP, GIF and AVIF. The importer accepts MP3, WAV, OGG, M4A and FLAC. Actual playback depends on the device’s codecs.
- Backgrounds and music can carry over from earlier lines in the same scene. A new line copies the current sprite settings. **同步舞台到后续对白** (Apply stage to following lines) overwrites backgrounds, music and sprites on the rest of this scene.
- A CG illustration replaces the background and sprites for one line. Sound effects play once. Visual effects include fade, glow, petals, rain, snow and shake.
- Projects and HTML exports embed media. For long stories, compress large images and audio to reduce memory use during editing and export. Test on the target device.

## How the sample branches

In scene 01 of *Summer Ticket*, open **分支** and inspect the two choices. Scenes 02 and 03 both lead to scene 04.

| Choice in scene 01 | Affection change | Route | Result of `好感度 >= 10` in scene 04 |
| --- | --- | --- | --- |
| 把我的那张也拿出来 · Show my ticket too | +10 | 02 两张旧车票 | True → 05 下一站，与你 |
| 先去看看末班车的时间 · Check the last train time first | 0 | 03 末班车时刻表 | False → 06 迟到的回信 |

To set up this check, select scene 04, open **分支** and choose **条件判断** (Condition). Select **好感度** (Affection), choose `>=` and enter `10`. Set **成立时跳转到** (If true) and **否则跳转到** (Otherwise) to different destinations. From the Playtest menu choose **指定剧情与变量…** (Start scene and variables). Test scene 04 once with `9` and once with `10`. Starting partway through a story does not replay earlier choices.

- In **全局变量 → 管理** (Global variables → Manage), add variables, rename them and set their initial values. Use negative changes to subtract. Comparisons support `>=`, `>`, `==`, `!=`, `<` and `<=`.
- Leaving a scene applies its numeric change once, before evaluating its condition or applying the chosen option’s change. Explicit jumps use scene IDs and survive reordering. **顺序播放** (Continue in order) follows the list and ends after the final scene.

## Projects, exports and progress

| Item | What it contains |
| --- | --- |
| Local draft | The editor keeps one current draft. Save a project file before switching projects, restoring the demo or clearing browser data. |
| `.qfan` | All scenes and the complete media library. Use this file to keep editing on another machine. |
| HTML or Windows ZIP | Every scene and the assets referenced by those scenes, including unreachable scenes. Remove private material and [check asset permissions](ASSETS.md) before distribution. |
| Player progress | Local to the device. Playtests and published games have separate saves. The player has one automatic and six manual slots. Moving HTML files or changing devices or browsers may make saves unavailable. |

### Troubleshooting

- **Playtest or export is blocked.** Check empty lines, blank choices and missing destinations. The entire project is validated even when starting at a particular line.
- **The browser editor has no Windows export.** Save the project with Ctrl + S and open that `.qfan` file in the Windows editor.
- **Media fails to import.** Check playback on the target device. Try converting the file to PNG or WAV before importing it again.

## Controls

[![Standalone title screen with Start, Load and Settings](docs/title.jpg)](docs/title.jpg)

| Context | Controls |
| --- | --- |
| Editing | Ctrl + Enter adds a line. Ctrl + Z undoes, Ctrl + Y redoes and Ctrl + S saves a project. |
| Playtesting | F5 starts from the beginning and Shift + F5 starts from the current line. **退出试玩** returns to the editor. |
| Reading | Click the scene or press Space, Enter or → to advance. Use ← to go back and H to hide or restore the interface. |
| Choices and settings | Click an option or press 1–9. Use **自动** for auto-play, **存档** to save, **读档** to load and **设置** for volume and text speed. |

## Build from source

Use Node.js 22.12+ or Node.js 24 with npm. Clone the repository and install the locked dependencies.

```sh
git clone https://github.com/gkzdgw/GPTGALGAME.git
cd GPTGALGAME
npm ci
npm test
npm run build
```

- Open `dist/Qingfan.html` to try the single-file build. The build also produces the sample game, the editable sample and the desktop application folder at `dist/app/`.
- `npm start` launches the desktop development build. The first launch may download Electron. `npm run test:ui` exercises the built HTML in Chrome or Edge. Set `CHROME_BIN` to the browser executable if needed.
- On Windows x64, close the development app and run `npm run dist` to build both ZIPs and the checksum file. Optionally set `QINGFAN_RUNTIME` to a verified, extracted Windows x64 Electron distribution of the pinned version. `node tests/windows.cjs` tests the packages in isolated folders using hidden windows and requires `tar`.
- The [story engine](src/core.js) validates projects and resolves branches. The editor and player share the [stage](src/stage.js) and [playback code](src/player.js). The [packager](desktop/pack.cjs) uses an explicit list of runtime files.

Qingfan adapts the dialogue editor, text import and stage effects from the author’s earlier game tools. It uses an independent `.qfan` format and does not read the original game’s configuration or saves.

## Feedback and licensing

[Search existing issues](https://github.com/gkzdgw/GPTGALGAME/issues) before [reporting a bug](https://github.com/gkzdgw/GPTGALGAME/issues/new?template=bug_report.yml). Remove private dialogue, local paths and identifying information. See the [contribution guide](CONTRIBUTING.md).

Qingfan’s own code and technical documentation use the [MIT License](LICENSE). Sample images were generated with imagegen using the [recorded prompts](demo/prompts.md). A [synthesis script](tools/score.cjs) produced the music and sound effect. See [sample content permissions](ASSETS.md) and [third-party notices](THIRD_PARTY_NOTICES.md) for the separate terms.
