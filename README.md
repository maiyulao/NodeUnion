# NodeUnion

A cross-platform proxy connection and network utility. Manage subscriptions from multiple services and local configurations, select nodes, connect, and diagnose networking.

**Languages:** [中文](README.zh.md) · English

Official Telegram: [t.me/NodeUnion](http://t.me/NodeUnion)

| Platform | Support |
|----------|---------|
| Android | ✅ |
| macOS | ✅ |
| Windows | ✅ |
| Linux | ✅ |
| iOS | Not supported yet |

## Features

- **Main navigation**: Connect, Nodes, Subscriptions, the configured service, and Settings; diagnostics and advanced controls live in Settings
- **General imports**: URL, clipboard, QR, local files, and protocol links; duplicate subscription updates and rollback on failed switches
- **Optional services**: configured services have a direct navigation entry; Linux opens the system browser
- **Remote brand config**: compile-time injection of encrypted config URLs and key; multi-CDN racing fetch with local cache
- **Optional AdMob**: remotely toggle banner, interstitial, native, and app-open ads plus cooldown rules via brand config
- **i18n**: Chinese, English, Japanese, Russian

## Sources and licenses

See [source notices](assets/licenses/upstream-notices.txt) and the in-app license list for attribution.

## Quick start

### Requirements

- [Flutter](https://flutter.dev/) SDK **>= 3.41.0**
- [Go](https://go.dev/) (to build the Clash.Meta core)
- The macOS client requires macOS 12.0 or later
- Native toolchains for your target platform (Android SDK, Visual Studio, Xcode for macOS desktop, etc.)

### Clone and dependencies

```bash
git clone https://github.com/maiyulao/NodeUnion.git
cd NodeUnion
flutter pub get
```

### Build the core

On first build or after updating the `core/` submodule, compile the native core:

```bash
dart run setup.dart android   # or linux / windows / macos
```

`setup.dart` builds Clash.Meta and creates/updates `env.json` (see below).

### Run locally

Without brand defines, proxy features still work and optional service entries are hidden:

```bash
flutter run
```

## Brand configuration (BrandConfig)

Brand config delivers the provider display name, portal URL, and optional ad settings. Values are injected at **compile time** via `--dart-define`; at runtime the app fetches **AES-GCM encrypted** JSON from remote URLs.

### 1. Prepare plain JSON

Copy the example and edit as needed:

```bash
cp brand.plain.json.example brand.plain.json
```

Plain JSON fields:

| Field | Type | Description |
|-------|------|-------------|
| `airportName` | string | Provider name shown in the UI (e.g. navigation) |
| `airportUrl` | string | Provider portal URL (`http` / `https`) |
| `ads` | object | Optional AdMob unit IDs and display policy; default `enabled: false` |

See `lib/models/brand_config_ads.dart` and `brand.plain.json.example` for `ads` subfields.

### 2. Encrypt and deploy

Encrypt with the bundled tool (**64 hex characters** = 32-byte AES-256 key):

```bash
dart run tools/encrypt_brand_config.dart \
  -i brand.plain.json \
  -k <your-64-hex-key> \
  -o brand.json
```

Upload `brand.json` to a CDN or static host. **Do not commit** `brand.plain.json`, `env.json`, or keys to Git (listed in `.gitignore`).

### 3. Local builds: env.json

Copy the env template:

```bash
cp env.json.example env.json
```

Edit `env.json`:

```json
{
  "APP_ENV": "pre",
  "BRAND_CONFIG_URLS": "https://cdn-a.example.com/brand.json,https://cdn-b.example.com/brand.json",
  "BRAND_CONFIG_KEY": "<64-hex-aes-key>"
}
```

- `BRAND_CONFIG_URLS`: comma-separated encrypted config URLs; the client requests them in parallel and uses the first successful response
- `BRAND_CONFIG_KEY`: the same hex key used when encrypting

Build with `dart-define-from-file`:

```bash
dart run setup.dart android
flutter build apk --release --dart-define-from-file=env.json
```

Or pass defines directly:

```bash
flutter build apk --release \
  --dart-define=BRAND_CONFIG_URLS=https://cdn.example.com/brand.json \
  --dart-define=BRAND_CONFIG_KEY=<64-hex-key>
```

### 4. Android release signing

```bash
cp android/key.properties.example android/key.properties
# Edit keystore path and passwords
flutter build apk --release --dart-define-from-file=env.json
```

Release APKs and AABs require release signing. Use `flutter build apk --debug` for local testing without a keystore.

## Platform builds

[GitHub Actions builds and signing setup (Chinese)](docs/github-actions.md)

After running `dart run setup.dart <platform>`:

| Platform | Example command |
|----------|-----------------|
| Android APK | `dart run setup.dart android` |
| Android AAB (Google Play) | `dart run setup.dart android --format aab` |
| Windows | `dart run setup.dart windows` |
| macOS | `dart run setup.dart macos` |
| Linux | `dart run setup.dart linux --arch <arm64 or amd64>` |

`setup.dart` uses [flutter_distributor](https://github.com/leanflutter/flutter_distributor) to produce artifacts (`apk`, `exe`, `deb`, `dmg`, etc.) and passes `dart-define` values from `env.json` into the Flutter build.

AAB builds include all supported Android architectures by default and automatically inject `env.json`. Configure release signing with your upload keystore in `android/key.properties` before building for Google Play; AAB builds do not fall back to debug signing.

Core only, no app package:

```bash
dart run setup.dart android --out=core
```

## Project layout (excerpt)

```
├── core/                 # Clash.Meta (mihomo) submodule and Go build
├── lib/                  # Flutter app
│   ├── common/brand.dart # compile-time brand constants
│   ├── providers/        # brand config fetch and state
│   └── views/            # includes airport_webview
├── setup.dart            # core build and packaging entry
├── tools/
│   └── encrypt_brand_config.dart
├── brand.plain.json.example
└── env.json.example
```

## Security and compliance

- **Secrets and plain config**: `env.json` and `brand.plain.json` are gitignored; verify no real keys were committed before publishing
- **Ads**: enabling AdMob requires app and ad units in the Google AdMob console, plus the app ID in `AndroidManifest.xml` (see existing placeholders in the project)
- **License**: the Clash.Meta core is [GPL-3.0](https://github.com/MetaCubeX/mihomo/blob/main/LICENSE); redistribution and modifications must comply with GPL and upstream terms

## Acknowledgments

- [UI source attribution](assets/licenses/upstream-notices.txt)
- [Clash.Meta / mihomo](https://github.com/MetaCubeX/mihomo) — proxy core

## License

Original copyright and license notices are retained in the source notices and dependency licenses.
