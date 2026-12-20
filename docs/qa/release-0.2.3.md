# NodeUnion 0.2.3 发布候选版

版本号为 `0.2.3+202612200`，保留原应用 ID。发布前请对照实际分发渠道的最高版本号，避免与尚未公开的测试版本冲突。

## 更新说明

- 在节点列表点开锁图标，可查看指定节点的出口 IP、地区，以及 Netflix、YouTube Premium、Disney+、ChatGPT、Claude、Gemini 的访问情况。检测期间保持当前连接。
- 网络诊断失败后可点击卡片重新查询。减少不必要的 IP 查询和 macOS 菜单栏更新。
- 优化启动流程，广告初始化不再阻塞首屏。修正订阅下载超时和 HTTPS 证书校验。

## 兼容性提醒

- 使用自签名、过期或证书域名不匹配的 HTTPS 订阅可能停止更新。请先在服务端修复证书链。
- Android 保留应用内的通知栏、快捷开关和桌面快捷方式。原先对外公开的 START、STOP、TOGGLE Activity 入口改为内部使用，第三方自动化如依赖这些 Intent 会受影响。
- Android 关闭系统自动备份。换机前可使用应用内的备份功能，备份文件可能包含订阅凭据，请妥善保管。
- Release 广告位缺少有效 ID 或使用 Google 示例 ID 时不再展示测试广告。
- 检测只访问公开页面。分流、动态出口和账号策略都可能影响结果。请勿宣传为保证可用。

## 发包复核

1. 使用同一份稳定版环境配置和同一份发行签名构建 APK 与 AAB。保留 R8 映射文件和符号文件用于排查崩溃，不随安装包公开分发。
2. 从仓库根目录执行以下命令。构建工具目录可按本机 SDK 调整。

```sh
python3 tools/verify_android_release.py dist/0.2.3 \
  --build-tools "$ANDROID_HOME/build-tools/36.0.0" \
  --previous-apk dist/NodeUnion-0.2.2-android-arm64-v8a.apk
```

3. 用真实订阅在 Android 真机验收冷启动、扫码、订阅更新、拒绝 VPN 授权后重试、后台恢复、快捷开关、通知断开、分应用代理和长连接。至少对照一个受限出口和一个可用出口实测媒体播放及 AI 会话。
4. Google Play 提交前复核 [VPN 声明](https://support.google.com/googleplay/android-developer/answer/12564964) 和 [已安装应用可见性](https://support.google.com/googleplay/android-developer/answer/10158779)。分应用代理用到应用清单，不能只删除权限。检查实际隐私政策、数据安全表、Firebase Analytics、Crashlytics、广告 SDK 和远程广告开关。崩溃报告开关只控制 Crashlytics。
5. macOS 临时签名包仅供测试。正式分发需另行完成 Developer ID 签名、公证、票据装订和干净设备首次启动验收。

## 本轮验证记录

- Flutter 66 项测试和 Go 核心测试通过。应用、测试和打包脚本静态分析为 0 错误、79 项 JsonKey 注解警告、122 项风格提示。品牌扫描与 Git 差异空白检查通过。
- 三个 APK 和 AAB 均通过本地检查，签名证书与 0.2.2 APK 一致。AAB 清单解析结果为 com.jichanglianmeng.app，版本为 0.2.3，版本号为 202612200。未上传 Crashlytics 映射文件，本地副本位于 build/qa-0.2.3。
- Android 12、API 31、arm64 模拟器从 0.2.2 覆盖安装。安装后立即启动的进程被系统的旧包替换清理终止。再次冷启动显示首屏用时 9.44 秒。远程监听于 01:32:14 注册，首屏于 01:32:16 显示，初始化状态日志于 01:32:21 出现。此前高负载下曾出现内核等待超时，已将服务绑定提前，并给首次监听增加一次有界重试。尚未通过多轮同负载或真机验证。
- 原订阅、节点和模式保留。测试配置下连接出现 tun0，断开后 tun0 消失，远程进程 PID 5348 保持存活。测试期间未在崩溃日志中发现该包崩溃。未验证通知快捷断开和外部快捷方式。
- 使用只读模拟器和本地 SOCKS5 测试服务，验证订阅链接导入、[节点页图标](release-0.2.3-nodes.png)、直连隐藏入口和[失败结果](release-0.2.3-unlock.png)。服务端记录六个目标及 Cloudflare，全部拒绝连接后没有返回解锁成功。未使用真实商业节点。
- macOS 通用测试包通过深度签名和 DMG 完整性校验。主程序和内核包含 arm64 和 x86_64。没有进行新版本的桌面运行、功耗、Intel 设备或正式公证验收。未构建 Windows 或 Linux 版本。
