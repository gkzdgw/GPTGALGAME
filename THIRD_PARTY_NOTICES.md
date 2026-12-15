# 第三方组件 · Third-party notices

以下清单依据 [npm 锁文件](package-lock.json)、安装包的许可文件和 `v1.0.0` 的实际发行内容整理。晴帆的 [MIT 许可](LICENSE) 不替代这些条款。npm 的 `devDependencies` 既包含构建和测试工具，也包含打包时会复制到发行版的组件。

The [lockfile](package-lock.json), installed license files and published `v1.0.0` archives identify the following components. Preserve the upstream notices. Some dependencies declared for development are also copied into distributions.

## 发行内容 · Distributed components

| Component | License | Where to find the notice |
| --- | --- | --- |
| [Lucide 0.564.0](https://www.npmjs.com/package/lucide/v/0.564.0) | ISC, plus MIT for portions derived from Feather | `node_modules/lucide/LICENSE`. [The builder](tools/build.cjs) embeds the full notice in the shared script used in editor and player HTML. |
| [Electron 44.3.0](https://github.com/electron/electron/releases/tag/v44.3.0) | MIT | Both Windows packages retain Electron’s root `LICENSE`. |
| Chromium and bundled runtime components | Multiple upstream licenses | Both Windows packages retain `LICENSES.chromium.html`. Consult that file for individual notices. |
| [yazl 3.3.1](https://www.npmjs.com/package/yazl/v/3.3.1) | MIT | Windows editor only, `resources/app/node_modules/yazl/LICENSE`. |
| [buffer-crc32 1.0.0](https://www.npmjs.com/package/buffer-crc32/v/1.0.0) | MIT | Windows editor only, `resources/app/node_modules/buffer-crc32/LICENSE`. |

单文件 HTML 包含 Lucide 图标和许可。Windows 玩家包保留 Electron 和 Chromium 的许可，未打包编辑器使用的 ZIP 写入库。图标中沿用的 Feather 部分和 Lucide 的其他部分有各自的署名。

Standalone HTML includes the Lucide and Feather notices. The Windows player keeps the runtime notices and omits the editor’s ZIP writer. The [packager](desktop/pack.cjs) lists the runtime files.

## 安装、开发与测试 · Installation, development and tests

下表按锁文件声明的许可分组，包含可选依赖。具体版本和完整性摘要见 [package-lock.json](package-lock.json)。安装后可在各依赖目录查看原文。

These additional packages are grouped by their declared licenses, including optional dependencies. See the lockfile for versions and integrity hashes, and the installed packages for complete terms.

| Declared license | Packages |
| --- | --- |
| Apache-2.0 | `playwright`, `playwright-core`, `sumchecker` |
| BlueOak-1.0.0 | `graceful-fs` |
| ISC | `semver` |
| MIT | `@electron-internal/extract-zip`, `@electron/get`, `@types/node`, `debug`, `env-paths`, `fsevents`, `ms`, `progress`, `undici`, `undici-types` |

这些第三方组件与[示例美术、音频和剧情](ASSETS.md)分开管理。For the sample artwork, audio and story, see [ASSETS.md](ASSETS.md).
