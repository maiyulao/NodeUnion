# NodeUnion · Clash Meta 対応プロキシクライアント

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · **日本語** · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## ダウンロード [v0.2.4][release]

| 対応 OS | ダウンロード |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[インストーラー EXE][exe]** · [ポータブル版 ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [過去のバージョン](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Android、Windows、macOS、Linux で複数のサブスクリプションを管理し、ノードの遅延や出口 IP を確認できます。NodeUnion は mihomo を使用します。プロキシの契約または Clash 用の YAML 設定ファイルを別途ご用意ください。

多くの Android 端末では **ARM64** を選びます。32 ビット ARM 端末は ARMv7、x86_64 のエミュレーターは x86_64 が対象です。[AAB][aab] は Google Play 配信用です。iOS 版はありません。

Windows のインストーラーは未署名です。ZIP はすべて展開してください。macOS のテスト版はアドホック署名で、Apple の公証を受けていないため、起動がブロックされる場合があります。

## サブスクリプションを追加して接続する

1. 「サブスクリプション」でプロバイダー発行の専用 URL を追加するか、YAML ファイルを開きます。Android では QR コードも使えます。URL やコードの共有は避けてください。
2. 設定を有効にし、「ノード」で遅延を比較して接続先を選びます。鍵のアイコンをタップすると、接続先を変えずに別のノードの出口 IP を確認できます。
3. 「接続」で「スマート振り分け」を選択します。Android では VPN の許可画面を確認し、ルールの対象サイトを開きます。

**一部のアプリだけ通信できない場合は？** アプリがシステムプロキシを参照するか確認します。[システムプロキシと TUN の違い](https://nodeunion.net/ja/help/system-proxy-vs-tun/) と [Android のアプリ別設定](https://nodeunion.net/ja/help/android-app-proxy/) をご覧ください。

アプリの表示言語は日本語、簡体字中国語、英語、ロシア語です。

[ヘルプ](https://nodeunion.net/ja/help/) · [NodeUnion](https://nodeunion.net/ja/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
