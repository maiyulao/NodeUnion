# NodeUnion website

Run npm ci and npm run build with Node 24. For a local preview use npm run dev.
The checked-in release snapshot supports offline development. Production rebuilds the manifest from the latest public stable release and checks GitHub digests against SHA256SUMS. Check actual asset formats before changing the filename allowlist.

GitHub Pages publishes only dist from main. The Cloudflare Worker forwards the root and redirects www to the root, with GitHub Pages as origin. It requires separate deployment with Wrangler only when the edge code or domain settings change. Keep the Pages custom domain unset to avoid redirect loops. To roll back a site change, revert the website commit and rerun the workflow. If a release manifest fails validation, the previous deployment remains online.

## Search intent

| Path | English | 简体中文 | 日本語 | Русский |
|---|---|---|---|---|
| / | open source proxy client | 开源跨平台代理客户端 | プロキシクライアント | прокси-клиент |
| /android/ | NodeUnion APK | 安卓版 APK 下载 | Android 版 APK | скачать APK |
| /windows/ | portable proxy client | Windows 便携版 | Windows ポータブル版 | портативная версия Windows |
| /macos/ | Apple silicon proxy client | Mac 代理客户端 | Mac プロキシ設定 | прокси для macOS |
| /linux/ | Linux proxy AppImage | Ubuntu 代理客户端 | Linux プロキシ | прокси для Linux |
| /guide/ | import subscription URL or QR | 扫码导入订阅 | サブスクリプションを追加 | добавить подписку |
| /nodes/ | check proxy exit IP | 测试节点延迟 | 出口 IP を確認 | проверить задержку |
| /troubleshooting/ | empty node list | 更新订阅失败 | 更新できない | подписка не обновляется |
| /providers/ | provider branding | 服务商品牌配置 | 独自ブランド | настройки провайдера |

These are editorial targets, not measured search volumes. Review non-brand queries and clicks by locale in Search Console after indexing. Keep related variants on the same page. Verify instructions and screenshots on release changes. The node screenshots come from docs/qa/release-0.2.3 and the desktop illustration from simple-mac-wide-light. No visitor subscription data is collected by the website.

## Help center

Each language has a /help/ index and 53 guides. The stable keys in src/help/index.js connect localized content, topic URLs and related guides. Keep the version shown in Help.astro aligned with the release actually reviewed, independently of the current download version.

| Topic | English | 简体中文 | 日本語 | Русский |
|---|---|---|---|---|
| apps | Android per-app proxy | 安卓只代理指定应用 | アプリごとにプロキシを使う | прокси для отдельных приложений |
| tun | system proxy vs TUN | 系统代理和 TUN 区别 | システムプロキシと TUN | системный прокси или TUN |
| routing | smart routing vs all traffic | 智能分流和全部代理 | スマート振り分け | умная маршрутизация |
| rules | route a single domain | 自定义域名分流 | ドメインの追加ルール | правило для домена |
| updates | subscription refresh interval | 自动更新订阅间隔 | サブスクリプションの更新間隔 | интервал обновления подписки |
| backup | move profiles with WebDAV | 换机备份与恢复 | 機種変更と復元 | перенос профилей через WebDAV |
| dns | Fake-IP filter | DNS 覆写排查 | Fake-IP フィルター | фильтр Fake-IP |
| startup | launch at login | 静默启动和自动运行 | 自動起動とホットキー | автозапуск и горячие клавиши |
| lan | phone proxy over LAN | 手机使用电脑代理 | スマホの Wi-Fi プロキシ | прокси по локальной сети |

Verify menu labels against arb and lib/common/tool_strings.dart. Check the actual feature paths in lib/views/tools.dart and lib/views/config. The interval example uses lib/application.dart and lib/controller.dart. The MATCH example follows lib/common/task.dart. Inspect Android VPN selection in android/service before changing the app filtering examples.

## Phase 3 help guides

Each language adds six guides per module in src/help.

- imports.js covers URL vs YAML, QR images, app links, duplicate subscriptions, parse errors and rollback.
- connection.js covers no internet, VPN permission, recovery, core restart, Windows proxy cleanup and UWP loopback.
- nodes.js covers latency, automatic selection, exit IP, service checks, traffic counters and redacting exported logs.

When adding a guide, add its route and related topics in index.js, a search group in search.js and localized content in all four languages. Keep error phrases aligned with lib/common/tool_strings.dart. Recheck the eight service outcomes in core/unlock.go when updating the v0.2.3 examples. Service checks do not establish account access or playback rights.

Keep searches and support notes in the browser. The support template copies text only on request. Test the native disclosure paths and static guide links with scripts disabled as well as the interactive controls with scripts enabled.

## Tools and software guides

The four locales share eleven tools under /tools/ and fourteen platform-specific cases under /help/. Keep primary tasks distinct. Installation problems belong under help, download files on the platform pages, and executable examples on the tools pages. Do not index transient inputs or state. Use the current release manifest as the only digest list. The local file worker can be terminated without uploading the file. The rule simulator only interprets its documented subset, with unknown preceding conditions blocking a definitive result.

Run npm run build for routing, canonical, schema, link and calculation checks. The Windows job uses a temporary service registration to test the path guard without starting the service. Check four browsers' locale variants, mobile layout, file cancellation, offline examples and the network panel for accidental disclosure before release. Use provider calendar dates for traffic calculations. Review non-brand queries and competing landing pages by language after indexing.


## Phase five checks

The 12 guides in src/help/phase5.js connect to the existing help index. Each language has six additional interactive pages defined in src/lab/definitions.js. Keep the sample inputs in the same order as the engine signature. Build checks exercise the actual defaults and all 16 DNS combinations. Before shipping a change to proxy matching, compare the root domain, suffix, wildcard and port examples with curl 8.13.0 and Go 1.22.5 net/http. The preview matches an exception list only. It does not discover system settings or resolve hosts.

Keep YAML parsing in the local worker. Never execute scripts or load third-party references. Only line numbers, counts and predefined messages should reach the result panel. Test redacted samples, cancellation, reset, alias rejection, broken references and slow loading. The example in HTML is pre-rendered from the same checker. Verify mobile layouts and old help links for all four languages.

## Phase six

The four translations in each workflow row are English, Simplified Chinese, Japanese and Russian. Keep sample values synthetic. Add new help entries in src/help/workflows.js and link them from an existing topic or tool. src/lab/diagnostics.js handles numeric input and listener assumptions. src/lab/node-lists.js models ordinary visible nodes only. Check the region rules against lib/common/tool_runtime.dart when changing versions.

After the build, the Pages workflow restores the previous module archive from the repository's Actions cache, runs node retain-assets.mjs and saves a new snapshot. Only hashed JS and CSS under dist/_astro are carried forward for 48 hours. HTML is always regenerated. If the cache is evicted, check the previous HTML's script URLs manually during rollout.
