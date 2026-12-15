# 参与晴帆 · Contributing to Qingfan

[中文说明](README.md) · [English guide](README.en.md) · [Issues](https://github.com/gkzdgw/GPTGALGAME/issues) · [版本记录 / Changelog](CHANGELOG.md)

## 报告问题

先[搜索已有问题](https://github.com/gkzdgw/GPTGALGAME/issues)，找到相同问题可以补充复现条件。新问题请使用[双语 Bug 表单](https://github.com/gkzdgw/GPTGALGAME/issues/new?template=bug_report.yml)，中英文均可。

- 写明版本号或提交、操作系统、使用的是 Windows 编辑器、浏览器还是导出的游戏。浏览器问题请附浏览器名称和版本。
- 给出最短复现步骤、预期行为和实际行为。分支问题请写明起始剧情、变量初值、选择和实际去向。音频问题请附文件格式以及是否能在示例中播放。
- 优先用内置示例或新建的最小工程复现。`.qfan` 包含整个素材库，导出物也可能含未接入主线的文字。不要直接上传私人工程、完整日志、令牌、身份证明或无权分享的素材。截图请裁掉账号、用户名和本机路径。
- 安全漏洞或意外泄露请先看[安全反馈说明](SECURITY.md)，不要公开敏感细节。

### 可复现的分支报告示例

在《夏末的单程票》中选择「指定剧情与变量…」，从第 04 段开始，分别输入好感度 9 和 10。预期 9 进入第 06 段，10 进入第 05 段。报告中再填写实际发生的结果。

## 提交修改

1. Fork 仓库，从 `main` 建立分支。保持每个 Pull Request 聚焦一个问题。修改文档时同步检查两个 README 中的术语、链接和截图。
2. 使用 Node.js 22.12+ 或 24，运行 `npm ci`。按下表选择与改动相符的检查。测试请使用临时工程和独立存档。
3. 说明修改原因、验证步骤和结果。涉及界面可附脱敏截图。若影响 `.qfan`、玩家存档、变量结算或场景跳转，请说明兼容性并补充回归用例。
4. 提交自己有权贡献的代码和文档。自有代码和技术文档采用 [MIT](LICENSE)。引入第三方内容请附来源、许可和署名。图片、音频等应单列授权范围，参见[素材说明](ASSETS.md)与[第三方许可](THIRD_PARTY_NOTICES.md)。
5. 提交前检查 `git diff --cached`。排除本地草稿、密钥、测试输出、依赖目录和发行包。若有未执行的测试，请说明原因。

## Reporting a bug

[Search existing issues](https://github.com/gkzdgw/GPTGALGAME/issues) first. Add useful reproduction details to an existing report or [open the bilingual bug form](https://github.com/gkzdgw/GPTGALGAME/issues/new?template=bug_report.yml). English and Chinese are both welcome.

- Include the version or commit, operating system, and whether you used the Windows editor, browser editor or exported game. For browser issues, include its name and version.
- Provide the shortest steps that reproduce the issue, the expected result and the actual result. Include starting values and choices for route problems. For audio issues, identify the format and whether the bundled example plays correctly.
- Prefer the built-in sample or a minimal project. A `.qfan` file contains the full library. Exports may include unreachable dialogue. Remove private text, personal information, local paths and credentials. Avoid posting complete logs or material you cannot share.
- For vulnerabilities or accidental disclosures, follow the [security reporting guide](SECURITY.md) before sharing any details.

### Example route check

Start scene 04 of *Summer Ticket* with affection set to 9, then repeat with 10. The expected destinations are scene 06 and scene 05 respectively. Include what actually happened on your device.

## Sending changes

1. Fork the repository and branch from `main`. Keep each pull request focused. Check both READMEs when editing terms, links or screenshots.
2. Use Node.js 22.12+ or 24 and run `npm ci`. Pick the relevant checks below. Work with disposable projects and isolated saves.
3. Explain the reason for the change, the steps you tested and the results. Redact screenshots. Describe compatibility and add regression coverage for changes to `.qfan`, player saves, variable updates or routing.
4. Contribute only work you have permission to submit. Project code and technical documentation use [MIT](LICENSE). Document the origin, license and attribution for any third-party material. See [asset permissions](ASSETS.md) and [third-party notices](THIRD_PARTY_NOTICES.md).
5. Review `git diff --cached`. Keep credentials, drafts, dependencies, test output and packaged builds out of commits. Mention any checks you skipped and why.

## 验证命令 · Checks

| 改动 / Area | 命令与环境 / Commands and environment |
| --- | --- |
| 文档 / Documentation | `git diff --check`. Preview Markdown and check both language links, images and download names. |
| 剧情逻辑 / Story engine | `npm test` |
| 编辑器和播放器 / Editor and player | `npm run build` then `npm run test:ui`. Use Chrome or Edge, or set `CHROME_BIN`. |
| 运行桌面开发版 / Desktop development | `npm start` |
| Windows 分发 / Windows packaging | On Windows x64 with `tar`, close the development app, run `npm run dist` and then `node tests/windows.cjs`. |
