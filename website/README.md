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
