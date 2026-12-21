# NodeUnion · Clash Meta 跨平台代理客户端

<!-- languages -->

[English](README.md) · **简体中文** · [繁體中文](docs/i18n/README.zh-TW.md) · [日本語](docs/i18n/README.ja.md) · [Русский](docs/i18n/README.ru.md) · [فارسی](docs/i18n/README.fa.md) · [العربية](docs/i18n/README.ar.md) · [Türkçe](docs/i18n/README.tr.md) · [Tiếng Việt](docs/i18n/README.vi.md) · [Bahasa Indonesia](docs/i18n/README.id.md) · [မြန်မာ](docs/i18n/README.my.md) · [اردو](docs/i18n/README.ur.md) · [हिन्दी](docs/i18n/README.hi.md) · [বাংলা](docs/i18n/README.bn.md) · [Українська](docs/i18n/README.uk.md) · [Español](docs/i18n/README.es.md) · [Português](docs/i18n/README.pt-BR.md) · [Français](docs/i18n/README.fr.md)

<!-- /languages -->

在 **Android、Windows、macOS 和 Linux** 上管理多个机场订阅，导入 Clash YAML 配置，比较节点延迟。无需切换当前连接，就能检测其他节点的出口 IP、地区和流媒体访问情况。NodeUnion 使用 **mihomo** 内核，线路由你自己的订阅或本地配置提供。

[官网](https://nodeunion.net/zh-cn/) · [中文帮助中心](https://nodeunion.net/zh-cn/help/) · [实用工具](https://nodeunion.net/zh-cn/tools/) · [官方 Telegram](https://t.me/NodeUnion)

## 下载 NodeUnion [v0.2.4][release]

| 平台 | 直接下载安装包 |
| --- | --- |
| **安卓** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[EXE 安装版][exe]** · [ZIP 便携版][zip] |
| **macOS 12+** | **[通用版 DMG][dmg]** · 支持苹果芯片和 Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256 校验清单][sums] · [在本机核对文件](https://nodeunion.net/zh-cn/tools/file-check/) · [所有版本直链](docs/downloads.md) · [最新发布页](https://github.com/maiyulao/NodeUnion/releases/latest)

多数安卓手机选 **ARM64**。旧款 32 位 ARM 设备选 ARMv7，x86_64 设备或模拟器选 x86_64。[AAB][aab] 仅用于 Google Play 分发，手机请直接下载 APK。目前没有 iOS 安装包。

Windows 安装程序未签名，便携版请先完整解压。macOS 测试版使用临时签名，未经 Apple 公证，系统可能拦截。Linux 使用 AppImage 前请在文件属性中允许执行。

**从 v0.2.3 或更早版本升级**时，先手动安装一次当前版本。以后可在「设置 → 关于 → 检查更新」里下载新版。历史发布页保留了 [v0.2.3](https://github.com/maiyulao/NodeUnion/releases/tag/v0.2.3) 和 [0.2.01](https://github.com/maiyulao/NodeUnion/releases/tag/0.2.01) 的版本说明。

## 如何导入机场订阅并连接

1. 打开「订阅」并添加服务商提供的专用订阅地址。安卓支持[从相册识别订阅二维码](https://nodeunion.net/zh-cn/help/android-qr-from-gallery/)，已有完整 YAML 配置可以直接选文件。请勿公开订阅链接和二维码。
2. 启用配置，在「节点」里测试延迟，再选择服务器。建议在同一网络下测两次，响应快的节点也可能受带宽或负载限制。
3. 在「连接」里选择「智能分流」，安卓按系统提示确认 VPN 授权。访问一条应当走代理规则的域名，检查连接结果。

[图文上手指南](https://nodeunion.net/zh-cn/guide/) · [安卓分应用代理](https://nodeunion.net/zh-cn/help/android-app-proxy/) · [系统代理与 TUN](https://nodeunion.net/zh-cn/help/system-proxy-vs-tun/) · [WebDAV 备份](https://nodeunion.net/zh-cn/help/backup-restore-webdav/)

<p align="center">
  <img src="website/public/nodes.webp" width="19%" alt="NodeUnion 安卓节点列表、地区筛选与延迟测试">
  <img src="website/public/mac.webp" width="73%" alt="NodeUnion Mac 版导入机场订阅与本地配置">
</p>

## 机场订阅、节点测速和解锁检测常见问题

**支持哪些代理协议？为什么粘贴单节点链接会失败？**

mihomo 配置可包含 VLESS、VMess、Shadowsocks、Trojan、Hysteria 2、TUIC 节点。订阅地址栏需要 HTTP(S) 链接。如果手里只有 `ss://` 等单节点分享串，请向服务商索取[兼容的订阅地址或完整 YAML](https://nodeunion.net/zh-cn/help/subscription-url-or-yaml/)。

**怎么检测 Netflix、ChatGPT 等服务的访问情况？**

点节点旁的锁形图标，可以查看该节点出口 IP、地区，以及 Netflix、YouTube Premium、Disney+、ChatGPT、Claude 和 Gemini 公开页面的响应。实际播放和登录还受账号与服务策略影响。[查看各项检测结果的含义](https://nodeunion.net/zh-cn/help/media-ai-check-results/)。

**为什么连接成功，部分网站仍打不开？**

先[预览域名匹配的规则](https://nodeunion.net/zh-cn/tools/rule-preview/)，再对比「智能分流」和「全部代理」。若两种模式都失败，按[已连接但无法上网](https://nodeunion.net/zh-cn/help/connected-no-internet/)逐项排查。

**客户端支持哪些语言？**

客户端界面有简体中文、英语、日语和俄语。页首的语言切换用于阅读各语种的下载指南。

## 编译、机场品牌配置与反馈

[从源码编译与配置服务入口](docs/building.zh.md) · [机场服务商指南](https://nodeunion.net/zh-cn/providers/) · [四端打包与签名](docs/github-actions.md) · [问题反馈](.github/SUPPORT.md) · [隐私政策](docs/privacy.md) · [完善译文](.github/CONTRIBUTING.md)

NodeUnion 基于 [FlClash](https://github.com/chen08209/FlClash) 二次开发，使用 [mihomo](https://github.com/MetaCubeX/mihomo) 内核。版权及许可请查看[来源声明](assets/licenses/upstream-notices.txt)、[内核许可证](core/Clash.Meta/LICENSE)与应用内依赖许可。

<!-- downloads -->

[release]: https://github.com/maiyulao/NodeUnion/releases/tag/v0.2.4
[sums]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/SHA256SUMS
[arm64]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-android-arm64-v8a.apk
[arm32]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-android-armeabi-v7a.apk
[x86]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-android-x86_64.apk
[exe]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-windows-amd64-setup.exe
[zip]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-windows-amd64.zip
[dmg]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-macos-universal-adhoc.dmg
[deb]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-linux-x64.deb
[rpm]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-linux-x64.rpm
[appimage]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-linux-x64.AppImage
[aab]: https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/NodeUnion-0.2.4-android.aab

<!-- /downloads -->
