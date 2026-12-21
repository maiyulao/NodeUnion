# NodeUnion · client proxy Clash Meta pour Android, Windows, macOS et Linux

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · **Français**

<!-- /languages -->

## Télécharger [v0.2.4][release]

| Système | Télécharger |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Installateur EXE][exe]** · [Version portable ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Toutes les versions](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Gérez plusieurs abonnements, comparez la latence des serveurs et vérifiez leur adresse IP de sortie sans changer de connexion. NodeUnion utilise le moteur mihomo. Vous aurez besoin de votre propre lien d’abonnement ou d’un fichier YAML compatible avec Clash.

Sur la plupart des téléphones Android, choisissez **ARM64**. Pour un appareil ARM 32 bits, choisissez ARMv7. Pour un émulateur x86_64, prenez l’APK du même nom. Le fichier [AAB][aab] sert à la distribution sur Google Play. Il n’existe pas de version iOS.

Le programme d’installation Windows n’est pas signé. Décompressez toute l’archive ZIP avant de lancer la version portable. La version de test pour macOS porte une signature locale et n’a pas été notariée par Apple. Le système peut bloquer son ouverture.

## Comment importer un abonnement et se connecter

1. Dans **Subscriptions**, collez le lien privé du fournisseur ou ouvrez un fichier YAML. Sous Android, vous pouvez aussi scanner un code QR. Gardez le lien et le code confidentiels.
2. Activez le profil. Dans **Nodes**, mesurez la latence et choisissez un serveur. Le cadenas permet de vérifier l’adresse IP de sortie d’un autre serveur.
3. Dans **Connect**, sélectionnez **Smart routing**. Sous Android, vérifiez la demande d’autorisation VPN et ouvrez un site couvert par les règles du proxy.

**Pourquoi la liste des serveurs est-elle vide ?** Vérifiez le profil actif, effacez la recherche et sélectionnez toutes les régions. Si la liste reste vide, vérifiez que le lien pointe vers l’abonnement Clash et non vers le portail du fournisseur.

L’interface de l’application est disponible en anglais, en chinois simplifié, en japonais et en russe.

[Aide en anglais](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
