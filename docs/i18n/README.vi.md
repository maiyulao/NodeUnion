# NodeUnion · ứng dụng proxy Clash Meta cho Android, Windows, macOS và Linux

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · **Tiếng Việt** · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

Quản lý nhiều gói proxy, đo độ trễ và kiểm tra IP đầu ra của máy chủ khác mà vẫn giữ kết nối hiện tại. NodeUnion dùng lõi mihomo. Bạn cần có đường dẫn đăng ký do nhà cung cấp cấp hoặc tệp cấu hình Clash YAML.

## Tải xuống [v0.2.4][release]

| Nền tảng | Tải xuống |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[Bản cài đặt EXE][exe]** · [Bản di động ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [Tất cả phiên bản](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

Đa số điện thoại Android dùng **ARM64**. Chọn ARMv7 cho thiết bị ARM 32 bit hoặc x86_64 cho trình giả lập tương thích. [AAB][aab] chỉ dùng để phát hành qua Google Play. Chưa có bản iOS.

Trình cài đặt Windows chưa có chữ ký số. Hãy giải nén toàn bộ tệp ZIP. Bản thử nghiệm macOS được ký cục bộ và chưa được Apple công chứng nên có thể bị chặn khi mở.

## Cách nhập cấu hình và chọn máy chủ

1. Trong **Subscriptions**, dán liên kết đăng ký riêng hoặc mở tệp YAML. Trên Android, bạn cũng có thể quét mã QR. Giữ kín liên kết và mã này.
2. Kích hoạt cấu hình rồi mở **Nodes** để đo độ trễ và chọn máy chủ. Nhấn biểu tượng ổ khóa để xem IP đầu ra.
3. Trong **Connect**, chọn **Smart routing**. Xem yêu cầu cấp quyền VPN trên Android rồi mở một trang thuộc quy tắc proxy.

**Quét mã QR thành công nhưng không có máy chủ?** Mã có thể chứa địa chỉ trang đăng nhập hoặc liên kết của một máy chủ. Hãy lấy URL đăng ký dành cho Clash và kiểm tra cấu hình đang được bật.

Giao diện ứng dụng có tiếng Anh, tiếng Trung giản thể, tiếng Nhật và tiếng Nga.

[Trợ giúp tiếng Anh](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
