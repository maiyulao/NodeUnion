# GitHub Actions 客户端打包

在仓库的 **Actions → Build NodeUnion → Run workflow** 选择可信分支和平台。默认的 `all` 会在检查通过后并行打包四个平台，任何一路失败都不取消其他平台。工作流和依赖的工具、原生内核及客户端源码需要一同提交到仓库，手动入口需要默认分支上已有[工作流文件](../.github/workflows/build.yml)。

| 选项 | 构建产物 |
| --- | --- |
| android | arm64-v8a、armeabi-v7a、x86_64 三个签名 APK 和包含三种架构的 Play AAB |
| windows | x64 安装版 EXE 和便携 ZIP，包含内核及辅助服务，未做 Authenticode 签名 |
| macos | Apple Silicon 和 Intel 通用 DMG，使用临时签名，未经 Developer ID 签名和公证，仅供测试 |
| linux | x64 DEB、RPM、AppImage，未签名。下载解压后执行 `chmod +x *.AppImage` 恢复执行权限 |

## 首次配置

在 **Settings → Secrets and variables → Actions → New repository secret** 添加以下值。Android 使用已有的发布或上传密钥，保持与发布渠道一致。缺少任一项会使 Android 任务失败。

| Secret | 值 |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | 发布密钥库文件的完整 Base64 内容 |
| `ANDROID_STORE_PASSWORD` | 密钥库密码 |
| `ANDROID_KEY_ALIAS` | 用于签名的别名 |
| `ANDROID_KEY_PASSWORD` | 该别名的私钥密码 |
| `NU_FIREBASE_ANDROID_BASE64` | Android 客户端对应的 google-services.json 的 Base64 内容 |
| `NU_ADMOB_ANDROID_APP_ID` | Android 应用的 AdMob App ID |

macOS 构建另需 `NU_FIREBASE_MACOS_BASE64`，值为对应的 GoogleService-Info.plist 的 Base64 内容。打包任务按平台还原配置，结束时删除临时文件。客户端内仍可读取这些标识，请在服务提供商处限制用途。不要把服务账号私钥当作客户端配置。

有管理 Secrets 权限的账号可从本地通过管道设置密钥库，避免把内容输出到终端。请将路径替换成实际文件路径，其余三项在 GitHub 界面填写。

```bash
base64 < /path/to/upload.jks | tr -d '\n' | gh secret set ANDROID_KEYSTORE_BASE64
```

四个平台均使用 `APP_ENV=stable`。启用远程品牌配置时，一起添加 `BRAND_CONFIG_URLS`（逗号分隔的配置地址）和 `BRAND_CONFIG_KEY`（64 位十六进制字符串）。同时留空会关闭远程品牌配置。两项都会编译进客户端，不能用于保存后台管理凭据。不要提交本机的 env.json、key.properties 或密钥库。

## 触发与下载

- 向 main 或 master 提交代码会构建全部平台。推送 v 开头的标签时，标签必须匹配 pubspec.yaml 中的版本，例如 `0.2.3+202612200` 对应 `v0.2.3`。发布新版时也要递增 Android 构建号。
- 发往 main 或 master 的 PR 只执行品牌扫描、构建脚本测试、Go 测试、Dart 分析和 Flutter 测试，不注入签名信息。请限制能推送发布分支和标签的人员。
- 也可以在仓库目录运行 `gh workflow run build.yml -f platform=all`。只需要某一端时，把 all 换成表中的选项。
- 在运行详情的 **Artifacts** 下载各平台压缩包，解压后在包内执行 `sha256sum -c SHA256SUMS` 或 macOS 的 `shasum -a 256 -c SHA256SUMS`。Windows 可用 `Get-FileHash -Algorithm SHA256 .\\文件名` 对照清单。
- 产物保留 14 天。按公开仓库可下载的内容处理产物。工作流不创建 GitHub Release，也不上传应用商店。

## 应用内更新

客户端启动检查和「设置 → 关于 → 检查更新」都读取本仓库的 GitHub Latest Release。发布时先上传全部安装包，再将正式版设为 Latest。标签使用 `v主版本.次版本.修订号`，提高版本号和 Android 的构建号。只更新构建号不会触发新版本提示。

保留打包脚本生成的文件名。客户端只接受该标签下与当前安装方式匹配的资产，校验 GitHub 提供的文件大小和 SHA-256 摘要。安装时可能需要系统确认。

| 当前安装方式 | 更新行为 |
|---|---|
| Android GitHub APK | 通过 `flutter build apk --release --split-per-abi` 构建。按设备支持的 ABI 选择 APK，核对包名、版本码和签名后请求系统安装。 |
| Android Play AAB | 使用 `flutter build appbundle --release`。GitHub 有新版且 Google Play 允许更新时使用 Play 应用内更新。商店包不包含 APK 安装权限。 |
| Windows x64 | 安装版启动 EXE 安装到原目录。便携版使用 ZIP，在原进程退出后替换对应文件并重新启动。 |
| macOS | 校验通用 DMG 中应用的标识、版本和代码签名，在可写的安装位置替换并重启。请先把应用从磁盘映像移到「应用程序」目录。 |
| Linux x64 | 根据当前可执行文件所属的 DEB 或 RPM 包选择系统安装方式。AppImage 在原位置替换并重新启动。 |

已发布的旧客户端仍使用各自内置的更新逻辑。用户首次装上支持应用内更新的版本后，下次升级才会使用新流程。

## 同步 GitHub 下载链接与官网

发布正式版之前，先在草稿中上传 9 个安装包、Android AAB 和 `SHA256SUMS`。使用现有文件名，核对校验清单，再将正式版设为 Latest。

1. [Sync NodeUnion downloads](../.github/workflows/downloads.yml) 从 `main` 读取脚本，按 GitHub Latest Release 核对标签、下载地址、大小和 SHA-256。验证失败时保留原有直链。
2. 同步程序更新各语言 README 的语言导航、下载引用和版本号，将当前版本放到[下载归档](downloads.md)首位并保留旧版，同时刷新官网的发行清单。没有变化时跳过提交。
3. [NodeUnion website](../.github/workflows/website.yml) 在同步成功后从默认分支部署。若调整了 Latest、补传附件或推送发生冲突，可在 Actions 选择 `main` 手动运行同步工作流。由其他工作流用默认令牌创建的发布也需要手动触发同步。

本地在仓库根目录运行以下命令。最后一条只检查已跟踪的清单与文档，不访问网络。

```sh
(cd website && node release.mjs)
node tools/downloads.mjs
node tools/downloads.mjs --check
```

新增译文时，在 [website/src/github.js](../website/src/github.js) 登记语言名称并创建对应的 `docs/i18n/README.<语言代码>.md`。沿用现有的下载引用和注释标记，正文直接写在 Markdown 内。若签名、公证或包格式发生变化，请一同更新各语言的安装说明。
