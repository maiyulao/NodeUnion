# NodeUnion · klien proxy Clash Meta untuk Android, Windows, macOS, dan Linux

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · **Bahasa Indonesia** · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## Unduh [v0.2.4][release]

| Platform | Unduh |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Pemasang EXE][exe]** · [Portabel ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Semua versi](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Kelola beberapa langganan, bandingkan latensi server, dan periksa IP keluar tanpa memindahkan koneksi aktif. NodeUnion memakai inti mihomo. Siapkan tautan langganan dari penyedia atau berkas konfigurasi Clash berformat YAML.

Pilih **ARM64** untuk sebagian besar ponsel Android, ARMv7 untuk perangkat ARM 32-bit, dan x86_64 untuk emulator yang sesuai. [AAB][aab] khusus untuk distribusi melalui Google Play. Belum ada versi iOS.

Pemasang Windows belum ditandatangani secara digital. Ekstrak seluruh isi ZIP sebelum menjalankan aplikasi. Versi uji macOS memakai tanda tangan lokal dan belum melalui notarisasi Apple sehingga sistem dapat memblokirnya.

## Cara memasukkan tautan langganan

1. Buka **Subscriptions** lalu tempel tautan pribadi atau pilih berkas YAML. Di Android, Anda juga bisa memindai kode QR. Rahasiakan tautan dan kode tersebut.
2. Aktifkan profil, buka **Nodes**, lalu uji latensi dan pilih server. Ketuk ikon gembok untuk memeriksa alamat IP keluar.
3. Di **Connect**, pilih **Smart routing**. Tinjau permintaan izin VPN di Android dan coba situs yang termasuk dalam aturan proxy.

**Mengapa IP tidak berubah setelah tersambung?** Profil dapat mengarahkan situs pemeriksa IP lewat koneksi langsung. Bandingkan hasil pada situs yang sama dengan mode **All traffic**, lalu periksa aturan domain di profil.

Bahasa antarmuka aplikasi meliputi Inggris, Mandarin sederhana, Jepang, dan Rusia.

[Bantuan bahasa Inggris](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
