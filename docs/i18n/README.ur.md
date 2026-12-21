# NodeUnion · اینڈرائیڈ، ونڈوز، میک اور لینکس کے لیے Clash Meta پراکسی کلائنٹ

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · **اردو** · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

ایک جگہ کئی سبسکرپشنز سنبھالیں، سرور کا ردعمل جانچیں اور موجودہ کنکشن بدلے بغیر کسی دوسرے سرور کا بیرونی IP دیکھیں۔ NodeUnion میں mihomo استعمال ہوتا ہے۔ آپ کو اپنی سبسکرپشن کا لنک یا Clash کی YAML فائل درکار ہے۔

## ڈاؤن لوڈ [v0.2.4][release]

| پلیٹ فارم | ڈاؤن لوڈ |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[انسٹالر EXE][exe]** · [پورٹیبل ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [تمام ورژن](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

زیادہ تر اینڈرائیڈ فونز کے لیے **ARM64**، پرانے 32 بٹ ARM آلات کے لیے ARMv7 اور موزوں ایمولیٹر کے لیے x86_64 منتخب کریں۔ [AAB][aab] صرف Google Play پر اشاعت کے لیے ہے۔ iOS ورژن دستیاب نہیں ہے۔

ونڈوز انسٹالر پر ڈیجیٹل دستخط نہیں ہیں۔ ZIP کو مکمل طور پر نکالیں۔ میک کے آزمائشی ورژن پر مقامی دستخط ہیں مگر Apple نے اس کی توثیق نہیں کی، اس لیے سسٹم اسے کھلنے سے روک سکتا ہے۔

## سبسکرپشن کیسے شامل کریں؟

1. **Subscriptions** میں نجی لنک درج کریں یا YAML فائل کھولیں۔ اینڈرائیڈ پر QR کوڈ بھی اسکین کر سکتے ہیں۔ لنک اور کوڈ کسی سے شیئر نہ کریں۔
2. پروفائل فعال کریں اور **Nodes** میں مختلف سرورز کا ردعمل جانچ کر سرور منتخب کریں۔ بیرونی IP دیکھنے کے لیے تالے کی علامت دبائیں۔
3. **Connect** میں **Smart routing** منتخب کریں۔ اینڈرائیڈ پر VPN کی اجازت کا پیغام پڑھیں اور پراکسی کے ذریعے کھلنے والی ویب سائٹ آزمائیں۔

**اگر سرور نظر نہیں آ رہے تو** تصدیق کریں کہ آپ نے فراہم کنندہ کا نجی سبسکرپشن لنک نقل کیا ہے۔ لاگ اِن صفحے کا پتہ درج کرنے سے سرور کی فہرست نہیں ملے گی۔

ایپ کا انٹرفیس انگریزی، سادہ چینی، جاپانی اور روسی میں دستیاب ہے۔

[انگریزی میں مدد](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
