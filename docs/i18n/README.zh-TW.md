# NodeUnion · Clash Meta 跨平台代理用戶端

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · **繁體中文** · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## 下載 [v0.2.4][release]

| 平台 | 下載 |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[安裝版 EXE][exe]** · [免安裝版 ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [歷史版本](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

在 Android、Windows、macOS 和 Linux 管理多個機場訂閱，匯入 Clash YAML 設定檔並比較節點延遲。NodeUnion 採用 mihomo 核心，請自備訂閱網址或設定檔。

大多數 Android 手機請選 **ARM64**，舊款 32 位元 ARM 裝置選 ARMv7，x86_64 模擬器選同名 APK。[AAB][aab] 僅供 Google Play 發佈。目前沒有 iOS 版本。

Windows 安裝程式未簽章，免安裝版請完整解壓縮。macOS 測試版採用臨時簽章，未經 Apple 公證，系統可能阻擋開啟。

## 如何匯入訂閱與選擇節點

1. 在 **Subscriptions** 新增服務商提供的訂閱網址，或開啟完整的 YAML 檔案。Android 可掃描訂閱 QR Code，請勿公開網址或截圖。
2. 啟用設定檔，在 **Nodes** 測試延遲並選擇節點。點鎖頭圖示可查看其他節點的出口 IP，不必切換目前連線。
3. 在 **Connect** 選擇 **Smart routing**，依照 Android 提示確認 VPN 權限，再測試應該經過代理的網站。

**為什麼掃描成功卻沒有節點？** 有些 QR Code 只包含登入網址或單一節點的分享連結。請向服務商取得 Clash 訂閱網址，並確認已啟用剛匯入的設定檔。

用戶端介面提供簡體中文、英文、日文及俄文。

[使用說明（簡體中文）](https://nodeunion.net/zh-cn/help/) · [NodeUnion](https://nodeunion.net/zh-cn/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
