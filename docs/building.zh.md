# 编译 NodeUnion 与配置机场服务入口

[NodeUnion 下载与使用说明](../README.zh.md) · [English](building.md)

## 快速开始

### 环境要求

- [Flutter](https://flutter.dev/) SDK **>= 3.41.0**
- [Go](https://go.dev/)（用于编译 Clash.Meta 内核）
- macOS 客户端最低支持 macOS 12.0
- 目标平台对应的原生工具链（Android SDK / Visual Studio / Xcode（macOS 桌面）等）

### 克隆与依赖

```bash
git clone https://github.com/maiyulao/NodeUnion.git
cd NodeUnion
flutter pub get
```

维护者首次提交前请[安装本仓库的 Git 钩子](../.github/CONTRIBUTING.md)。未提供本地配置时，Android 构建跳过 Firebase 并使用测试广告应用 ID。接入自己的服务时，提供 `android/app/google-services.json` 和 `android/admob-app-id.txt`。编译 macOS 前请准备对应的 `macos/Runner/GoogleService-Info.plist`。这些文件仅保留在本地。

### 编译内核

首次构建或更新 `core/` 源码后，需要编译原生内核：

```bash
dart run setup.dart android --out=core   # 或 linux / windows / macos
```

`setup.dart` 会编译 Clash.Meta 并生成/更新 `env.json`（见下文）。

### 本地调试运行

未配置品牌参数时，代理功能仍可使用，可选服务导航入口隐藏：

```bash
flutter run
```

## 品牌配置（BrandConfig）

品牌配置用于下发机场名称、门户 URL，以及可选的广告参数。配置在**编译期**通过 `--dart-define` 注入，运行时从远程拉取**AES-GCM 加密**的 JSON。

### 1. 准备明文配置

复制示例并按需修改：

```bash
cp brand.plain.json.example brand.plain.json
```

明文 JSON 字段说明：


| 字段            | 类型     | 说明                                       |
| ------------- | ------ | ---------------------------------------- |
| `airportName` | string | 可选服务显示名称（用于设置入口）                           |
| `airportUrl`  | string | 机场门户 URL（`http` / `https`）               |
| `ads`         | object | 可选；AdMob 单元 ID 与展示策略，默认 `enabled: false` |


`ads` 子字段见 `lib/models/brand_config_ads.dart` 与 `brand.plain.json.example`。

### 2. 生成加密配置并部署

将环境变量 `BRAND_CONFIG_KEY` 设为 64 位十六进制的 AES-256 密钥，再使用项目自带工具加密。该密钥会随客户端分发，配置中请勿保存后台凭据。

```bash
dart run tools/encrypt_brand_config.dart \
  -i brand.plain.json \
  -k "$BRAND_CONFIG_KEY" \
  -o brand.json
```

将生成的 `brand.json` 上传到 CDN 或静态存储。**不要将 `brand.plain.json`、`env.json` 或密钥提交到 Git**（已在 `.gitignore` 中忽略）。

### 3. 本地构建：env.json

复制环境配置模板：

```bash
cp env.json.example env.json
```

编辑 `env.json`：

```json
{
  "APP_ENV": "pre",
  "BRAND_CONFIG_URLS": "https://cdn-a.example.com/brand.json,https://cdn-b.example.com/brand.json",
  "BRAND_CONFIG_KEY": "<64-hex-aes-key>"
}
```

- `BRAND_CONFIG_URLS`：逗号分隔的加密配置 URL，客户端会并行请求并采用最先成功的结果
- `BRAND_CONFIG_KEY`：与加密时相同的十六进制密钥

使用 `dart-define-from-file` 构建：

```bash
dart run setup.dart android
flutter build apk --release --dart-define-from-file=env.json
```

也可直接传参：

```bash
flutter build apk --release \
  --dart-define=BRAND_CONFIG_URLS=https://cdn.example.com/brand.json \
  --dart-define=BRAND_CONFIG_KEY="$BRAND_CONFIG_KEY"
```

### 4. Android Release 签名

```bash
cp android/key.properties.example android/key.properties
# 编辑 keystore 路径与密码
flutter build apk --release --dart-define-from-file=env.json
```

APK 和 AAB 的 Release 构建均要求有效的发行签名。未配置时请用 `flutter build apk --debug` 做本地测试。

## 各平台构建

[GitHub Actions 四端打包与签名配置](github-actions.md)

请在对应平台运行打包命令。


| 平台          | 命令示例                          |
| ----------- | ----------------------------- |
| Android APK | `dart run setup.dart android` |
| Android AAB（Google Play） | `dart run setup.dart android --format aab` |
| Windows     | `dart run setup.dart windows` |
| macOS       | `dart run setup.dart macos`   |
| Linux       | `dart run setup.dart linux --arch amd64`   |


`setup.dart` 会通过 [flutter_distributor](https://github.com/leanflutter/flutter_distributor) 打包对应产物（如 `apk`、`exe`、`deb`、`dmg` 等），并自动把 `env.json` 中的 `dart-define` 传入 Flutter 构建。

AAB 默认包含全部支持的 Android 架构，也会自动注入 `env.json`。上传 Google Play 前，需要在 `android/key.properties` 中配置上传密钥的发布签名；AAB 构建不会回退到调试签名。

仅编译内核、不打包应用：

```bash
dart run setup.dart android --out=core
```

## 项目结构（节选）

```
├── core/                 # Clash.Meta (mihomo) 源码与 Go 构建
├── lib/                  # Flutter 应用代码
│   ├── common/brand.dart # 编译期品牌配置常量
│   ├── providers/        # 品牌配置拉取与状态
│   └── views/              # 含 airport_webview
├── setup.dart            # 内核编译与应用打包入口
├── tools/
│   └── encrypt_brand_config.dart
├── brand.plain.json.example
└── env.json.example
```

## 安全与合规

- **密钥与明文配置**：`env.json`、`brand.plain.json` 已加入 `.gitignore`；发布前请确认历史中未泄露真实密钥
- **广告**：启用 AdMob 需在 Google AdMob 控制台创建应用与广告单元，并在 `AndroidManifest.xml` 中配置应用 ID（见项目内现有配置位）
- **许可证**：Clash.Meta 内核为 [GPL-3.0](../core/Clash.Meta/LICENSE)；二次分发与修改请遵守 GPL 及上游许可要求

## 致谢

- [界面来源归属](../assets/licenses/upstream-notices.txt)
- [Clash.Meta / mihomo](https://github.com/MetaCubeX/mihomo) — 代理内核

## 许可证

原始版权与许可证原文保留于来源声明和依赖许可中。
