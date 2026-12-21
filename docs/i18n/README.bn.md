# NodeUnion · Android, Windows, macOS ও Linux-এর জন্য Clash Meta প্রক্সি ক্লায়েন্ট

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · [हिन्दी](README.hi.md) · **বাংলা** · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## ডাউনলোড [v0.2.4][release]

| প্ল্যাটফর্ম | ডাউনলোড |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[ইনস্টলার EXE][exe]** · [পোর্টেবল ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [সব সংস্করণ](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

একাধিক সাবস্ক্রিপশন পরিচালনা করুন, সার্ভারের লেটেন্সি মাপুন এবং সংযোগ না বদলেই অন্য সার্ভারের এক্সিট IP দেখুন। NodeUnion-এ mihomo কোর ব্যবহৃত হয়। নিজের সাবস্ক্রিপশন লিংক বা Clash-এর YAML কনফিগারেশন ফাইল লাগবে।

বেশির ভাগ Android ফোনের জন্য **ARM64**, ৩২-বিট ARM ডিভাইসের জন্য ARMv7 এবং উপযুক্ত এমুলেটরের জন্য x86_64 বেছে নিন। [AAB][aab] শুধু Google Play-তে প্রকাশের জন্য। iOS সংস্করণ নেই।

Windows ইনস্টলারে ডিজিটাল স্বাক্ষর নেই। ZIP-এর সব ফাইল বের করে নিন। macOS-এর পরীক্ষামূলক সংস্করণে স্থানীয় স্বাক্ষর আছে, তবে Apple এটি প্রত্যয়ন করেনি। তাই সিস্টেম এটি চালু করতে বাধা দিতে পারে।

## সাবস্ক্রিপশন যোগ করে সংযোগ দেওয়ার নিয়ম

1. **Subscriptions** থেকে পরিষেবা প্রদানকারীর ব্যক্তিগত লিংক যোগ করুন বা YAML ফাইল খুলুন। Android-এ QR কোডও স্ক্যান করতে পারেন। লিংক ও কোড গোপন রাখুন।
2. প্রোফাইল চালু করুন। **Nodes** থেকে লেটেন্সি পরীক্ষা করে সার্ভার বেছে নিন। এক্সিট IP দেখতে তালার চিহ্নে চাপুন।
3. **Connect** থেকে **Smart routing** বেছে নিন। Android-এ VPN অনুমতির অনুরোধ পড়ুন এবং প্রক্সির নিয়মে থাকা কোনো সাইট খুলে দেখুন।

**সার্ভার দেখা যাচ্ছে না?** সঠিক প্রোফাইল চালু আছে কি না দেখুন। অনুসন্ধানের ঘর খালি করুন এবং সব অঞ্চল বেছে নিন। লগইন পৃষ্ঠার বদলে সাবস্ক্রিপশনের জন্য দেওয়া লিংকটি ব্যবহার করুন।

অ্যাপের ইন্টারফেস ইংরেজি, সরলীকৃত চীনা, জাপানি ও রুশ ভাষায় পাওয়া যায়।

[ইংরেজিতে সহায়তা](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
