# NodeUnion · عميل بروكسي Clash Meta لأندرويد وويندوز وماك ولينكس

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · **العربية** · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

يمكنك إدارة عدة اشتراكات وقياس زمن استجابة الخوادم وفحص عنوان IP للخروج دون تغيير اتصالك الحالي. يستخدم NodeUnion محرك mihomo ويحتاج إلى رابط اشتراك خاص بك أو ملف إعدادات YAML متوافق مع Clash.

## تنزيل [v0.2.4][release]

| نظام التشغيل | تنزيل |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[المثبّت EXE][exe]** · [نسخة محمولة ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [جميع الإصدارات](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

اختر **ARM64** لمعظم هواتف أندرويد، وARMv7 لأجهزة ARM ذات 32 بت، وx86_64 للمحاكيات المتوافقة. حزمة [AAB][aab] مخصصة للنشر عبر Google Play فقط. لا يتوفر إصدار لنظام iOS.

مثبّت ويندوز بلا توقيع رقمي. فك ضغط ملف ZIP بالكامل قبل التشغيل. إصدار ماك التجريبي يحمل توقيعًا محليًا ولم يخضع لتوثيق Apple، لذا قد يمنع النظام تشغيله.

## إضافة اشتراك واختيار خادم

1. افتح **Subscriptions** وأضف رابط الاشتراك الخاص من مزوّد الخدمة أو اختر ملف YAML. يمكنك مسح رمز QR على أندرويد. لا تشارك الرابط أو الرمز علنًا.
2. فعّل ملف الإعدادات وافتح **Nodes** لقياس زمن الاستجابة واختيار خادم. اضغط على رمز القفل لفحص عنوان الخروج.
3. من **Connect** اختر **Smart routing** وراجع طلب إذن VPN على أندرويد. افتح موقعًا تشمله قواعد البروكسي.

**لماذا لا تظهر الخوادم بعد الاستيراد؟** تأكد من نسخ رابط الاشتراك المخصص بدلًا من عنوان صفحة تسجيل الدخول. اختر الملف الذي أضفته ثم امسح نص البحث وألغِ فلتر المنطقة.

تتوفر واجهة التطبيق بالإنجليزية والصينية المبسّطة واليابانية والروسية.

[المساعدة بالإنجليزية](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
