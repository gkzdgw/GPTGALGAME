# 更新记录 · Changelog

[全部发行版 / Releases](https://github.com/gkzdgw/GPTGALGAME/releases) · [中文说明](README.md) · [English guide](README.en.md)

## 未发布 · Unreleased

- 整理中文文档，新增英文使用说明、截图展示、贡献指南、Bug 表单和安全反馈指引。更新现有发行说明。
- 补充 MIT、示例素材范围及第三方组件说明。后续从源码构建的 HTML 和桌面程序代码携带晴帆许可注释。
- 扩充本地敏感文件和临时产物的忽略规则。没有改变游戏逻辑、好感度数值、工程或存档格式。

The repository now includes bilingual guides, screenshots, contribution and reporting instructions, license scope and additional ignore rules. New source builds embed the Qingfan license as a comment. Gameplay, affection values, project files and player save formats are unchanged. The original downloadable files have not been replaced.

## [v1.0.0](https://github.com/gkzdgw/GPTGALGAME/releases/tag/v1.0.0) · 2026-12-15

[首发提交 / Initial commit](https://github.com/gkzdgw/GPTGALGAME/commit/1194cbda2b684213cbe8f0954f5f4854ebbc45a5) · [双语发行说明 / Release notes](docs/release.md) · [SHA-256](https://github.com/gkzdgw/GPTGALGAME/releases/download/v1.0.0/SHA256SUMS.txt)

晴帆独立编辑器首次公开发行。

- 统一编写剧情、说话人和逐句对白，支持导入文本、搜索和排列剧情。
- 支持背景、三位置立绘、CG、音乐、音效和逐句效果。
- 提供顺序播放、指定跳转、选择支、变量增减、IF 判断、结局及路线检查。
- 可从头、当前句或指定剧情和数值开始试玩。玩家版支持回退、自动播放、自动存档和六个手动存档。
- 可保存 `.qfan` 工程并导出离线 HTML。Windows x64 桌面版可生成含 `Play.exe` 的便携 ZIP。
- 随附六段剧情、两个结局的《夏末的单程票》，提供独立游戏和可编辑工程。

First public release of the standalone editor.

- Edit speakers, lines and scenes together. Import scripts, search and reorder scenes.
- Set backgrounds, sprites in three slots, CG illustrations, music, sounds and line effects.
- Connect scenes with sequential playback, explicit jumps, choices, variable changes, conditions and endings. Inspect the route diagram.
- Playtest from the start, current line or a chosen scene with custom values. The player supports rollback, auto-play, autosave and six manual slots.
- Save editable `.qfan` projects and export offline HTML. The Windows x64 editor can also build portable ZIPs with `Play.exe`.
- Includes *Summer Ticket*, a six-scene demo with two endings, as a game and an editable project.
