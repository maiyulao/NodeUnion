# NodeUnion · проксі-клієнт Clash Meta для Android, Windows, macOS і Linux

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · **Українська** · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## Завантажити [v0.2.4][release]

| Платформа | Завантажити |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Інсталятор EXE][exe]** · [Портативна версія ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Усі версії](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Керуйте кількома підписками, порівнюйте затримку та перевіряйте вихідну IP-адресу іншого сервера без перемикання з’єднання. NodeUnion працює на базі mihomo. Для підключення потрібне власне посилання на підписку або файл конфігурації Clash у форматі YAML.

Для більшості телефонів Android виберіть **ARM64**, для 32-бітних пристроїв ARM — ARMv7, для сумісних емуляторів — x86_64. [AAB][aab] призначено для публікації в Google Play. Версії для iOS немає.

Інсталятор Windows без цифрового підпису. Повністю розпакуйте ZIP перед запуском. Тестову збірку macOS підписано локально, вона не пройшла перевірку Apple. Система може заблокувати запуск.

## Як додати підписку й вибрати сервер

1. У **Subscriptions** додайте приватне посилання від постачальника або відкрийте файл YAML. На Android можна сканувати QR-код. Не публікуйте посилання чи код.
2. Активуйте профіль. У **Nodes** виміряйте затримку та виберіть сервер. Натисніть значок замка, щоб побачити вихідну IP-адресу.
3. У **Connect** виберіть **Smart routing**. На Android перегляньте запит на дозвіл VPN і відкрийте сайт, для якого діє правило проксі.

**Чому після підключення IP не змінюється?** Правила можуть спрямовувати запит до сайту перевірки напряму. Відкрийте цей сайт у режимі **All traffic** і перевірте, яке правило спрацьовує для домену.

Інтерфейс застосунку доступний англійською, спрощеною китайською, японською та російською мовами.

[Довідка англійською](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
