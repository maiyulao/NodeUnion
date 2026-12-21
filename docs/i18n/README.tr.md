# NodeUnion · Android, Windows, macOS ve Linux için Clash Meta proxy istemcisi

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · **Türkçe** · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## İndir [v0.2.4][release]

| Platform | İndir |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Kurulum EXE][exe]** · [Taşınabilir ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Tüm sürümler](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Birden çok aboneliği yönetin, sunucuların gecikmesini ölçün ve bağlantıyı değiştirmeden başka bir sunucunun çıkış IP adresini kontrol edin. NodeUnion, mihomo çekirdeğini kullanır. Kendi abonelik bağlantınız veya Clash uyumlu YAML dosyanız gerekir.

Çoğu Android telefon için **ARM64**, 32 bit ARM cihazlar için ARMv7, uyumlu emülatörler için x86_64 APK dosyasını seçin. [AAB][aab] yalnızca Google Play dağıtımı içindir. iOS sürümü yoktur.

Windows yükleyicisi imzasızdır. ZIP dosyasını çalıştırmadan önce tamamen çıkarın. macOS deneme sürümü yerel olarak imzalanmıştır. Apple onayından geçmediği için sistem açılmasını engelleyebilir.

## Abonelik bağlantısı nasıl eklenir?

1. **Subscriptions** bölümünde sağlayıcınızın verdiği özel bağlantıyı ekleyin veya YAML dosyasını açın. Android’de QR kodunu da tarayabilirsiniz. Bağlantı ve kodu gizli tutun.
2. Profili etkinleştirin. **Nodes** bölümünde gecikmeyi ölçün ve sunucuyu seçin. Kilit simgesi çıkış IP adresini gösterir.
3. **Connect** bölümünde **Smart routing** seçeneğini açın. Android’de VPN iznini kontrol edin ve kurallara göre proxy üzerinden açılması gereken bir site deneyin.

**Gecikme düşükken indirme neden yavaş?** Gecikme, sunucunun yanıt süresini ölçer. Aynı ağda iki sunucuyla aynı dosyayı indirerek bant genişliği ve yoğunluğun etkisini karşılaştırın.

Uygulama arayüzü İngilizce, Basitleştirilmiş Çince, Japonca ve Rusça sunulur.

[İngilizce yardım](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
