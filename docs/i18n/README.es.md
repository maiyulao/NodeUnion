# NodeUnion · cliente proxy Clash Meta para Android, Windows, macOS y Linux

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · **Español** · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## Descargar [v0.2.4][release]

| Sistema | Descargar |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Instalador EXE][exe]** · [Versión portátil ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Todas las versiones](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Gestiona varias suscripciones, compara la latencia de los servidores y consulta su IP de salida sin cambiar de conexión. NodeUnion utiliza el núcleo mihomo. Necesitas tu propio enlace de suscripción o un archivo YAML compatible con Clash.

Elige **ARM64** para la mayoría de los teléfonos Android, ARMv7 para equipos ARM de 32 bits y x86_64 para emuladores compatibles. El archivo [AAB][aab] se usa para publicar en Google Play. No hay versión para iOS.

El instalador de Windows carece de firma digital. Extrae todo el ZIP antes de abrir la versión portátil. La versión de prueba de macOS lleva una firma local y no está notarizada por Apple. El sistema puede bloquear su ejecución.

## Cómo importar una suscripción y conectarse

1. En **Subscriptions**, pega el enlace privado de tu proveedor o abre el archivo YAML. En Android también puedes escanear un código QR. Mantén el enlace y el código en privado.
2. Activa el perfil. En **Nodes**, mide la latencia y elige un servidor. Pulsa el candado para consultar la IP de salida de otro nodo.
3. En **Connect**, selecciona **Smart routing**. Revisa la solicitud de permiso de VPN en Android y abre un sitio incluido en las reglas del proxy.

**¿Por qué el enlace devuelve una página de inicio de sesión?** Busca la opción de copiar la suscripción para Clash en el panel del proveedor. La dirección que muestra el navegador suele llevar a tu cuenta, no al archivo de configuración.

La interfaz está disponible en inglés, chino simplificado, japonés y ruso.

[Ayuda en inglés](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
