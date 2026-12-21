# NodeUnion · прокси-клиент на базе Clash Meta для Android, Windows, macOS и Linux

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · **Русский** · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## Скачать [v0.2.4][release]

| Система | Скачать |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Установщик EXE][exe]** · [Портативная версия ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Все версии](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Подключите несколько подписок, сравните задержку серверов и проверьте выходной IP отдельного узла без смены текущего подключения. NodeUnion использует ядро mihomo. Понадобится своя подписка или файл конфигурации Clash в формате YAML.

Для большинства телефонов Android подходит **ARM64**, для 32-битных устройств ARM — ARMv7, для эмуляторов x86_64 — одноимённый APK. [AAB][aab] предназначен для публикации в Google Play. Версии для iOS нет.

Установщик Windows без цифровой подписи. Распакуйте ZIP целиком перед запуском. Тестовая сборка macOS подписана локально и не прошла нотариальную проверку Apple. Система может заблокировать запуск.

## Как добавить подписку и выбрать сервер

1. В разделе «Подписки» вставьте личную ссылку от провайдера или откройте файл YAML. На Android можно отсканировать QR-код. Храните ссылку и код в тайне.
2. Активируйте профиль. В разделе «Узлы» проверьте задержку и выберите сервер. Значок замка открывает проверку выходного IP и доступности публичных страниц.
3. В разделе «Подключение» выберите режим «Умная маршрутизация». На Android подтвердите запрос VPN и откройте сайт, для которого настроено правило прокси.

**Почему не импортируется ссылка VLESS?** Ссылка на один сервер и подписка имеют разный формат. Запросите у провайдера URL подписки Clash по HTTPS или полный файл YAML. [Как выбрать способ импорта](https://nodeunion.net/ru/help/subscription-url-or-yaml/).

Языки интерфейса приложения — русский, английский, японский и упрощённый китайский.

[Справка](https://nodeunion.net/ru/help/) · [NodeUnion](https://nodeunion.net/ru/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
