# NodeUnion · cliente proxy Clash Meta para Android, Windows, macOS e Linux

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · **Português** · [Français](README.fr.md)

<!-- /languages -->

## Baixar [v0.2.4][release]

| Sistema | Baixar |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Instalador EXE][exe]** · [Versão portátil ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Todas as versões](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Gerencie várias assinaturas, compare a latência dos servidores e confira o IP de saída de outro servidor sem trocar de conexão. O NodeUnion usa o núcleo mihomo. Você precisa de um link de assinatura ou de um arquivo YAML compatível com o Clash.

Na maioria dos celulares Android, escolha **ARM64**. Use ARMv7 em aparelhos ARM de 32 bits e x86_64 em emuladores compatíveis. O pacote [AAB][aab] serve para distribuição pelo Google Play. Não há versão para iOS.

O instalador do Windows não tem assinatura digital. Extraia todo o ZIP antes de executar a versão portátil. A versão de teste do macOS tem assinatura local e não passou pela notarização da Apple. O sistema pode bloquear a abertura.

## Como importar uma assinatura e escolher o servidor

1. Em **Subscriptions**, cole o link privado do provedor ou abra o arquivo YAML. No Android, também é possível ler um código QR. Mantenha o link e o código em sigilo.
2. Ative o perfil. Em **Nodes**, meça a latência e escolha um servidor. Toque no cadeado para consultar o IP de saída.
3. Em **Connect**, selecione **Smart routing**. Confira a permissão de VPN no Android e abra um site que use o proxy pelas regras do perfil.

**A conexão funciona no navegador, mas falha em outro aplicativo?** Confira a seleção de aplicativos no Android. No computador, verifique se o programa usa o proxy do sistema ou se precisa de uma configuração própria.

A interface do aplicativo está disponível em inglês, chinês simplificado, japonês e russo.

[Ajuda em inglês](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
