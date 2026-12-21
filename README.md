# NodeUnion · Clash Meta proxy client

<!-- languages -->

**English** · [简体中文](README.zh.md) · [繁體中文](docs/i18n/README.zh-TW.md) · [日本語](docs/i18n/README.ja.md) · [Русский](docs/i18n/README.ru.md) · [فارسی](docs/i18n/README.fa.md) · [العربية](docs/i18n/README.ar.md) · [Türkçe](docs/i18n/README.tr.md) · [Tiếng Việt](docs/i18n/README.vi.md) · [Bahasa Indonesia](docs/i18n/README.id.md) · [မြန်မာ](docs/i18n/README.my.md) · [اردو](docs/i18n/README.ur.md) · [हिन्दी](docs/i18n/README.hi.md) · [বাংলা](docs/i18n/README.bn.md) · [Українська](docs/i18n/README.uk.md) · [Español](docs/i18n/README.es.md) · [Português](docs/i18n/README.pt-BR.md) · [Français](docs/i18n/README.fr.md)

<!-- /languages -->

Manage multiple proxy subscriptions on **Android, Windows, macOS and Linux**. Import a Clash YAML profile, compare node latency and check a different exit IP while your current connection stays active. NodeUnion uses **mihomo** and requires your own subscription or configuration.

[中文下载与机场订阅教程](README.zh.md) · [Website](https://nodeunion.net/) · [Help center](https://nodeunion.net/help/) · [Telegram](https://t.me/NodeUnion)

## Download NodeUnion [v0.2.4][release]

| Platform | Direct download |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Installer EXE][exe]** · [Portable ZIP][zip] |
| **macOS 12+** | **[Universal DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256 checksums][sums] · [Check a file locally](https://nodeunion.net/tools/file-check/) · [All versions](docs/downloads.md) · [Latest release](https://github.com/maiyulao/NodeUnion/releases/latest)

Most Android phones use **ARM64**. Use ARMv7 for 32-bit ARM devices and x86_64 for compatible emulators. The [Android App Bundle][aab] is for Google Play distribution only. There is no iOS release.

The Windows installer is unsigned. Extract the entire ZIP for portable use. The macOS test build uses an ad hoc signature and has no Apple notarization. macOS may block it. On Linux, allow the AppImage to run as a program.

**Upgrading from v0.2.3 or earlier?** Install the current package once. Future releases can be checked under **Settings → About → Check for updates**. [v0.2.3](https://github.com/maiyulao/NodeUnion/releases/tag/v0.2.3) and [0.2.01](https://github.com/maiyulao/NodeUnion/releases/tag/0.2.01) remain available for reference.

## Quick start

1. Open **Subscriptions** and add the private subscription URL from your provider. You can also scan a subscription QR code on Android or open a complete YAML file. Keep the link and code private.
2. Activate the profile. In **Nodes**, compare latency on the same network and choose a server. Latency measures response time. Download speed also depends on the load and bandwidth of the route.
3. In **Connect**, start with **Smart routing**. Review the VPN permission on Android. Test a domain that the profile sends through the proxy.

[Step-by-step guide](https://nodeunion.net/guide/) · [Android app selection](https://nodeunion.net/help/android-app-proxy/) · [System proxy and TUN](https://nodeunion.net/help/system-proxy-vs-tun/) · [WebDAV backups](https://nodeunion.net/help/backup-restore-webdav/)

<p align="center">
  <img src="website/public/nodes.webp" width="19%" alt="NodeUnion Android node picker with latency test and region filter">
  <img src="website/public/mac.webp" width="73%" alt="NodeUnion on macOS with subscription and local file import">
</p>

## Using Clash subscriptions and testing nodes

**Can I import a VLESS, VMess or Shadowsocks link?** A complete mihomo profile can use VLESS, VMess, Shadowsocks, Trojan, Hysteria 2 or TUIC nodes. The URL field expects an HTTP(S) subscription. For a single share link such as `ss://`, request a [compatible subscription or YAML file](https://nodeunion.net/help/subscription-url-or-yaml/) from the provider.

**Can I check Netflix or ChatGPT without switching servers?** Tap the lock next to a node to check its exit IP, region and public responses from Netflix, YouTube Premium, Disney+, ChatGPT, Claude and Gemini. Account access and playback can differ. [Interpret the results](https://nodeunion.net/help/media-ai-check-results/).

**Why does the connection work in only some apps?** Check [which rule matches the domain](https://nodeunion.net/tools/rule-preview/) and compare Smart routing with All traffic. If both fail, follow the [connection checklist](https://nodeunion.net/help/connected-no-internet/).

**Which languages are in the app?** English, Simplified Chinese, Japanese and Russian. The language links above change this guide.

## Build and support

[Build from source and configure a provider portal](docs/building.md) · [Provider guide](https://nodeunion.net/providers/) · [CI and signing](docs/github-actions.md) · [Support](.github/SUPPORT.md) · [Privacy](docs/privacy.md) · [Contribute a translation](.github/CONTRIBUTING.md)

NodeUnion builds on [FlClash](https://github.com/chen08209/FlClash) and [mihomo](https://github.com/MetaCubeX/mihomo). See the [source notices](assets/licenses/upstream-notices.txt), [core license](core/Clash.Meta/LICENSE) and the in-app dependency licenses.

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
