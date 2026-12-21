# NodeUnion · Android, Windows, macOS और Linux के लिए Clash Meta प्रॉक्सी क्लाइंट

<!-- languages -->

[English](../../README.md) · [简体中文](../../README.zh.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Türkçe](README.tr.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [မြန်မာ](README.my.md) · [اردو](README.ur.md) · **हिन्दी** · [বাংলা](README.bn.md) · [Українська](README.uk.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md)

<!-- /languages -->

## डाउनलोड [v0.2.4][release]

| प्लैटफ़ॉर्म | डाउनलोड |
| --- | --- |
| **Android** | **[ARM64 APK][arm64]** · [ARMv7 APK][arm32] · [x86_64 APK][x86] |
| **Windows x64** | **[इंस्टॉलर EXE][exe]** · [पोर्टेबल ZIP][zip] |
| **macOS 12+** | **[DMG][dmg]** · Apple silicon & Intel |
| **Linux x64** | **[AppImage][appimage]** · [Debian / Ubuntu DEB][deb] · [Fedora RPM][rpm] |

[SHA-256][sums] · [सभी संस्करण](../downloads.md) · [GitHub Releases](https://github.com/maiyulao/NodeUnion/releases/latest)

एक ही जगह कई सब्सक्रिप्शन संभालें, सर्वर की लेटेंसी मापें और कनेक्शन बदले बिना किसी दूसरे सर्वर का एग्ज़िट IP देखें। NodeUnion में mihomo कोर है। आपको अपना सब्सक्रिप्शन लिंक या Clash की YAML कॉन्फ़िगरेशन फ़ाइल चाहिए।

अधिकतर Android फ़ोन के लिए **ARM64** चुनें। 32-बिट ARM डिवाइस के लिए ARMv7 और संगत एम्युलेटर के लिए x86_64 चुनें। [AAB][aab] सिर्फ़ Google Play पर वितरण के लिए है। iOS संस्करण उपलब्ध नहीं है।

Windows इंस्टॉलर पर डिजिटल हस्ताक्षर नहीं हैं। ZIP की सभी फ़ाइलें निकालें। macOS के परीक्षण संस्करण पर स्थानीय हस्ताक्षर हैं और Apple ने इसे प्रमाणित नहीं किया है। सिस्टम इसे खोलने से रोक सकता है।

## सब्सक्रिप्शन कैसे जोड़ें और कनेक्ट करें?

1. **Subscriptions** में सेवा प्रदाता का निजी लिंक डालें या YAML फ़ाइल खोलें। Android पर QR कोड भी स्कैन कर सकते हैं। लिंक और कोड सार्वजनिक न करें।
2. प्रोफ़ाइल सक्रिय करें। **Nodes** में लेटेंसी जाँचकर सर्वर चुनें। एग्ज़िट IP देखने के लिए ताले पर टैप करें।
3. **Connect** में **Smart routing** चुनें। Android पर VPN की अनुमति का अनुरोध पढ़ें और ऐसी साइट खोलें जिस पर प्रॉक्सी का नियम लागू होता है।

**कम लेटेंसी के बावजूद डाउनलोड धीमा क्यों है?** लेटेंसी से जवाब मिलने का समय पता चलता है। बैंडविड्थ और सर्वर पर लोड भी गति को प्रभावित करते हैं। उसी नेटवर्क पर दूसरे सर्वर से वही फ़ाइल डाउनलोड करके तुलना करें।

ऐप का इंटरफ़ेस अंग्रेज़ी, सरलीकृत चीनी, जापानी और रूसी में उपलब्ध है।

[अंग्रेज़ी में सहायता](https://nodeunion.net/help/) · [NodeUnion](https://nodeunion.net/) · [Telegram](https://t.me/NodeUnion) · [FlClash / mihomo](../../assets/licenses/upstream-notices.txt)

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
